import json
import os
import threading
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from unittest.mock import patch
from django.contrib.auth import get_user_model
from django.test import TestCase, Client
from rest_framework.test import APIClient
from core.models import Workspace, Team, Division, Member, WorkProfile
from work.models import Project, Task, Assignment, ResolutionPlan
from work import resolution as service

class ResolutionApiTests(TestCase):
    def setUp(self):
        self.time=patch("work.resolution.today",return_value="2026-09-29");self.time.start();self.addCleanup(self.time.stop)
        self.workspace=Workspace.objects.create(name="Kantor")
        self.team=Team.objects.create(workspace=self.workspace,name="Operasional")
        self.people={}
        for key,role in [("manager","TEAM_LEAD"),("hr","HR"),("worker","EMPLOYEE"),("helper","EMPLOYEE"),("freelance","FREELANCE")]:
            user=get_user_model().objects.create_user(username=key,email=key+"@company.test",password="pantara-test-password")
            person=Member.objects.create(team=self.team,user=user,name=key,email=user.email,role=role)
            WorkProfile.objects.create(member=person,available_hours=40,weekly_limit=40)
            self.people[key]=person
        self.team.division=Division.objects.create(workspace=self.workspace,name=self.team.name,manager=self.people["manager"]);self.team.save(update_fields=["division"])
        self.project=Project.objects.create(workspace=self.workspace,team=self.team,name="Persiapan seminar",deadline="2026-10-09")
        self.task=Task.objects.create(project=self.project,title="Koordinasi kegiatan",description="Koordinasikan tempat dan peserta kegiatan",estimated_effort=8,remaining_hours=8,start_date="2026-09-29",deadline="2026-10-02",status="IN_PROGRESS")
        Assignment.objects.create(task=self.task,member=self.people["worker"],decided_by=self.people["manager"],reason="Penugasan awal")
        self.client=APIClient();self.as_role("manager")
        self.input={"taskId":str(self.task.id),"strategy":"reschedule","reason":"Tanggal kegiatan berubah menyesuaikan tempat","changes":[{"taskId":str(self.task.id),"dueDate":"2026-10-05"}]}

    def as_role(self,key):
        self.client.force_authenticate(user=self.people[key].user)

    def save(self,data=None):
        response=self.client.post("/api/v1/resolutions",{"id":str(uuid.uuid4()),"input":data or self.input},format="json")
        self.assertEqual(response.status_code,200,response.data)
        return response.data["plan"]

    def op(self,plan,kind,body=None):
        return self.client.post(f"/api/v1/resolutions/{plan['id']}/{kind}",body or {},format="json")

    def ready(self,data=None):
        plan=self.save(data);response=self.op(plan,"request");self.assertEqual(response.status_code,200,response.data);return response.data["plan"]


    def test_confirmed_scope_does_not_repeat_review_warning(self):
        data={**self.input,"changes":[{"taskId":str(self.task.id),"description":"Hasil baru sudah diperiksa oleh manajer","remainingHours":6,"requirementsConfirmed":True,"requirements":[]}]}
        response=self.client.post("/api/v1/resolutions/preview",{"id":str(uuid.uuid4()),"input":data},format="json")
        self.assertEqual(response.status_code,200,response.data)
        self.assertFalse(any("lingkup berubah" in warning for warning in response.data["warnings"]))
        data["changes"][0]["requirementsConfirmed"]=False
        response=self.client.post("/api/v1/resolutions/preview",{"id":str(uuid.uuid4()),"input":data},format="json")
        self.assertTrue(any("Konfirmasi" in blocker for blocker in response.data["blockers"]))

    def test_preview_draft_and_atomic_idempotent_apply(self):
        initial=service.snapshot(self.workspace)
        response=self.client.post("/api/v1/resolutions/preview",{"id":str(uuid.uuid4()),"input":self.input},format="json")
        self.assertEqual(response.status_code,200,response.data);self.assertEqual(response.data["blockers"],[])
        self.assertEqual(service.snapshot(self.workspace),initial)
        plan=self.ready();response=self.op(plan,"apply",{"key":"commit-one"});self.assertEqual(response.status_code,200,response.data)
        self.task.refresh_from_db();self.assertEqual(str(self.task.deadline),"2026-10-05")
        repeat=self.op(plan,"apply",{"key":"commit-one"});self.assertEqual(repeat.status_code,200)
        self.assertEqual(len(self.task.resolution_data["resolutionHistory"]),1)
        self.assertEqual(self.op(plan,"apply",{"key":"different"}).status_code,400)

    def test_employee_hr_cannot_create_or_apply_and_anonymous_denied(self):
        plan=self.ready()
        for key in ["worker","helper","freelance","hr"]:
            self.as_role(key)
            self.assertEqual(self.client.post("/api/v1/resolutions",{"id":str(uuid.uuid4()),"input":self.input},format="json").status_code,403)
            self.assertEqual(self.op(plan,"apply",{"key":"no"}).status_code,403)
        self.client.force_authenticate(user=None)
        self.assertIn(self.client.get("/api/v1/resolutions").status_code,[401,403])

    def test_mentor_acceptance_is_scoped_and_counted(self):
        data={**self.input,"strategy":"support","changes":[],"support":{"memberId":str(self.people["helper"].id),"hours":2,"note":"Memeriksa administrasi peserta kegiatan"}}
        plan=self.ready(data);self.assertEqual(plan["status"],"waiting")
        self.assertEqual(self.op(plan,"apply",{"key":"early"}).status_code,400)
        self.as_role("hr");self.assertEqual(self.op(plan,"answer",{"accept":True}).status_code,403)
        self.as_role("helper");accepted=self.op(plan,"answer",{"accept":True,"note":"Bisa membantu"});self.assertEqual(accepted.status_code,200,accepted.data)
        self.assertEqual(accepted.data["plan"]["status"],"ready")
        self.as_role("manager");applied=self.op(plan,"apply",{"key":"mentor"});self.assertEqual(applied.status_code,200,applied.data)
        task=service.snapshot(self.workspace)["tasks"][0];self.assertEqual(service.share(task,str(self.people["helper"].id)),2)
        self.as_role("worker");self.assertEqual(self.client.post(f"/api/v1/tasks/{self.task.id}/support-complete",{},format="json").status_code,403)
        self.as_role("helper");done=self.client.post(f"/api/v1/tasks/{self.task.id}/support-complete",{},format="json");self.assertEqual(done.status_code,200,done.data);self.assertEqual(service.share(done.data["task"],str(self.people["helper"].id)),0)

    def test_freelance_rejection_preserves_primary_and_scopes_list(self):
        data={**self.input,"strategy":"reallocate","changes":[{"taskId":str(self.task.id),"memberId":str(self.people["freelance"].id)}]}
        plan=self.ready(data);self.assertEqual(plan["status"],"waiting")
        self.as_role("helper");self.assertEqual(self.client.get("/api/v1/resolutions").data["plans"],[])
        self.as_role("freelance");self.assertEqual(self.op(plan,"answer",{"accept":False,"note":""}).status_code,400)
        response=self.op(plan,"answer",{"accept":False,"note":"Jadwal belum memungkinkan untuk minggu ini"});self.assertEqual(response.status_code,200,response.data);self.assertEqual(response.data["plan"]["status"],"cancelled")
        self.assertEqual(self.task.assignments.get().member_id,self.people["worker"].id)

    def test_stale_revision_and_invalid_batch_never_partially_apply(self):
        plan=self.ready();self.task.description="Deskripsi baru dari pekerja";self.task.save()
        self.assertEqual(self.op(plan,"apply",{"key":"stale"}).status_code,400)
        self.task.refresh_from_db();self.assertEqual(str(self.task.deadline),"2026-10-02")
        other=Task.objects.create(project=self.project,title="Lain",estimated_effort=2,deadline="2026-10-02")
        invalid={**self.input,"changes":self.input["changes"]+[{"taskId":str(other.id),"dueDate":"2026-02-31"}]}
        draft=self.save(invalid);self.assertEqual(self.op(draft,"request").status_code,400)
        self.task.refresh_from_db();self.assertEqual(str(self.task.deadline),"2026-10-02")

    def test_split_keeps_parent_history_and_removes_double_capacity(self):
        data={**self.input,"strategy":"split","changes":[],"parts":[{"id":str(uuid.uuid4()),"title":title,"description":"Selesaikan hasil bagian kegiatan ini","hours":4,"memberId":str(self.people["worker"].id),"startDate":"2026-09-29","dueDate":"2026-10-02","confirmed":True,"requirements":[],"checklist":["Hasil diperiksa"]} for title in ["Koordinasi tempat","Administrasi peserta"]]}
        plan=self.ready(data);response=self.op(plan,"apply",{"key":"split"});self.assertEqual(response.status_code,200,response.data)
        self.task.refresh_from_db();self.assertTrue(self.task.is_container);self.assertEqual(self.task.parts.count(),2)
        self.assertEqual(sum(service.share(t,str(self.people["worker"].id)) for t in response.data["tasks"]),8)
        self.assertEqual(self.task.assignments.count(),0)
        self.assertTrue(self.task.resolution_data["resolutionHistory"][0]["before"]["assignments"])

    def test_hr_request_needs_real_member_before_apply(self):
        plan=self.ready({**self.input,"strategy":"staffing","changes":[],"hrRequest":"Perlu bantuan administrasi peserta selama 4 jam"})
        self.as_role("worker");self.assertEqual(self.op(plan,"answer",{"accept":True}).status_code,403)
        self.as_role("hr");response=self.op(plan,"answer",{"accept":True,"note":"Data telah diperiksa"});self.assertEqual(response.status_code,200,response.data)
        self.as_role("manager");self.assertEqual(self.op(plan,"apply",{"key":"no-recipient"}).status_code,400)
        self.assertEqual(self.task.assignments.get().member_id,self.people["worker"].id)

    def test_workspace_isolation_and_malicious_patch(self):
        foreign=Workspace.objects.create(name="Luar");team=Team.objects.create(workspace=foreign,name="Luar");project=Project.objects.create(workspace=foreign,team=team,name="Privat");task=Task.objects.create(project=project,title="Privat",estimated_effort=2)
        response=self.client.post("/api/v1/resolutions",{"id":str(uuid.uuid4()),"input":{**self.input,"taskId":str(task.id)}},format="json");self.assertEqual(response.status_code,404)
        for change in [{"status":"selesai"},{"supportAssignments":[]},{"remainingHours":float("inf")}]:
            raw={**self.input,"changes":[{"taskId":str(self.task.id),**change}]}
            if "remainingHours" in change:
                with self.assertRaises(ValueError):self.client.post("/api/v1/resolutions",{"id":str(uuid.uuid4()),"input":raw},format="json")
            else:self.assertEqual(self.client.post("/api/v1/resolutions",{"id":str(uuid.uuid4()),"input":raw},format="json").status_code,400)

    def test_worker_bootstrap_does_not_expose_private_capacity(self):
        self.as_role("worker");boot=self.client.get("/api/v1/workspace/bootstrap");self.assertEqual(boot.status_code,200)
        self.assertEqual(len(boot.data["tasks"]),1)
        self.assertTrue(all(m["id"]==str(self.people["worker"].id) or m["availableHours"] is None and not m["leaveDates"] for m in boot.data["members"]))

    def test_csrf_and_real_session_login(self):
        client=Client(enforce_csrf_checks=True)
        response=client.post("/api/v1/auth/login",json.dumps({"email":self.people["manager"].email,"password":"pantara-test-password"}),content_type="application/json");self.assertEqual(response.status_code,403)
        client.get("/api/v1/auth/csrf");token=client.cookies["csrftoken"].value
        response=client.post("/api/v1/auth/login",json.dumps({"email":self.people["manager"].email,"password":"pantara-test-password"}),content_type="application/json",HTTP_X_CSRFTOKEN=token);self.assertEqual(response.status_code,200)
        self.assertEqual(client.get("/api/v1/resolutions").status_code,200)
        self.assertEqual(client.post("/api/v1/resolutions",json.dumps({"id":str(uuid.uuid4()),"input":self.input}),content_type="application/json").status_code,403)

    def test_real_http_ai_bridge_validates_evidence_and_never_commits(self):
        plan=self.save();received=[]
        class Provider(BaseHTTPRequestHandler):
            def do_POST(server):
                body=json.loads(server.rfile.read(int(server.headers["Content-Length"])));received.append(body)
                response={"planId":body["planId"],"revision":body["revision"],"summary":"Tenggat berubah sesuai jadwal tempat.","reasons":[{"text":"Periksa kembali jadwal kegiatan.","evidenceIds":[str(self.task.id)]}]}
                server.send_response(200);server.send_header("Content-Type","application/json");server.end_headers();server.wfile.write(json.dumps(response).encode())
            def log_message(*args):pass
        server=HTTPServer(("127.0.0.1",0),Provider);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        try:
            with patch.dict(os.environ,{"PANTARA_RESOLUTION_AI_URL":f"http://127.0.0.1:{server.server_port}","PANTARA_RESOLUTION_AI_KEY":"server-only"}):
                response=self.op(plan,"explanation",{"revision":plan["revision"]})
            self.assertEqual(response.status_code,200,response.data);self.assertEqual(response.data["source"],"ai")
            self.assertNotIn("email",json.dumps(received));self.assertNotIn("leaveDates",json.dumps(received));self.assertNotIn("server-only",json.dumps(response.data))
            self.task.refresh_from_db();self.assertEqual(str(self.task.deadline),"2026-10-02")
        finally:server.shutdown();server.server_close();thread.join()

    def test_ai_unavailable_remains_truthful(self):
        plan=self.save()
        with patch.dict(os.environ,{"PANTARA_RESOLUTION_AI_URL":""}):
            response=self.op(plan,"explanation",{"revision":plan["revision"]})
        self.assertEqual(response.data["status"],"unavailable");self.assertEqual(response.data["source"],"rules")

    def test_execution_permissions_and_parent_completion(self):
        data={**self.input,"strategy":"split","changes":[],"parts":[{"id":str(uuid.uuid4()),"title":title,"description":"Selesaikan bagian kegiatan sesuai keluaran","hours":4,"memberId":str(self.people["worker"].id),"dueDate":"2026-10-02","confirmed":True,"requirements":[],"checklist":[]} for title in ["Tempat","Peserta"]]}
        plan=self.ready(data);applied=self.op(plan,"apply",{"key":"split-execution"});self.assertEqual(applied.status_code,200,applied.data)
        children=list(self.task.parts.all())
        for key in ["manager","hr","helper","freelance"]:
            self.as_role(key)
            self.assertEqual(self.client.patch(f"/api/v1/tasks/{children[0].id}/workflow",{"stage":"done","actualHours":4},format="json").status_code,403)
        self.as_role("worker")
        for child in children:
            result=self.client.patch(f"/api/v1/tasks/{child.id}/workflow",{"stage":"done","actualHours":4},format="json")
            self.assertEqual(result.status_code,200,result.data)
        self.task.refresh_from_db();self.assertEqual(self.task.status,"COMPLETED");self.assertEqual(self.task.resolution_data["actualHours"],8)
        self.assertEqual(service.share(service.task_dto(self.task),str(self.people["worker"].id)),0)

    def test_cyclic_parts_and_future_week_limit_are_blocked(self):
        ids=[str(uuid.uuid4()),str(uuid.uuid4())]
        parts=[{"id":ids[i],"title":"Bagian","description":"Selesaikan hasil bagian kegiatan","hours":4,"memberId":str(self.people["worker"].id),"dueDate":"2026-10-02","confirmed":True,"requirements":[],"checklist":[],"dependencies":[ids[1-i]]} for i in range(2)]
        plan=self.save({**self.input,"strategy":"split","changes":[],"parts":parts})
        self.assertEqual(self.op(plan,"request").status_code,400)
        # Next week's limits are checked too, not only the current week.
        plan=self.save({**self.input,"changes":[{"taskId":str(self.task.id),"startDate":"2026-10-05","dueDate":"2026-10-09","remainingHours":60}]})
        self.assertEqual(self.op(plan,"request").status_code,400)

    def test_access_support_and_zero_hours_are_never_overridden(self):
        self.task.access_requirements=["accessible office"];self.task.save()
        plan=self.save();self.assertEqual(self.op(plan,"request").status_code,400)
        self.workspace.access_support=["accessible office"];self.workspace.save()
        plan=self.save();self.assertEqual(self.op(plan,"request").status_code,200)
        profile=self.people["worker"].work_profile;profile.available_hours=0;profile.save()
        plan=self.save();self.assertEqual(self.op(plan,"request").status_code,400)

    def test_transaction_rolls_back_if_database_write_fails_mid_apply(self):
        parts=[{"id":str(uuid.uuid4()),"title":title,"description":"Selesaikan hasil bagian kegiatan ini","hours":4,"memberId":str(self.people["worker"].id),"startDate":"2026-09-29","dueDate":"2026-10-02","confirmed":True,"requirements":[],"checklist":["Hasil diperiksa"]} for title in ["Tempat kegiatan","Peserta kegiatan"]]
        plan=self.ready({**self.input,"strategy":"split","changes":[],"parts":parts})
        original=Task.save
        def save(obj,*args,**kwargs):
            if str(obj.pk)==parts[1]["id"]:raise RuntimeError("simulated database failure")
            return original(obj,*args,**kwargs)
        with patch.object(Task,"save",save):
            with self.assertRaises(RuntimeError):self.op(plan,"apply",{"key":"rollback"})
        self.task.refresh_from_db()
        self.assertFalse(self.task.is_container)
        self.assertEqual(self.task.assignments.get().member_id,self.people["worker"].id)
        self.assertFalse(Task.objects.filter(pk__in=[part["id"] for part in parts]).exists())
        self.assertEqual(ResolutionPlan.objects.get(pk=plan["id"]).data["status"],"ready")

    def test_single_task_scope_and_strategy_boundaries(self):
        other=Task.objects.create(project=self.project,title="Tugas lain",description="Tidak boleh ikut diubah",deadline="2026-10-02",estimated_effort=4)
        data={**self.input,"changes":[{"taskId":str(self.task.id),"dueDate":"2026-10-05"},{"taskId":str(other.id),"dueDate":"2026-10-05"}]}
        response=self.client.post("/api/v1/resolutions/preview",{"id":str(uuid.uuid4()),"input":data},format="json")
        self.assertEqual(response.status_code,200,response.data)
        self.assertIn("Rencana hanya boleh mengubah tugas yang sedang dibuka.",response.data["blockers"])
        self.assertEqual(response.data["changes"],[])
        data={**self.input,"strategy":"reallocate","changes":[{"taskId":str(self.task.id),"memberId":str(self.people["helper"].id),"dueDate":"2026-10-05"}]}
        response=self.client.post("/api/v1/resolutions/preview",{"id":str(uuid.uuid4()),"input":data},format="json")
        self.assertTrue(any("Jadwal, estimasi" in b for b in response.data["blockers"]))
        data={**self.input,"support":{"memberId":str(self.people["helper"].id),"hours":2,"note":"Bantuan lama yang tidak relevan"}}
        response=self.client.post("/api/v1/resolutions/preview",{"id":str(uuid.uuid4()),"input":data},format="json")
        self.assertIn("Pendamping hanya digunakan saat menambah pendamping.",response.data["blockers"])
