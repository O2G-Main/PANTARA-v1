"""HR-owned team responsibility. Missing responsibility never grants access."""
from rest_framework.exceptions import PermissionDenied
from core.models import Team, Member
from core.models import Workspace
from django.db import transaction
from contextlib import contextmanager

@contextmanager
def scope_lock(member):
    with transaction.atomic():
        Workspace.objects.select_for_update().get(pk=member.team.workspace_id)
        yield

def managed_teams(manager):
    if manager.role not in {'ADMIN', 'TEAM_LEAD'}:
        return Team.objects.none()
    return Team.objects.filter(workspace_id=manager.team.workspace_id, manager=manager, is_pool=False)

def require_team(manager, team):
    if not managed_teams(manager).filter(pk=team.pk).exists():
        raise PermissionDenied('Tim ini bukan tanggung jawab Anda. Hubungi HR.')

def require_assignment(manager, task, ids):
    require_team(manager, task.project.team)
    allowed = Member.objects.filter(team__in=managed_teams(manager), role__in=['EMPLOYEE', 'FREELANCE']).exclude(user__is_active=False)
    if any(not allowed.filter(pk=member_id).exists() for member_id in ids):
        raise PermissionDenied('Penerima atau pendamping berada di luar tim yang Anda kelola.')

def scope_rows(workspace):
    return [{'division': team.name, 'team': team.name, 'managerEmail': team.manager.email if team.manager_id else ''} for team in Team.objects.filter(workspace=workspace).select_related('manager')]
