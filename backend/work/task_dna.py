"""Persistence boundary for Manager-reviewed Task DNA proposals."""

from django.db import transaction
from django.db.models import Max
from django.utils import timezone
from rest_framework import serializers
from rest_framework.exceptions import ValidationError

from adaptive.models import Skill, TaskSkillRequirement
from work.jev_dna import analyze_task_dna
from work.models import Task, TaskDna

EFFORT_HOURS = {'S': 3, 'M': 6, 'L': 12, 'XL': 20}
LEVELS = {'beginner': 1, 'intermediate': 2, 'advanced': 3}
PROFICIENCY = {1: 'BEGINNER', 2: 'INTERMEDIATE', 3: 'ADVANCED'}
COMPLEXITY = {'low': 1, 'medium': 2, 'high': 3}
PROMPT_VERSION = 'task-dna-v1'


def _source(task, catalog):
    return {'title': task.title, 'description': task.description,
            'catalog': [{'id': item['id'], 'name': item['name']} for item in catalog]}


def analyze(task):
    skills = list(Skill.objects.order_by('canonical_name').values('id', 'canonical_name'))
    catalog = [{'id': str(skill['id']), 'name': skill['canonical_name']} for skill in skills]
    open_tasks = [{'id': str(row['id']), 'title': row['title']} for row in
                  Task.objects.filter(project=task.project).exclude(pk=task.pk)
                  .exclude(status='COMPLETED').order_by('created_at').values('id', 'title')[:10]]
    serializers.CharField(max_length=255).run_validation(task.title)
    serializers.CharField(max_length=10000, allow_blank=True).run_validation(task.description)
    if len(catalog) > 30:
        raise ValidationError('Katalog maksimum 30 kompetensi.')
    source = _source(task, catalog)
    source['projectId'] = str(task.project_id)
    proposal = analyze_task_dna(task.title, task.description, catalog, open_tasks, fallback=True)
    with transaction.atomic():
        locked = Task.objects.select_for_update().get(pk=task.pk)
        current_source = _source(locked, catalog)
        current_source['projectId'] = str(locked.project_id)
        if current_source != source:
            raise ValueError('Sumber tugas berubah saat analisis. Jalankan ulang.')
        version = (TaskDna.objects.filter(task=locked).aggregate(value=Max('version'))['value'] or 0) + 1
        return TaskDna.objects.create(
            task=locked, version=version, proposal=proposal, model=proposal['model'] or '',
            prompt=PROMPT_VERSION, source_snapshot=source, status=proposal['status'])


def serialize(dna):
    confirmed = dna.status == 'confirmed'
    data = dna.final if confirmed else dna.proposal
    if confirmed:
        requirements = [{'competencyId': item['competencyId'], 'level': item['level'],
                         'p': None, 'reviewRequired': False} for item in data.get('requirements', [])]
        complexity = data.get('complexity')
        effort = data.get('effortSize')
        dependencies = [{'taskId': item['taskId'], 'p': None, 'status': 'required'}
                        for item in data.get('dependencies', [])]
    else:
        requirements = [{'competencyId': item['competencyId'], 'level': LEVELS[item['level']['value']],
                         'p': item['relevance'], 'reviewRequired': item['reviewRequired']}
                        for item in data.get('requirements', [])]
        complexity_value = data.get('complexity')
        complexity = None if complexity_value is None else COMPLEXITY[complexity_value['value']]
        effort_value = data.get('effortSize')
        effort = None if effort_value is None else effort_value['value']
        dependencies = [{'taskId': item['taskId'], 'p': item['probability'], 'status': item['status']}
                        for item in data.get('dependencies', [])]
    return {'id': str(dna.id), 'version': dna.version, 'status': dna.status,
            'model': dna.model or None, 'prompt': dna.prompt, 'requirements': requirements,
            'complexity': complexity, 'effortSize': effort,
            'effortHours': EFFORT_HOURS.get(effort), 'dependencies': dependencies,
            'reviewRequired': False if confirmed else data.get('reviewRequired', True),
            'confirmed': confirmed}


def _uuid(value, message):
    return serializers.UUIDField(error_messages={'invalid': message}).run_validation(value)


def _creates_cycle(task, dependency_ids):
    graph = {}
    for row in Task.objects.select_for_update().filter(project=task.project).only('id', 'resolution_data'):
        graph[str(row.id)] = {str(item.get('taskId')) for item in row.resolution_data.get('dna', {}).get('dependencies', [])
                              if isinstance(item, dict) and item.get('taskId')}
    graph[str(task.id)] = set(dependency_ids)

    def reaches(current, target, seen):
        if current == target:
            return True
        if current in seen:
            return False
        return any(reaches(next_id, target, seen | {current}) for next_id in graph.get(current, set()))

    return any(reaches(item, str(task.id), set()) for item in dependency_ids)


def confirm(dna, value, manager):
    keys = {'version', 'requirements', 'complexity', 'effortSize', 'dependencies'}
    if not isinstance(value, dict) or set(value) != keys:
        raise ValueError('Format Task DNA tidak valid.')
    requirements, dependencies = value['requirements'], value['dependencies']
    if (type(value['version']) is not int or not isinstance(requirements, list)
            or not isinstance(dependencies, list) or len(requirements) > 30 or len(dependencies) > 10
            or type(value['complexity']) is not int or value['complexity'] not in {1, 2, 3}
            or not isinstance(value['effortSize'], str) or value['effortSize'] not in EFFORT_HOURS):
        raise ValueError('Nilai Task DNA tidak valid.')
    if any(not isinstance(item, dict) or set(item) != {'competencyId', 'level'}
           or type(item.get('level')) is not int or item['level'] not in {1, 2, 3} for item in requirements):
        raise ValueError('Kebutuhan Task DNA tidak valid.')
    if any(not isinstance(item, dict) or set(item) != {'taskId'} for item in dependencies):
        raise ValueError('Dependensi Task DNA tidak valid.')
    skill_ids = [str(_uuid(item.get('competencyId'), 'Kebutuhan Task DNA tidak valid.')) for item in requirements]
    dependency_ids = [str(_uuid(item.get('taskId'), 'Dependensi Task DNA tidak valid.')) for item in dependencies]
    if len(skill_ids) != len(set(skill_ids)) or len(dependency_ids) != len(set(dependency_ids)):
        raise ValueError('Kebutuhan atau dependensi tidak boleh duplikat.')

    with transaction.atomic():
        locked_task = Task.objects.select_for_update().get(pk=dna.task_id)
        locked = TaskDna.objects.select_for_update().get(pk=dna.pk)
        latest = TaskDna.objects.filter(task=locked_task).aggregate(value=Max('version'))['value']
        if value['version'] != locked.version or locked.version != latest:
            raise ValueError('Versi Task DNA sudah kedaluwarsa.')
        if locked.status == 'confirmed':
            raise ValueError('Task DNA sudah dikonfirmasi.')
        catalog = [{'id': str(row['id']), 'name': row['canonical_name']} for row in
                   Skill.objects.order_by('canonical_name').values('id', 'canonical_name')]
        current_source = _source(locked_task, catalog)
        current_source['projectId'] = str(locked_task.project_id)
        if locked.source_snapshot != current_source:
            raise ValueError('Sumber tugas berubah. Jalankan analisis ulang.')
        found_skills = {str(item) for item in Skill.objects.filter(id__in=skill_ids).values_list('id', flat=True)}
        found_tasks = {str(item) for item in Task.objects.filter(project=locked_task.project, id__in=dependency_ids)
                       .exclude(pk=locked_task.pk).values_list('id', flat=True)}
        if found_skills != set(skill_ids) or found_tasks != set(dependency_ids):
            raise ValueError('Katalog kompetensi atau dependensi tidak valid.')
        if _creates_cycle(locked_task, dependency_ids):
            raise ValueError('Dependensi tugas membentuk siklus.')
        final = {'requirements': [{'competencyId': skill_id, 'level': row['level']}
                                  for skill_id, row in zip(skill_ids, requirements)],
                 'complexity': value['complexity'], 'effortSize': value['effortSize'],
                 'dependencies': [{'taskId': item} for item in dependency_ids]}
        locked.final, locked.status = final, 'confirmed'
        locked.confirmed_by, locked.confirmed_at = manager, timezone.now()
        locked.save(update_fields=['final', 'status', 'confirmed_by', 'confirmed_at'])
        TaskSkillRequirement.objects.filter(task=locked_task).delete()
        skills = {str(skill.id): skill for skill in Skill.objects.filter(id__in=skill_ids)}
        TaskSkillRequirement.objects.bulk_create([
            TaskSkillRequirement(task=locked_task, skill=skills[row['competencyId']],
                                 requirement_type='REQUIRED', minimum_proficiency=PROFICIENCY[row['level']])
            for row in final['requirements']])
        locked_task.required_skills = [{'skill': skills[row['competencyId']].canonical_name,
                                        'priority': 'REQUIRED', 'min_level': PROFICIENCY[row['level']]}
                                       for row in final['requirements']]
        locked_task.estimated_effort = EFFORT_HOURS[value['effortSize']]
        locked_task.complexity = {1: 'LOW', 2: 'MEDIUM', 3: 'HIGH'}[value['complexity']]
        resolution_data = dict(locked_task.resolution_data)
        resolution_data['dna'] = {'requirements': [{'competencyId': row['competencyId'], 'level': row['level'],
                                                     'p': None, 'quote': None} for row in final['requirements']],
                                  'effortSize': value['effortSize'], 'effortP': None,
                                  'effortHours': locked_task.estimated_effort, 'complexity': value['complexity'],
                                  'complexitySpread': None, 'dependencies': final['dependencies'],
                                  'model': locked.model or None, 'prompt': locked.prompt, 'confirmed': True}
        locked_task.resolution_data = resolution_data
        locked_task.save(update_fields=['required_skills', 'estimated_effort', 'complexity',
                                        'resolution_data', 'updated_at'])
    return locked
