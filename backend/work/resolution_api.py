"""Authenticated v1 adapter for the frontend resolution flow; legacy APIs remain separate."""
import json
import os
import urllib.request
from datetime import date, timedelta
from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.urls import path
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, NotFound
from adaptive.models import Skill
from work.models import Task, ResolutionPlan
from work import resolution as service

@ensure_csrf_cookie
@require_http_methods(["GET"])
def csrf(request):
    return JsonResponse({"csrfToken":get_token(request)})

def user_dto(member):
    own=service.member_dto(member)
    return {"id":str(member.user_id),"organizationId":str(member.team.workspace_id),"memberId":str(member.id),"name":member.name,"email":member.email,"role":own["access"],"home":"/dashboard" if service.role(member)=="manager" else "/hr" if service.role(member)=="hr" else "/saya","isActive":True,"notifyPrefs":{"assigned":True,"rejected":True,"reminder":True}}

@require_http_methods(["POST"])
def sign_in(request):
    try:
        data=json.loads(request.body)
    except (ValueError,TypeError):
        return JsonResponse({"error":{"code":"invalid_login","message":"Email dan sandi diperlukan."}},status=400)
    if not isinstance(data,dict) or not isinstance(data.get("email"),str) or not isinstance(data.get("password"),str):
        return JsonResponse({"error":{"code":"invalid_login","message":"Email dan sandi diperlukan."}},status=400)
    # Authentication uses the linked Django user, not a frontend-supplied role.
    from django.contrib.auth import get_user_model
    candidate=get_user_model().objects.filter(email__iexact=data["email"]).first()
    user=authenticate(request,username=candidate.get_username() if candidate else data["email"],password=data["password"])
    if not user:
        return JsonResponse({"error":{"code":"invalid_credentials","message":"Email atau sandi salah."}},status=401)
    try:
        member=service.actor(user)
    except PermissionDenied:
        return JsonResponse({"error":{"code":"not_member","message":"Akun belum terhubung ke anggota aktif."}},status=403)
    login(request,user)
    return JsonResponse({"user":user_dto(member)})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    return Response({"user":user_dto(service.actor(request.user))})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def sign_out(request):
    logout(request)
    return Response({"ok":True})

def allowed_task(task,member):
    own=str(member.id)
    return any(a["memberId"]==own for a in task["assignments"]) or any(a["memberId"]==own for a in task.get("supportAssignments",[]))

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def bootstrap(request):
    member=service.actor(request.user);workspace=member.team.workspace
    context=service.snapshot(workspace)
    privileged=service.role(member) in {"manager","hr"}
    tasks=context["tasks"] if privileged else [t for t in context["tasks"] if allowed_task(t,member)]
    members=context["members"] if privileged else [{**m,"availableHours":m["availableHours"] if m["id"]==str(member.id) else None,"leaveDates":m["leaveDates"] if m["id"]==str(member.id) else [],"competencies":m["competencies"] if m["id"]==str(member.id) else [],"email":m["email"] if m["id"]==str(member.id) else ""} for m in context["members"] if m["id"]==str(member.id) or any(any(a["memberId"]==m["id"] for a in t["assignments"]+t.get("supportAssignments",[])) for t in tasks)]
    current=date.fromisoformat(context["today"]);start=current-timedelta(days=current.weekday());end=start+timedelta(days=4)
    period={"id":start.isoformat(),"code":start.isoformat(),"label":f"{start.isoformat()} – {end.isoformat()}","start":start.isoformat(),"end":end.isoformat(),"isActive":True}
    plans=[service.safe_plan(p,member) for p in ResolutionPlan.objects.filter(workspace=workspace) if service.visible(p,member)]
    return Response({"organization":{"id":str(workspace.id),"slug":str(workspace.id),"name":workspace.name,"timezone":"Asia/Jakarta","periodType":"mingguan","hoursPerWeek":40,"workDays":["sen","sel","rab","kam","jum"],"holidays":[],"baselineMinutes":0,"subscriptionPlan":"internal","onboardingDone":True},"period":period,"periods":[period],"today":context["today"],"now":service.stamp(),"settings":service.SETTINGS,"members":members,"tasks":tasks,"competencies":[{"id":str(s.id),"name":s.canonical_name,"category":s.category} for s in Skill.objects.all()],"projects":[{"id":str(p.id),"name":p.name,"client":"","dueDate":p.deadline.isoformat() if p.deadline else ""} for p in workspace.projects.all()],"decisions":[{"id":p["id"]+":"+t["id"],"taskId":t["id"],"memberIds":[a["memberId"] for a in t["assignments"]],"rank":None,"preset":"seimbang","reasonCode":"info","note":p["input"]["reason"],"decidedAt":p["updatedAt"],"decisionMs":0,"conflictsSeen":len(p.get("audit",{}).get("warnings",[]))} for p in plans if p["status"]=="applied" for t in p.get("audit",{}).get("after",[]) if not t.get("isContainer")],"resolutionPlans":plans})

@api_view(["GET","POST"])
@permission_classes([IsAuthenticated])
def plans(request):
    member=service.actor(request.user)
    if request.method=="GET":
        return Response({"plans":[service.safe_plan(p,member) for p in ResolutionPlan.objects.filter(workspace=member.team.workspace) if service.visible(p,member)]})
    return Response(service.operate(member,"save",request.data))

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def preview(request):
    member=service.actor(request.user);service.require_manager(member)
    return Response(service.preview(service.snapshot(member.team.workspace),request.data.get("input"),service.identifier(request.data.get("id")),service.stamp()))

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def operation(request,plan_id,kind):
    member=service.actor(request.user)
    return Response(service.operate(member,kind,request.data,plan_id))

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def support_done(request,task_id):
    from django.db import transaction
    member=service.actor(request.user)
    if service.role(member) not in {"karyawan","freelance"}:
        raise PermissionDenied("Hanya pendamping dapat mencatat bantuan.")
    with transaction.atomic():
        task=Task.objects.select_for_update().filter(pk=task_id,project__workspace=member.team.workspace).first()
        if not task:
            raise NotFound("Tugas tidak ditemukan.")
        support=next((a for a in task.resolution_data.get("supportAssignments",[]) if a["memberId"]==str(member.id) and not a.get("completedAt")),None)
        if not support:
            raise PermissionDenied("Anda tidak memiliki bantuan aktif di tugas ini.")
        support["completedAt"]=service.stamp();task.save(update_fields=["resolution_data","updated_at"])
        return Response({"task":service.task_dto(task)})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def explain(request,plan_id):
    member=service.actor(request.user);service.require_manager(member)
    plan=ResolutionPlan.objects.filter(pk=plan_id,workspace=member.team.workspace).first()
    if not plan:
        raise NotFound("Rencana tidak ditemukan.")
    context=service.snapshot(member.team.workspace)
    if request.data.get("revision")!=plan.data["revision"] or plan.data["revision"]!=service.revision(context):
        service.fail("Data rencana sudah berubah. Periksa ulang pratinjau.")
    checked=service.preview(context,plan.data["input"],str(plan.id),service.stamp())
    evidence=[t["id"] for t in checked["changes"]]+[r["memberId"] for r in checked["impacts"]]
    fallback={"status":"unavailable","source":"rules","planId":str(plan.id),"revision":plan.data["revision"],"summary":"Penjelasan AI belum tersedia. Gunakan perubahan, dampak jam, dan peringatan yang dihitung dari data tugas.","reasons":[{"text":t,"evidenceIds":[]} for t in checked["blockers"]+checked["warnings"]]}
    url=os.environ.get("PANTARA_RESOLUTION_AI_URL","")
    if not url:
        return Response(fallback)
    # Only the configured server URL is allowed; callers cannot supply a destination or prompt.
    payload={"schemaVersion":1,"planId":str(plan.id),"revision":plan.data["revision"],"instruction":"Jelaskan fakta rencana dalam bahasa Indonesia. Jangan menetapkan penerima, mengubah skor, atau membuat fakta. Jawab JSON sesuai kontrak summary/reasons dengan evidenceIds.","facts":{"strategy":plan.data["input"]["strategy"],"reason":plan.data["input"]["reason"],"changes":[{k:t.get(k) for k in ["id","title","remainingHours","startDate","dueDate"]} for t in checked["changes"]],"impacts":checked["impacts"],"warnings":checked["warnings"],"blockers":checked["blockers"]},"evidenceIds":evidence}
    try:
        token=os.environ.get("PANTARA_RESOLUTION_AI_KEY","")
        headers={"Content-Type":"application/json"}
        if token:headers["Authorization"]="Bearer "+token
        req=urllib.request.Request(url,data=json.dumps(payload).encode(),headers=headers,method="POST")
        with urllib.request.urlopen(req,timeout=8) as response:
            result=json.loads(response.read(65537))
        if not isinstance(result,dict) or result.get("planId")!=str(plan.id) or result.get("revision")!=plan.data["revision"] or not service.text(result.get("summary")) or not isinstance(result.get("reasons"),list) or len(result["reasons"])>30:
            return Response(fallback)
        if any(not isinstance(r,dict) or not service.text(r.get("text")) or not isinstance(r.get("evidenceIds"),list) or any(e not in evidence for e in r["evidenceIds"]) for r in result["reasons"]):
            return Response(fallback)
        # Narratives are never written back as assignments, approvals, or capacity.
        return Response({"status":"ready","source":"ai","planId":str(plan.id),"revision":plan.data["revision"],"summary":result["summary"],"reasons":[{"text":r["text"],"evidenceIds":r["evidenceIds"]} for r in result["reasons"]]})
    except (OSError,ValueError,TypeError):
        return Response(fallback)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def notifications(request):
    member=service.actor(request.user);own=str(member.id);read=set(request.session.get("resolution_read_notices",[]));items=[]
    for plan in ResolutionPlan.objects.filter(workspace=member.team.workspace).select_related("task"):
        data=plan.data
        pending=data["status"]=="waiting" and any(a["status"]=="pending" and (a["kind"]=="hr" and service.role(member)=="hr" or a.get("memberId")==own) for a in data["approvals"])
        manager_result=service.role(member)=="manager" and data["status"] in {"ready","cancelled","stale"}
        applied=data["status"]=="applied" and any(a.get("memberId")==own for t in data.get("audit",{}).get("after",[]) for a in t.get("assignments",[])+t.get("supportAssignments",[]))
        if not (pending or manager_result or applied):continue
        nid="resolution-"+str(plan.id)+"-"+data["status"]
        items.append({"id":nid,"title":"Permintaan penyesuaian pekerjaan" if pending else "Rencana penyesuaian diperbarui","subtitle":plan.task.title,"href":"/hr/inbox" if service.role(member)=="hr" else "/tugas/"+str(plan.task_id) if service.role(member)=="manager" else "/saya","kind":"resolution","read":nid in read,"createdAt":data["updatedAt"]})
    return Response({"notifications":items})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def read_notice(request,notice_id=None):
    service.actor(request.user)
    if notice_id:
        read=request.session.get("resolution_read_notices",[])
        request.session["resolution_read_notices"]=list(dict.fromkeys([*read,notice_id]))[-1000:]
    return Response({"ok":True})

urlpatterns=[path("notifications",notifications),path("notifications/<str:notice_id>/read",read_notice),path("auth/csrf",csrf),path("auth/login",sign_in),path("auth/me",me),path("auth/logout",sign_out),path("workspace/bootstrap",bootstrap),path("resolutions",plans),path("resolutions/preview",preview),path("resolutions/<uuid:plan_id>/explanation",explain),path("resolutions/<uuid:plan_id>/<str:kind>",operation),path("tasks/<uuid:task_id>/support-complete",support_done)]
