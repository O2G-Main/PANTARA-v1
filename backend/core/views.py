from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from core.team_scope import managed_teams, scope_lock
from rest_framework.decorators import action
from rest_framework.response import Response
from core.models import Workspace, Team, Member, WorkProfile, CapacitySignal
from core.serializers import (
    WorkspaceSerializer, TeamSerializer, MemberSerializer,
    WorkProfileSerializer, CapacitySignalSerializer
)
from adaptive.services import AdaptiveEngine
from adaptive.evidence import sync_profile_skills


class WorkspaceViewSet(viewsets.ModelViewSet):
    queryset = Workspace.objects.all()
    serializer_class = WorkspaceSerializer

    def perform_update(self, serializer):
        workspace = serializer.save()
        for team in workspace.teams.all():
            AdaptiveEngine.refresh_team(team, 'access_support_changed')


class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        from work.resolution import actor
        member=actor(self.request.user)
        qs=super().get_queryset().filter(workspace=member.team.workspace)
        return qs if member.role=="HR" else qs.filter(pk__in=managed_teams(member)) if member.role in {"ADMIN","TEAM_LEAD"} else qs.filter(pk=member.team_id)

    def check_hr(self):
        from work.resolution import actor
        member=actor(self.request.user)
        if member.role!='HR':raise PermissionDenied('Susunan tim hanya diatur HR.')
        return member

    def perform_create(self,serializer):
        member=self.check_hr()
        if serializer.validated_data['workspace']!=member.team.workspace:raise PermissionDenied('Ruang kerja tidak sesuai.')
        with scope_lock(member):serializer.save()

    def perform_update(self,serializer):
        member=self.check_hr()
        if serializer.validated_data.get('workspace',serializer.instance.workspace)!=member.team.workspace:raise PermissionDenied('Ruang kerja tidak sesuai.')
        with scope_lock(member):serializer.save()

    def perform_destroy(self,instance):
        member=self.check_hr()
        with scope_lock(member):instance.delete()


class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        from work.resolution import actor
        member=actor(self.request.user)
        qs=super().get_queryset().filter(team__workspace=member.team.workspace)
        return qs if member.role=='HR' else qs.filter(team__in=managed_teams(member)) if member.role in {'ADMIN','TEAM_LEAD'} else qs.filter(pk=member.pk)

    def check_hr(self,team):
        from work.resolution import actor
        member=actor(self.request.user)
        if member.role!='HR' or team.workspace_id!=member.team.workspace_id:raise PermissionDenied('Data anggota hanya diatur HR dalam ruang kerja yang sama.')
        return member

    def perform_create(self, serializer):
        hr=self.check_hr(serializer.validated_data['team'])
        with scope_lock(hr):member = serializer.save()
        AdaptiveEngine.refresh_team(member.team, 'team_changed')

    def perform_update(self,serializer):
        hr=self.check_hr(serializer.validated_data.get('team',serializer.instance.team))
        with scope_lock(hr):member=serializer.save()
        AdaptiveEngine.refresh_team(member.team,'team_changed')

    def perform_destroy(self,instance):
        hr=self.check_hr(instance.team)
        with scope_lock(hr):instance.delete()

    @action(detail=True, methods=['post'])
    def capacity(self, request, pk=None):
        """Update member capacity signal."""
        member = self.get_object()
        serializer = CapacitySignalSerializer(data={**request.data, 'member': member.id})

        if serializer.is_valid():
            signal = serializer.save()
            AdaptiveEngine.refresh_team(member.team, 'capacity_signal_changed')
            return Response(CapacitySignalSerializer(signal).data)

        return Response(serializer.errors, status=400)


class WorkProfileViewSet(viewsets.ModelViewSet):
    queryset = WorkProfile.objects.all()
    serializer_class = WorkProfileSerializer

    def perform_create(self, serializer):
        profile = serializer.save()
        sync_profile_skills(profile)
        AdaptiveEngine.refresh_team(profile.member.team, 'profile_changed')

    def perform_update(self, serializer):
        profile = serializer.save()
        if 'skills' in serializer.validated_data:
            sync_profile_skills(profile)
        AdaptiveEngine.refresh_team(profile.member.team, 'profile_changed')


class CapacitySignalViewSet(viewsets.ModelViewSet):
    queryset = CapacitySignal.objects.all()
    serializer_class = CapacitySignalSerializer

    def perform_create(self, serializer):
        signal = serializer.save()
        AdaptiveEngine.refresh_team(signal.member.team, 'capacity_signal_changed')

    def perform_update(self, serializer):
        signal = serializer.save()
        AdaptiveEngine.refresh_team(signal.member.team, 'capacity_signal_changed')

    def perform_destroy(self, instance):
        team = instance.member.team
        instance.delete()
        AdaptiveEngine.refresh_team(team, 'capacity_signal_changed')
