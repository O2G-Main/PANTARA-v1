"""Execution endpoints used by resolution participants; authority is checked per task."""
import copy
import math
import uuid
from django.db import transaction
from django.urls import path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, NotFound
from work.models import Task
from work import resolution as service


def load(member,task_id):
    task=Task.objects.select_for_update().filter(pk=task_id,project__workspace=member.team.workspace).first()
    if not task:raise NotFound("Tugas tidak ditemukan.")
    dto=service.task_dto(task)
    if service.role(member)=='manager':
        service.require_input_scope(member, {'taskId':str(task.id)})
    own=str(member.id)
    primary=any(a["memberId"]==own for a in dto["assignments"])
    support=any(a["memberId"]==own for a in dto.get("supportAssignments",[]))
    if service.role(member) not in {"manager","hr"} and not primary and not support:
        raise PermissionDenied("Tugas ini bukan bagian pekerjaan Anda.")
    return task,dto,primary

def save(task,dto):
    task.resolution_data=dto
    task.remaining_hours=dto["remainingHours"]
    task.status="COMPLETED" if dto["status"]=="selesai" else "BLOCKED" if dto.get("workStage")=="blocked" else "IN_PROGRESS"
    task.progress=100 if dto["status"]=="selesai" else task.progress
    task.save(update_fields=["resolution_data","remaining_hours","status","progress","updated_at"])

def aggregate(task):
    if not task.parent_id:return
    parent=Task.objects.select_for_update().get(pk=task.parent_id)
    children=list(parent.parts.all())
    if parent.status=="COMPLETED" or parent.resolution_data.get("workStage")=="review" or not children or any(c.status!="COMPLETED" for c in children):return
    dto=service.task_dto(parent)
    review=dto.get("requiresReview",False)
    dto.update(status="berjalan" if review else "selesai",workStage="review" if review else "done",actualHours=(dto.get("actualHours") or 0)+sum(c.resolution_data.get("actualHours",0) for c in children),remainingHours=0)
    save(parent,dto)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def detail(request,task_id):
    member=service.actor(request.user)
    with transaction.atomic():
        _,dto,_=load(member,task_id)
        return Response({"task":dto,"decisions":[]})

@api_view(["PATCH","POST"])
@permission_classes([IsAuthenticated])
def execution(request,task_id,kind):
    member=service.actor(request.user);at=service.stamp()
    with transaction.atomic():
        task,dto,primary=load(member,task_id)
        manager=service.role(member)=="manager"
        executable=primary and service.role(member) in {"karyawan","freelance"} and not task.is_container and task.status!="COMPLETED" and dto.get("workStage")!="review"
        if kind=="review-work":
            if not manager or dto.get("workStage")!="review":raise PermissionDenied("Hanya Manager meninjau hasil yang diajukan.")
            approve=request.data.get("approve")
            if type(approve) is not bool:service.fail("Keputusan tinjauan tidak valid.")
            note=request.data.get("note","")
            if not service.text(note) or not approve and len(note.strip())<10:service.fail("Jelaskan bagian hasil yang perlu direvisi.")
            if task.is_container and not approve:service.fail("Tinjau bagian yang perlu direvisi sebelum menyelesaikan induk.")
            dto.update(status="selesai" if approve else "berjalan",workStage="done" if approve else "doing",reviewNote=note,remainingHours=0 if approve else max(1,dto["remainingHours"]))
        elif kind=="workflow":
            if not executable:raise PermissionDenied("Progres hanya diperbarui penanggung jawab aktif.")
            stage=request.data.get("stage")
            if stage not in {"todo","doing","blocked","review","done"}:service.fail("Status pekerjaan tidak valid.")
            reason=request.data.get("reason","")
            if not service.text(reason) or stage=="blocked" and len(reason.strip())<10:service.fail("Jelaskan hambatan minimal 10 karakter.")
            if stage in {"done","review"}:
                if any(not row["done"] for row in dto.get("checklist",[])):service.fail("Selesaikan semua langkah sebelum mengajukan hasil.")
                if not service.positive(request.data.get("actualHours")):service.fail("Isi jam aktual lebih dari nol.")
                dto["actualHours"]=request.data["actualHours"]
            target="review" if stage=="done" and dto.get("requiresReview") else stage
            dto.update(status="selesai" if target=="done" else "berjalan",workStage=target,blockedReason=reason if target=="blocked" else "")
            if target=="done":dto.update(remainingHours=0,completedAt=service.today())
        elif kind=="result-note":
            if not executable:raise PermissionDenied("Hasil hanya ditulis penanggung jawab aktif.")
            note=request.data.get("note")
            if not service.text(note):service.fail("Ringkasan hasil tidak valid.")
            dto["resultNote"]=note
        elif kind=="execution-data":
            if not executable:raise PermissionDenied("Pengerjaan hanya diperbarui penanggung jawab aktif.")
            allowed={"remainingHours","resultNote","deliverableUrl","checklist"}
            if set(request.data)-allowed:service.fail("Ada data di luar kewenangan pengerjaan.")
            remaining=request.data.get("remainingHours",dto["remainingHours"])
            if type(remaining) not in {int,float} or not math.isfinite(remaining) or remaining<0 or remaining>10000:service.fail("Sisa estimasi tidak valid.")
            checklist=request.data.get("checklist",dto.get("checklist",[]))
            before=dto.get("checklist",[])
            if not isinstance(checklist,list) or len(checklist)!=len(before) or any(not isinstance(a,dict) or a.get("id")!=b["id"] or a.get("text")!=b["text"] or type(a.get("done")) is not bool for a,b in zip(checklist,before)):service.fail("Definisi langkah hanya ditentukan Manager.")
            for key in {"resultNote","deliverableUrl"}&set(request.data):
                if not service.text(request.data[key]):service.fail("Hasil pekerjaan tidak valid.")
                if key=="deliverableUrl" and request.data[key] and not request.data[key].startswith(("https://","http://")):service.fail("Gunakan tautan HTTP atau HTTPS.")
            dto.update({k:copy.deepcopy(v) for k,v in request.data.items() if k in allowed})
        elif kind=="comments":
            if service.role(member)=="hr":raise PermissionDenied("Komentar operasional berada pada Manager dan pelaksana.")
            text=request.data.get("text","")
            if not service.text(text) or not text.strip():service.fail("Tulis komentar terlebih dahulu.")
            comment={"id":str(uuid.uuid4()),"author":member.name,"at":at,"text":text.strip(),"mentions":[]}
            dto["comments"]=dto.get("comments",[])+[comment]
        else:service.fail("Aksi pengerjaan tidak dikenal.")
        dto["activity"]=dto.get("activity",[])+[{"id":str(uuid.uuid4()),"actor":member.name,"at":at,"text":"Pengerjaan diperbarui" if kind!="review-work" else "Hasil ditinjau Manager"}]
        save(task,dto);aggregate(task)
        return Response({"task":service.task_dto(task),"comment":comment} if kind=="comments" else {"task":service.task_dto(task)})

urlpatterns=[path("tasks/<uuid:task_id>",detail),path("tasks/<uuid:task_id>/<str:kind>",execution)]
