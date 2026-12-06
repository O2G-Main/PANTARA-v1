"""Versioned resolution contract. Database facts and human permissions remain authoritative."""
import copy
import hashlib
import json
import math
import uuid
from datetime import date, datetime, timedelta
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError, PermissionDenied, NotFound
from core.models import Member, WorkProfile, Workspace
from work.models import Task, Assignment, ResolutionPlan
from core.team_scope import require_assignment, managed_teams

STRATEGIES = {"reallocate", "split", "support", "reschedule", "staffing"}
LEVELS = {"BEGINNER": 1, "INTERMEDIATE": 2, "ADVANCED": 3, "EXPERT": 3}
SETTINGS = {"preset": "seimbang", "levelTolerance": 1, "overloadAt": .9, "reserveRatio": .1}

def fail(message):
    raise ValidationError({"error": {"code": "resolution_invalid", "message": message}})

def role(member):
    return "manager" if member.role in {"ADMIN", "TEAM_LEAD"} else "hr" if member.role == "HR" else "freelance" if member.role == "FREELANCE" else "karyawan"

def actor(user):
    if not user or not user.is_authenticated or not user.is_active:
        raise PermissionDenied("Masuk dengan akun aktif terlebih dahulu.")
    try:
        return Member.objects.select_related("team", "user").get(user=user)
    except Member.DoesNotExist:
        raise PermissionDenied("Akun belum terhubung ke anggota ruang kerja.")

def require_manager(member):
    if role(member) != "manager":
        raise PermissionDenied("Hanya Manager yang dapat mengatur rencana.")

def require_input_scope(member, value):
    root = Task.objects.select_related('project__team').filter(pk=value.get('taskId'), project__workspace=member.team.workspace).first()
    if not root:
        raise NotFound('Tugas tidak ditemukan.')
    ids = [row['memberId'] for row in value.get('changes', []) + value.get('parts', []) if row.get('memberId')]
    if value.get('support', {}).get('memberId'):
        ids.append(value['support']['memberId'])
    require_assignment(member, root, ids)

def today():
    return timezone.now().astimezone(timezone.get_fixed_timezone(420)).date().isoformat()

def stamp():
    return timezone.now().isoformat()

def days(start, end):
    a, b = date.fromisoformat(start), date.fromisoformat(end)
    if (b-a).days > 730 or b < a:
        return []
    return [(a+timedelta(days=i)).isoformat() for i in range((b-a).days+1) if (a+timedelta(days=i)).weekday() < 5]

def member_dto(member):
    profile = WorkProfile.objects.filter(member=member).first()
    return {"id": str(member.id), "name": member.name, "email": member.email, "initials": "".join(n[0] for n in member.name.split()[:2]), "role": member.get_role_display(), "team": "" if member.team.is_pool else member.team.name, "division": member.team.division.name if member.team.division_id else "", "access": "manajer" if role(member)=="manager" else "hr" if role(member)=="hr" else "anggota", "employmentType": "freelancer" if role(member)=="freelance" else "karyawan", "isActive": not member.user_id or member.user.is_active, "availableHours": profile.available_hours if profile else None, "weeklyLimit": profile.weekly_limit if profile else 40, "leaveDates": profile.leave_dates if profile else [], "competencies": [{"id": str(s.skill_id), "level": LEVELS.get(s.declared_proficiency,0), "source": "klaim"} for s in member.employee_skills.all()], "prefers": [], "avoids": []}

def task_dto(task):
    data = copy.deepcopy(task.resolution_data)
    requirements = [{"competencyId": str(r.skill_id), "level": LEVELS.get(r.minimum_proficiency,2), "p": 1, "quote": "Kebutuhan yang dikonfirmasi"} for r in task.skill_requirements.all()]
    remaining = task.remaining_hours if task.remaining_hours is not None else task.estimated_effort * (1-task.progress/100)
    assignments = list(task.assignments.order_by("created_at", "id"))
    # The legacy model can contain assignment history. Only the last primary is active.
    primary = assignments[-1:]
    data.update({"division":task.project.team.division.name if task.project.team.division_id else "", "id": str(task.id), "projectId": str(task.project_id), "title": task.title, "description": task.description, "startDate": task.start_date.isoformat() if task.start_date else None, "dueDate": task.deadline.isoformat() if task.deadline else "", "status": "selesai" if task.status=="COMPLETED" else "berjalan" if primary or task.is_container else "belum", "workStage": "done" if task.status=="COMPLETED" else "blocked" if task.status=="BLOCKED" else data.get("workStage", "doing" if primary else "todo"), "priority": data.get("priority","normal"), "remainingHours": remaining, "assignments": [{"memberId": str(a.member_id), "hours": remaining} for a in primary], "isContainer": task.is_container, "parentTaskId": str(task.parent_id) if task.parent_id else None, "createdAt": task.created_at.isoformat(), "dueTime": data.get("dueTime","17:00")})
    if not data.get("dna"):
        data["dna"] = {"requirements": requirements, "effortSize": "M", "effortP": 1, "effortHours": task.estimated_effort, "complexity": 1, "complexitySpread": 0, "dependencies": [], "model": "confirmed-catalog", "prompt": "resolution-v1", "confirmed": bool(requirements) or not task.required_skills}
    if task.parent_id:data["parentTaskTitle"]=task.parent.title
    data["competencyIds"]=[r["competencyId"] for r in data["dna"]["requirements"]]
    return data

def snapshot(workspace):
    tasks = [task_dto(t) for t in Task.objects.filter(project__workspace=workspace).select_related("project").prefetch_related("assignments", "skill_requirements").order_by("id")]
    members = [member_dto(m) for m in Member.objects.filter(team__workspace=workspace).select_related("team", "user").prefetch_related("employee_skills").order_by("id")]
    policy = {"support": workspace.access_support, "tasks": list(Task.objects.filter(project__workspace=workspace).order_by("id").values("id","access_requirements")), "members": list(WorkProfile.objects.filter(member__team__workspace=workspace).order_by("member_id").values("member_id","access_preferences","access_needs"))}
    return {"tasks": tasks, "members": members, "settings": SETTINGS, "today": today(), "_policy": json.loads(json.dumps(policy,default=str))}

def revision(context):
    return hashlib.sha256(json.dumps(context,sort_keys=True,separators=(",",":"),ensure_ascii=False).encode()).hexdigest()

def text(value, limit=4000):
    return isinstance(value,str) and len(value)<=limit

def positive(value):
    return isinstance(value,(float,int)) and not isinstance(value,bool) and math.isfinite(value) and 0 < value <= 10000

def identifier(value):
    try:
        return str(uuid.UUID(str(value)))
    except (ValueError, AttributeError, TypeError):
        fail("Identitas rencana atau tugas tidak valid.")

def parse_input(value):
    if not isinstance(value,dict) or set(value)-{"taskId","strategy","reason","changes","parts","support","hrRequest"} or value.get("strategy") not in STRATEGIES or not text(value.get("reason")) or not isinstance(value.get("changes"),list) or len(value["changes"])>30:
        fail("Format rencana tidak valid.")
    identifier(value.get("taskId"))
    for change in value["changes"]:
        if not isinstance(change,dict) or set(change)-{"taskId","memberId","startDate","dueDate","dueTime","remainingHours","description","requirementsConfirmed","requirements"}:
            fail("Perubahan tugas tidak valid.")
        identifier(change.get("taskId"))
        if "memberId" in change and change["memberId"]:
            identifier(change["memberId"])
        if "requirements" in change:
            from adaptive.models import Skill
            reqs=change["requirements"]
            if not isinstance(reqs,list) or len(reqs)>30:fail("Kebutuhan tidak valid.")
            for req in reqs:
                if not isinstance(req,dict) or type(req.get("level")) is not int or not 0<=req["level"]<=3 or not text(req.get("quote")) or not isinstance(req.get("p"),(float,int)) or not 0<=req["p"]<=1:fail("Kebutuhan tidak valid.")
                if not Skill.objects.filter(pk=identifier(req.get("competencyId"))).exists():fail("Keahlian tidak ditemukan di katalog.")
        if "requirementsConfirmed" in change and type(change["requirementsConfirmed"]) is not bool:
            fail("Konfirmasi kebutuhan tidak valid.")
        if "remainingHours" in change and not positive(change["remainingHours"]):
            fail("Estimasi harus berupa jam positif.")
        if any(not text(v) for k,v in change.items() if k not in {"remainingHours","requirementsConfirmed","requirements"}):
            fail("Nilai perubahan tugas tidak valid.")
    parts=value.get("parts",[])
    if not isinstance(parts,list) or len(parts)>20:
        fail("Bagian tugas tidak valid.")
    for part in parts:
        if not isinstance(part,dict) or not positive(part.get("hours")) or not text(part.get("title"),255) or not text(part.get("description")) or not isinstance(part.get("confirmed"),bool) or not isinstance(part.get("requirements"),list) or not isinstance(part.get("checklist"),list) or any(not text(t,500) for t in part["checklist"]):
            fail("Lengkapi bagian tugas.")
        identifier(part.get("id"))
        if part.get("memberId"):
            identifier(part["memberId"])
        if "dependencies" in part and (not isinstance(part["dependencies"],list) or len(part["dependencies"])>30):
            fail("Prasyarat bagian tidak valid.")
        for dependency in part.get("dependencies",[]):
            identifier(dependency)
        for req in part["requirements"]:
            from adaptive.models import Skill
            if not isinstance(req,dict) or not Skill.objects.filter(pk=identifier(req.get("competencyId"))).exists():fail("Keahlian bagian tidak ditemukan di katalog.")
            if not isinstance(req,dict) or not text(req.get("competencyId"),160) or type(req.get("level")) is not int or not 0<=req["level"]<=3 or not isinstance(req.get("p"),(float,int)) or not 0<=req["p"]<=1 or not text(req.get("quote")):
                fail("Kebutuhan bagian tidak valid.")
    support=value.get("support")
    if support is not None:
        if not isinstance(support,dict) or set(support)-{"memberId","hours","note"} or not positive(support.get("hours")) or not text(support.get("note")):
            fail("Bantuan tidak valid.")
        identifier(support.get("memberId"))
    if "hrRequest" in value and not text(value["hrRequest"]):
        fail("Permintaan HR tidak valid.")
    return copy.deepcopy(value)

def mutable(task):
    return task and not task.get("isContainer") and task["status"]!="selesai" and task.get("workStage")!="review" and not task.get("proposal") and not task.get("replacementOffer")

def share(task,member_id):
    if task.get("isContainer") or task.get("proposal") or task["status"] not in {"berjalan","menunggu"}:
        return 0
    total=sum(a["hours"] for a in task["assignments"])
    own=sum(a["hours"] for a in task["assignments"] if a["memberId"]==member_id)
    return (task["remainingHours"]*own/total if total else 0)+sum(a["hours"] for a in task.get("supportAssignments",[]) if a["memberId"]==member_id and not a.get("completedAt"))

def preview(context, raw, plan_id, at):
    data=parse_input(raw)
    tasks={t["id"]:t for t in context["tasks"]}
    members={m["id"]:m for m in context["members"]}
    root=tasks.get(data["taskId"])
    blocked=[]; warnings=[]; approvals=[]; changes={}
    def result():
        after={**tasks,**changes}
        affected={a["memberId"] for t in list(changes.values())+[tasks[k] for k in changes if k in tasks] for a in t.get("assignments",[])+t.get("supportAssignments",[]) if a["memberId"] in members}
        return {"revision":revision(context),"blockers":list(dict.fromkeys(blocked)),"warnings":list(dict.fromkeys(warnings)),"approvals":approvals,"changes":list(changes.values()),"impacts":[{"memberId":mid,"before":sum(share(t,mid) for t in tasks.values()),"after":sum(share(t,mid) for t in after.values()),"available":members[mid]["availableHours"]} for mid in sorted(affected)],"summary":"Periksa perubahan dan dampaknya sebelum menetapkan rencana."}
    if not mutable(root):
        blocked.append("Tugas tidak tersedia untuk penyesuaian.")
        return result()
    if len(data["reason"].strip())<10:
        blocked.append("Jelaskan alasan penyesuaian minimal 10 karakter.")
    if len({c["taskId"] for c in data["changes"]})!=len(data["changes"]):
        blocked.append("Satu tugas tidak boleh diubah dua kali.")
    if data["strategy"]=="split" and data["changes"]:
        blocked.append("Pemecahan tidak boleh mengubah tugas lain sekaligus.")
    if any(c["taskId"] != root["id"] for c in data["changes"]):
        blocked.append("Rencana hanya boleh mengubah tugas yang sedang dibuka.")
    if data["strategy"] != "split" and data.get("parts"):
        blocked.append("Bagian tugas hanya digunakan saat memecah tugas.")
    if data["strategy"] != "support" and data.get("support"):
        blocked.append("Pendamping hanya digunakan saat menambah pendamping.")
    if data["strategy"] != "staffing" and data.get("hrRequest","").strip():
        blocked.append("Permintaan HR hanya digunakan saat mencari bantuan.")
    primary=next(iter(root.get("assignments",[])),{}).get("memberId")
    if data["strategy"] in {"reschedule","support"} and any("memberId" in c and c["memberId"] != primary for c in data["changes"]):
        blocked.append("Cara ini tidak boleh mengganti penanggung jawab utama.")
    if data["strategy"] != "reschedule" and any(any(k in c and c[k] != root.get(k,"17:00" if k == "dueTime" else None) for k in ["startDate","dueDate","dueTime","remainingHours","description"]) or "requirements" in c for c in data["changes"]):
        blocked.append("Jadwal, estimasi, dan kebutuhan hanya diubah melalui penyesuaian jadwal / lingkup.")
    if data["strategy"] in {"reallocate","staffing"} and data["changes"] and not data.get("hrRequest","").strip() and all(c.get("memberId",primary) == primary for c in data["changes"]):
        blocked.append("Pilih penanggung jawab baru yang berbeda dari penerima saat ini.")
    if data["strategy"] == "split" and any(not a.get("completedAt") for a in root.get("supportAssignments",[])):
        blocked.append("Selesaikan bantuan pendamping sebelum membagi tugas agar lingkup bantuannya tidak hilang.")
    if data.get("hrRequest","").strip() and len(data["hrRequest"].strip()) < 10:
        blocked.append("Jelaskan kebutuhan bantuan HR minimal 10 karakter.")
    if blocked:
        return result()
    for change in data["changes"]:
        source=tasks.get(change["taskId"])
        if not mutable(source):
            blocked.append("Ada tugas yang tidak dapat diubah atau berada di luar ruang kerja.")
            continue
        next_task=copy.deepcopy(source)
        next_task.update({k:v for k,v in change.items() if k not in {"taskId","memberId","requirementsConfirmed","requirements"}})
        if "requirements" in change and not change.get("requirementsConfirmed"):
            blocked.append("Konfirmasi keahlian setelah kebutuhan diubah.")
        if "requirements" in change or "description" in change and change["description"]!=source["description"]:
            next_task["dna"]={**source["dna"],"requirements":change.get("requirements",source["dna"]["requirements"]),"effortHours":next_task["remainingHours"],"confirmed":bool(change.get("requirementsConfirmed")),"model":"manager-confirmed","prompt":"resolution-v1"}
        if change.get("memberId"):
            next_task["assignments"]=[{"memberId":change["memberId"],"hours":next_task["remainingHours"]}]
            if not any(a["memberId"]==change["memberId"] for a in source["assignments"]):
                next_task.update(status="berjalan",workStage="todo")
        if "description" in change and change["description"].strip()!=source["description"].strip():
            if not change.get("requirementsConfirmed"):
                blocked.append("Konfirmasi kebutuhan tugas setelah mengubah lingkup.")
            if not change.get("remainingHours"):
                blocked.append("Perubahan lingkup memerlukan estimasi baru.")
            if not change.get("requirementsConfirmed"):
                warnings.append("Periksa kembali kebutuhan dan hasil karena lingkup berubah.")
        changes[source["id"]]=next_task
    if data["strategy"]=="split":
        parts=data.get("parts",[])
        if len(parts)<2 or len({p["id"] for p in parts})!=len(parts):
            blocked.append("Buat setidaknya dua bagian dengan identitas berbeda.")
        for part in parts:
            if part["id"] in tasks or Task.objects.filter(pk=part["id"]).exists():
                blocked.append("Identitas bagian tugas sudah digunakan.")
            if not part["title"].strip() or len(part["description"].strip())<10 or not part.get("memberId") or not part["confirmed"]:
                blocked.append("Lengkapi hasil, penerima, dan konfirmasi setiap bagian.")
            next_task={k:copy.deepcopy(root[k]) for k in ["projectId","priority","dueTime"]}
            next_task.update(id=part["id"],parentTaskId=root["id"],title=part["title"].strip(),description=part["description"].strip(),remainingHours=part["hours"],startDate=part.get("startDate") or root.get("startDate"),dueDate=part.get("dueDate"),dueTime=part.get("dueTime") or root["dueTime"],status="berjalan",workStage="todo",assignments=[{"memberId":part.get("memberId"),"hours":part["hours"]}],requiresReview=root.get("requiresReview",False),createdAt=at,checklist=[{"id":part["id"]+str(i),"text":t,"done":False} for i,t in enumerate(part["checklist"])],dna={**root["dna"],"requirements":part["requirements"],"dependencies":[{"taskId":dep,"p":1} for dep in part["dependencies"]] if "dependencies" in part else root["dna"].get("dependencies",[]),"effortHours":part["hours"],"confirmed":part["confirmed"],"model":"manager-confirmed","prompt":"resolution-v1"})
            changes[part["id"]]=next_task
        changes[root["id"]]={**root,"isContainer":True,"originalChecklist":root.get("checklist",[]),"checklist":[],"assignments":[],"supportAssignments":[],"remainingHours":0}
        if abs(sum(p["hours"] for p in parts)-root["remainingHours"])>.01:
            warnings.append("Total estimasi bagian berbeda dari estimasi awal.")
    if data["strategy"]=="support":
        support=data.get("support")
        target=changes.get(root["id"],copy.deepcopy(root))
        if not support or len(support["note"].strip())<10 or not target["assignments"]:
            blocked.append("Pilih pekerja utama dan jelaskan bantuan yang diperlukan.")
        else:
            if any(a["memberId"]==support["memberId"] for a in target["assignments"]+target.get("supportAssignments",[])):
                blocked.append("Pendamping harus berbeda dan belum mendampingi tugas ini.")
            target["supportAssignments"]=target.get("supportAssignments",[])+[{**support,"confirmedAt":at}]
            changes[root["id"]]=target
            approvals.append({"kind":"participant","memberId":support["memberId"],"status":"pending"})
    if data["strategy"]=="staffing" and data.get("hrRequest","").strip():
        if len(data["hrRequest"].strip())<10:
            blocked.append("Jelaskan kebutuhan HR minimal 10 karakter.")
        approvals.append({"kind":"hr","status":"pending"})
    if not changes and not approvals:
        blocked.append("Pilih perubahan yang akan diterapkan.")
    after={**tasks,**changes}
    def cyclic(task_id,path):
        if task_id in path:return True
        task=after.get(task_id)
        return bool(task) and any(cyclic(dep["taskId"],path|{task_id}) for dep in task.get("dna",{}).get("dependencies",[]))
    for changed in changes.values():
        if not changed.get("isContainer") and cyclic(changed["id"],set()):
            blocked.append("Prasyarat membentuk lingkaran. Pilih urutan pekerjaan yang bisa dijalankan.")
    for task in changes.values():
        if task.get("isContainer"):
            continue
        try:
            due=date.fromisoformat(task["dueDate"])
            start=date.fromisoformat(task.get("startDate") or context["today"])
            datetime.strptime(task.get("dueTime","17:00"),"%H:%M")
            if due<date.fromisoformat(context["today"]) or start>due or (due-start).days>730:
                raise ValueError()
        except (ValueError,TypeError):
            blocked.append("Periksa tanggal mulai, tenggat, dan jam tugas.")
            continue
        if not task.get("dna",{}).get("confirmed"):
            blocked.append("Periksa dan konfirmasi kebutuhan tugas terlebih dahulu.")
        if any(not a.get("completedAt") and any(p["memberId"] == a["memberId"] for p in task["assignments"]) for a in task.get("supportAssignments",[])):
            blocked.append("Pendamping tidak boleh merangkap penanggung jawab. Selesaikan bantuan sebelum memindahkan tugas kepadanya.")
        source=tasks.get(task["id"],{})
        for a in task["assignments"]+task.get("supportAssignments",[]):
            member=members.get(a["memberId"])
            if not member or member["access"]!="anggota" or not member["isActive"] or (member["availableHours"] is None or not math.isfinite(member["availableHours"]) or member["availableHours"]<=0):
                blocked.append("Anggota tidak aktif, di luar ruang kerja, atau jam dasar belum diisi HR.")
                continue
            from adaptive.services import AdaptiveEngine
            original=Task.objects.select_related("project__workspace").get(pk=task.get("parentTaskId") or task["id"])
            profile=WorkProfile.objects.filter(member_id=member["id"]).first()
            access=AdaptiveEngine.calculate_access(original,profile)
            if access["readiness"]!="READY":
                blocked.append("Kesiapan akses kerja belum terpenuhi. Minta HR menindaklanjuti dukungan sebelum menetapkan.")
            schedule=days(max(context["today"],task.get("startDate") or context["today"]),task["dueDate"])
            available=[d for d in schedule if d not in member["leaveDates"]]
            if not available:
                blocked.append(member["name"]+" tidak memiliki hari kerja tersedia sebelum tenggat.")
            changed=any(source.get(k)!=task.get(k) for k in ["description","dueDate","startDate","remainingHours","assignments"])
            if member["employmentType"]=="freelancer" and changed and not any(p.get("memberId")==member["id"] for p in approvals):
                approvals.append({"kind":"participant","memberId":member["id"],"status":"pending"})
            # All affected weeks must comply with the locked HR weekly maximum.
            weeks={}
            for scheduled in after.values():
                demand=share(scheduled,member["id"])
                if not demand:
                    continue
                schedule_days=days(max(context["today"],scheduled.get("startDate") or context["today"]),max(context["today"],scheduled["dueDate"]))
                for day in schedule_days:
                    iso=date.fromisoformat(day).isocalendar(); key=(iso.year,iso.week)
                    weeks[key]=weeks.get(key,0)+demand/max(1,len(schedule_days))
            if any(hours>member["weeklyLimit"]+.001 for hours in weeks.values()):
                blocked.append(member["name"]+" melewati batas kerja yang ditentukan HR.")
            commitments=sum(share(t,member["id"]) for t in after.values() if t["dueDate"]<=task["dueDate"])
            if commitments>member["availableHours"]/5*len(available):
                warnings.append(member["name"]+" masih berisiko kekurangan waktu sebelum tenggat.")
        primary=members.get(task["assignments"][0]["memberId"]) if task["assignments"] else None
        if primary:
            skills={c["id"]:c["level"] for c in primary["competencies"]}
            for req in task["dna"]["requirements"]:
                if skills.get(req["competencyId"],0)>=max(0,req["level"]-SETTINGS["levelTolerance"]):
                    continue
                covered=any(any(c["id"]==req["competencyId"] and c["level"]>=req["level"] for c in members.get(a["memberId"],{}).get("competencies",[])) for a in task.get("supportAssignments",[]) if not a.get("completedAt"))
                if not covered:
                    blocked.append("Keahlian yang diperlukan belum terpenuhi dan belum ada pendamping yang sesuai.")
                else:
                    warnings.append("Pekerja utama memerlukan pendamping untuk memenuhi kebutuhan tugas.")
        for dep in task.get("dna",{}).get("dependencies",[]):
            prerequisite=after.get(dep["taskId"])
            if not prerequisite or prerequisite["id"]==task.get("parentTaskId") or prerequisite["dueDate"]>task["dueDate"]:
                blocked.append("Prasyarat belum sesuai dengan jadwal tugas.")
    return result()

def visible(plan,member):
    data=plan.data
    return role(member)=="manager" and managed_teams(member).filter(pk=plan.task.project.team_id).exists() or data["status"]=="applied" and any(a.get("memberId")==str(member.id) for t in data.get("audit",{}).get("after",[]) for a in t.get("assignments",[])+t.get("supportAssignments",[])) or any(a["kind"]=="hr" and role(member)=="hr" or a.get("memberId")==str(member.id) for a in data["approvals"])

def safe_plan(plan,member):
    data=copy.deepcopy(plan.data)
    if role(member) not in {"manager","hr"}:
        # A worker receives only their changes, no private workloads or another person's task details.
        own=str(member.id)
        data["input"]["changes"]=[c for c in data["input"]["changes"] if c.get("memberId")==own or Task.objects.filter(pk=c["taskId"],assignments__member=member).exists()]
        data["input"]["parts"]=[p for p in data["input"].get("parts",[]) if p.get("memberId")==own]
        data["input"].pop("hrRequest",None)
        data.pop("audit",None)
        data["approvals"]=[a for a in data["approvals"] if a.get("memberId")==own]
    return data

def apply_tasks(context,changes,member,reason,plan_id,at):
    objects={str(t.id):t for t in Task.objects.filter(project__workspace=member.team.workspace)}
    # Save parent first so child FKs are valid; the transaction prevents partial commits.
    ordered=sorted(changes,key=lambda t:bool(t.get("parentTaskId")))
    for change in ordered:
        obj=objects.get(change["id"])
        if obj is None:
            parent=objects.get(change.get("parentTaskId"))
            if not parent:
                fail("Induk tugas tidak ditemukan.")
            obj=Task(id=change["id"],project=parent.project,estimated_effort=math.ceil(change["remainingHours"]))
        previous=next((t for t in context["tasks"] if t["id"]==change["id"]),None)
        for request in change.get("deadlineRequests",[]):
            if previous and not change.get("isContainer") and request["status"]=="menunggu" and request["previousDate"]==previous["dueDate"] and request["previousTime"]==previous.get("dueTime","17:00") and request["dueDate"]==change["dueDate"] and request["dueTime"]==change.get("dueTime","17:00") and any(a["memberId"]==request["memberId"] for a in change["assignments"]):
                request.update(status="disetujui",decidedAt=at,decidedBy=member.name,response=reason)
        if change.get("changeRequest",{}).get("status")=="pending":change["changeRequest"]["status"]="reviewed"
        history=list(change.get("activity",[]))+[{"id":str(plan_id),"at":at,"actor":member.name,"text":"Rencana penyesuaian diterapkan · "+reason}]
        obj.title=change["title"]; obj.description=change["description"]; obj.deadline=change["dueDate"]; obj.start_date=change.get("startDate") or None
        obj.remaining_hours=change["remainingHours"]; obj.is_container=change.get("isContainer",False); obj.parent_id=change.get("parentTaskId")
        obj.status="IN_PROGRESS"; obj.resolution_data={**change,"activity":history}
        obj.resolution_data["resolutionHistory"]=[*obj.resolution_data.get("resolutionHistory",[]),{"planId":str(plan_id),"before":{k:v for k,v in (previous or {}).items() if k!="resolutionHistory"},"at":at}]
        obj.save();objects[str(obj.id)]=obj
        new_ids=[a["memberId"] for a in change["assignments"]]
        old_ids=[a["memberId"] for a in previous["assignments"]] if previous else []
        if new_ids!=old_ids or obj.is_container:
            # Preserve legacy assignment history in resolutionHistory; the active primary relation remains one.
            obj.assignments.all().delete()
            for mid in new_ids:
                Assignment.objects.create(task=obj,member_id=mid,decided_by=member,reason=reason)

def operate(member,kind,payload,plan_id=None):
    if kind in {"save","request","apply","cancel"}:
        require_manager(member)
    with transaction.atomic():
        Workspace.objects.select_for_update().get(pk=member.team.workspace_id)
        list(Task.objects.select_for_update().filter(project__workspace=member.team.workspace))
        list(WorkProfile.objects.select_for_update().filter(member__team__workspace=member.team.workspace))
        context=snapshot(member.team.workspace);at=stamp()
        if kind=="save":
            pid=identifier(payload.get("id"))
            old=ResolutionPlan.objects.filter(pk=pid).first()
            if old and (old.workspace_id!=member.team.workspace_id or old.data["status"] not in {"draft","stale","cancelled","ready"}):
                raise PermissionDenied("Rencana tidak dapat ditimpa.")
            input_data=parse_input(payload.get("input")); root=Task.objects.filter(pk=input_data["taskId"],project__workspace=member.team.workspace).first()
            if not root:
                raise NotFound("Tugas tidak ditemukan.")
            require_input_scope(member,input_data)
            checked=preview(context,input_data,pid,at)
            data={"schemaVersion":1,"id":pid,"input":input_data,"revision":checked["revision"],"status":"draft","approvals":checked["approvals"],"createdBy":member.email,"createdAt":old.data["createdAt"] if old else at,"updatedAt":at}
            plan,_=ResolutionPlan.objects.update_or_create(pk=pid,defaults={"workspace":member.team.workspace,"task":root,"creator":member,"data":data})
            return {"plan":safe_plan(plan,member)}
        try:
            plan=ResolutionPlan.objects.select_for_update().get(pk=identifier(plan_id),workspace=member.team.workspace)
        except ResolutionPlan.DoesNotExist:
            raise NotFound("Rencana tidak ditemukan.")
        if not visible(plan,member):
            raise PermissionDenied("Rencana ini bukan bagian pekerjaan Anda.")
        data=copy.deepcopy(plan.data)
        if kind in {'request', 'apply', 'cancel'}:
            require_input_scope(member, data['input'])
        if kind=="apply" and data["status"]=="applied" and data.get("commitKey")==payload.get("key"):
            return {"plan":safe_plan(plan,member),"tasks":context["tasks"]}
        if kind in {"request","answer","apply"}:
            if data["revision"]!=revision(context):
                fail("Data sudah berubah. Periksa ulang dampak dan simpan pratinjau baru.")
            checked=preview(context,data["input"],str(plan.id),at)
            if checked["blockers"]:
                fail(checked["blockers"][0])
        if kind=="request":
            if data["status"] not in {"draft","ready"}:
                fail("Rencana tidak dapat dikirim.")
            data["status"]="waiting" if any(a["status"]=="pending" for a in data["approvals"]) else "ready"
        elif kind=="answer":
            if data["status"]!="waiting" or type(payload.get("accept")) is not bool:
                fail("Rencana tidak menunggu jawaban.")
            approval=next((a for a in data["approvals"] if a["status"]=="pending" and (a["kind"]=="hr" and role(member)=="hr" or a.get("memberId")==str(member.id) and role(member) in {"karyawan","freelance"})),None)
            if not approval:
                raise PermissionDenied("Anda tidak berhak menjawab permintaan ini.")
            note=payload.get("note","")
            if not text(note) or not payload["accept"] and len(note.strip())<10:
                fail("Jelaskan alasan penolakan minimal 10 karakter.")
            approval.update(status="accepted" if payload["accept"] else "rejected",note=note.strip(),answeredAt=at)
            data["status"]="cancelled" if not payload["accept"] else "ready" if all(a["status"]=="accepted" for a in data["approvals"]) else "waiting"
        elif kind=="cancel":
            if data["status"]=="applied":
                fail("Penetapan yang berlaku tidak dapat dibatalkan diam-diam.")
            data["status"]="cancelled"
        elif kind=="apply":
            if data["status"]!="ready" or not text(payload.get("key"),160) or not payload["key"] or any(a["status"]!="accepted" for a in data["approvals"]):
                fail("Rencana belum siap ditetapkan.")
            if not checked["changes"]:
                fail("HR sudah menindaklanjuti. Pilih anggota bantuan dan periksa rencana baru.")
            data["audit"]={"before":[t for t in context["tasks"] if any(c["id"]==t["id"] for c in checked["changes"])],"after":checked["changes"],"warnings":checked["warnings"],"at":at}
            apply_tasks(context,checked["changes"],member,data["input"]["reason"],plan.id,at)
            data.update(status="applied",commitKey=payload["key"])
        else:
            fail("Aksi rencana tidak dikenal.")
        data["updatedAt"]=at;plan.data=data;plan.save(update_fields=["data","updated_at"])
        return {"plan":safe_plan(plan,member),"tasks":snapshot(member.team.workspace)["tasks"] if kind=="apply" else []}
