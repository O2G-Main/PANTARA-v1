"""Project whiteboards: content only; task state never changes through this API."""
import base64
import binascii
import json
import math
import re
from django.urls import path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import APIException, NotFound, PermissionDenied, ValidationError
from rest_framework.response import Response
from core.team_scope import managed_teams, scope_lock
from work.models import Project, ProjectCanvas
from work import resolution as service


class CanvasConflict(APIException):
    status_code = 409
    default_detail = 'Kanvas berubah di sesi lain. Unduh salinan Anda, lalu muat versi terbaru.'
    default_code = 'canvas_conflict'


def fail(message):
    raise ValidationError({'error': {'code': 'canvas_invalid', 'message': message}})


def number(value, low, high):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value) and low <= value <= high


def validate_elements(elements, project):
    if not isinstance(elements, list) or len(elements) > 600:
        fail('Kanvas maksimal 600 objek.')
    ids = set()
    fields = {'id','kind','x','y','width','height','rotation','color','fill','lineWidth','text','src','taskId','points','fromId','toId','paths','fontFamily','fontSize','fontWeight','italic','textAlign','cells'}
    kinds = {'rectangle','rounded','ellipse','diamond','triangle','pentagon','hexagon','star','parallelogram','cylinder','note','line','double-arrow','elbow-arrow','curve-arrow','text','image','task','stroke','arrow','table'}
    references = set()
    for item in elements:
        if not isinstance(item, dict) or set(item)-fields or not isinstance(item.get('id'), str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,80}', item['id']) or item['id'] in ids or item.get('kind') not in kinds:
            fail('Identitas atau jenis objek kanvas tidak valid.')
        ids.add(item['id'])
        if item['kind']=='table' or 'cells' in item:
            cells=item.get('cells')
            if item['kind']!='table' or not isinstance(cells,list) or not 1<=len(cells)<=20 or not isinstance(cells[0],list) or not 1<=len(cells[0])<=8 or not all(isinstance(row,list) and len(row)==len(cells[0]) and all(isinstance(cell,str) and len(cell)<=500 for cell in row) for row in cells):
                fail('Tabel maksimal 20 baris dan 8 kolom; isi sel maksimal 500 karakter.')
        if not all(number(item.get(k), -1000000, 1000000) for k in ['x','y']) or not all(number(item.get(k), 1, 20000) for k in ['width','height']) or not number(item.get('rotation'), -360, 360) or not number(item.get('lineWidth'), 1, 16):
            fail('Posisi atau ukuran objek tidak valid.')
        if not isinstance(item.get('color'), str) or not re.fullmatch(r'#[a-fA-F0-9]{6}', item['color']) or not isinstance(item.get('fill'), str) or not re.fullmatch(r'(transparent|#[a-fA-F0-9]{6})', item['fill']):
            fail('Warna objek tidak valid.')
        if 'text' in item and (not isinstance(item['text'], str) or len(item['text']) > 5000):
            fail('Teks maksimal 5.000 karakter.')
        if item['kind'] == 'image':
            src = item.get('src')
            if not isinstance(src, str) or len(src) > 800000:
                fail('Gambar kanvas terlalu besar.')
            match = re.fullmatch(r'data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/]+=*)', src)
            if not match:
                fail('Gambar harus PNG, JPEG, atau WebP.')
            try:
                raw = base64.b64decode(match[2], validate=True)
            except (ValueError, binascii.Error):
                fail('Data gambar tidak valid.')
            valid = raw.startswith(b'\x89PNG\r\n\x1a\n') if match[1] == 'png' else raw.startswith(b'\xff\xd8') if match[1] == 'jpeg' else raw.startswith(b'RIFF') and raw[8:12] == b'WEBP'
            if not valid:
                fail('Isi gambar tidak sesuai formatnya.')
        if item['kind'] == 'task':
            references.add(str(service.identifier(item.get('taskId'))))
        if item['kind'] in {'arrow','line','double-arrow','elbow-arrow','curve-arrow'} or item['kind']=='stroke' and 'paths' not in item:
            points = item.get('points')
            if not isinstance(points, list) or not 1 <= len(points) <= 8000 or not all(isinstance(p, dict) and set(p) == {'x','y'} and number(p['x'],0,20000) and number(p['y'],0,20000) for p in points):
                fail('Goresan atau panah tidak valid.')
        if 'paths' in item:
            paths=item['paths']
            if item['kind']!='stroke' or not isinstance(paths,list) or not 1<=len(paths)<=200 or not all(isinstance(path,list) and path and all(isinstance(p,dict) and set(p)=={'x','y'} and number(p['x'],0,20000) and number(p['y'],0,20000) for p in path) for path in paths) or sum(len(path) for path in paths)>8000:
                fail('Gambar pena terlalu panjang atau tidak valid.')
        if ('fontFamily' in item and item['fontFamily'] not in ['sans','serif','mono','handwritten']) or ('fontSize' in item and not number(item['fontSize'],8,160)) or ('fontWeight' in item and (type(item['fontWeight']) is not int or item['fontWeight'] not in [400,600,700])) or ('italic' in item and not isinstance(item['italic'],bool)) or ('textAlign' in item and item['textAlign'] not in ['left','center','right']):
            fail('Pengaturan font tidak valid.')
        for key in ['fromId','toId']:
            if key in item and (not isinstance(item[key], str) or item[key] == item['id']):
                fail('Hubungan objek tidak valid.')
    if references != set(str(pk) for pk in project.tasks.filter(pk__in=references).values_list('pk',flat=True)):
        fail('Kartu tugas harus berasal dari pekerjaan yang sama.')
    for item in elements:
        if any(item.get(key) and item[key] not in ids for key in ['fromId','toId']):
            fail('Objek penghubung tidak ditemukan.')
    if len(json.dumps(elements, ensure_ascii=False).encode('utf-8')) > 12000000:
        fail('Kanvas terlalu besar. Hapus gambar yang tidak diperlukan.')
    return elements


def access(member, project):
    role = service.role(member)
    if role == 'hr':
        return False
    if role == 'manager':
        if not managed_teams(member).filter(pk=project.team_id).exists():
            raise PermissionDenied('Kanvas berada di luar divisi Anda.')
        return True
    own = str(member.id)
    for task in project.tasks.prefetch_related('assignments'):
        dto = service.task_dto(task)
        if not dto.get('proposal') and any(a['memberId'] == own for a in dto['assignments'] + dto.get('supportAssignments', [])):
            return True
    raise PermissionDenied('Anda belum terlibat dalam pekerjaan ini.')


def dto(project, canvas=None):
    return {'schemaVersion':1,'projectId':str(project.id),'revision':canvas.revision if canvas else 0,'elements':canvas.elements if canvas else [],'updatedAt':canvas.updated_at.isoformat() if canvas else '', 'updatedBy':canvas.updated_by.name if canvas and canvas.updated_by_id else ''}


@api_view(['GET','PUT'])
@permission_classes([IsAuthenticated])
def project_canvas(request, project_id):
    member = service.actor(request.user)
    project = Project.objects.select_related('team__division').filter(pk=project_id,workspace=member.team.workspace).first()
    if not project:
        raise NotFound('Pekerjaan tidak ditemukan.')
    if request.method == 'GET':
        editable = access(member, project)
        return Response({'document':dto(project,ProjectCanvas.objects.filter(project=project).first()),'canEdit':editable})
    if int(request.META.get('CONTENT_LENGTH') or 0) > 12500000:
        fail('Kanvas terlalu besar.')
    with scope_lock(member):
        project.refresh_from_db()
        if not access(member, project):
            raise PermissionDenied('HR dapat membaca kanvas, tanpa mengubah isinya.')
        payload = request.data
        if not isinstance(payload, dict) or set(payload)-{'schemaVersion','revision','elements'} or payload.get('schemaVersion') != 1 or not isinstance(payload.get('revision'), int) or isinstance(payload.get('revision'),bool) or payload['revision'] < 0:
            fail('Versi dokumen kanvas tidak valid.')
        elements = validate_elements(payload.get('elements'), project)
        canvas = ProjectCanvas.objects.select_for_update().filter(project=project).first()
        if payload['revision'] != (canvas.revision if canvas else 0):
            raise CanvasConflict()
        if not canvas:
            canvas = ProjectCanvas(project=project)
        canvas.elements = elements
        canvas.revision += 1
        canvas.updated_by = member
        canvas.save()
        return Response({'document':dto(project,canvas),'canEdit':True})


urlpatterns = [path('projects/<uuid:project_id>/canvas',project_canvas)]
