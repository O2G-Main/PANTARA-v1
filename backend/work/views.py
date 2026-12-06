from typing import ClassVar

from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from adaptive.evidence import propose_task_evidence, sync_task_requirements
from adaptive.serializers import AdaptiveAnalysisSerializer
from adaptive.services import AdaptiveEngine
from core.team_scope import managed_teams, require_assignment, require_team, scope_lock
from work.models import Assignment, Blocker, CompletionEvidence, Project, Task
from work.resolution import actor
from work.serializers import (
    AssignmentSerializer,
    BlockerSerializer,
    CompletionEvidenceSerializer,
    ProjectSerializer,
    TaskSerializer,
)
from work.task_dna import analyze as analyze_task_dna
from work.task_dna import confirm as confirm_task_dna
from work.task_dna import serialize as serialize_task_dna


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes: ClassVar = [IsAuthenticated]

    def get_queryset(self):
        return super().get_queryset().filter(team__in=managed_teams(actor(self.request.user)))

    def perform_create(self,serializer):
        manager=actor(self.request.user);team=serializer.validated_data['team']
        require_team(manager,team)
        if serializer.validated_data['workspace']!=team.workspace:raise PermissionDenied('Ruang kerja tidak sesuai tim.')
        serializer.save()

    def perform_update(self,serializer):
        manager=actor(self.request.user);team=serializer.validated_data.get('team',serializer.instance.team)
        require_team(manager,team)
        if serializer.validated_data.get('workspace',serializer.instance.workspace)!=team.workspace:raise PermissionDenied('Ruang kerja tidak sesuai tim.')
        serializer.save()


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes: ClassVar = [IsAuthenticated]

    def get_queryset(self):
        return super().get_queryset().filter(project__team__in=managed_teams(actor(self.request.user)))

    def perform_create(self, serializer):
        require_team(actor(self.request.user), serializer.validated_data['project'].team)
        task = serializer.save()
        sync_task_requirements(task)
        AdaptiveEngine.refresh_team(task.project.team, 'task_created')

    def perform_update(self, serializer):
        require_team(actor(self.request.user), serializer.validated_data.get('project',serializer.instance.project).team)
        task = serializer.save()
        if 'required_skills' in serializer.validated_data:
            sync_task_requirements(task)
        if task.status == 'COMPLETED' and hasattr(task, 'completion_evidence'):
            propose_task_evidence(task)
        AdaptiveEngine.refresh_team(task.project.team, 'task_updated')

    def perform_destroy(self, instance):
        team = instance.project.team
        instance.delete()
        AdaptiveEngine.refresh_team(team, 'task_deleted')

    @action(detail=True, methods=['post'], url_path='analyze-dna')
    def analyze_dna(self, request, pk=None):
        task = self.get_object()
        manager = actor(request.user)
        try:
            with scope_lock(manager):
                require_team(manager, task.project.team)
                dna = analyze_task_dna(task)
        except ValueError as exc:
            raise ValidationError({'error': str(exc)}) from exc
        return Response(serialize_task_dna(dna), status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['put'], url_path='confirm-dna')
    def confirm_dna(self, request, pk=None):
        task = self.get_object()
        manager = actor(request.user)
        require_team(manager, task.project.team)
        dna = task.dna_versions.first()
        if not dna:
            raise ValidationError({'error': 'Analisis Task DNA belum tersedia.'})
        try:
            with scope_lock(manager):
                require_team(manager, task.project.team)
                dna = confirm_task_dna(dna, request.data, manager)
        except ValueError as exc:
            raise ValidationError({'error': str(exc)}) from exc
        return Response(serialize_task_dna(dna))

    @action(detail=True, methods=['post'])
    def analyze(self, request, pk=None):
        """Analyze task and generate assignment recommendations."""
        task = self.get_object()

        analysis = AdaptiveEngine.save_analysis(task)

        serializer = AdaptiveAnalysisSerializer(analysis)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        """Assign task to a member (human decision)."""
        task = self.get_object()
        serializer = AssignmentSerializer(data=request.data)

        if serializer.is_valid():
            if serializer.validated_data['task'] != task:
                raise ValidationError({'task': 'Must match URL task.'})
            manager=actor(request.user)
            require_assignment(manager,task,[serializer.validated_data['member'].id])
            with scope_lock(manager):
                require_assignment(manager,task,[serializer.validated_data['member'].id])
                assignment = serializer.save(decided_by=manager)
                task.status = 'IN_PROGRESS'
                task.save()
            AdaptiveEngine.refresh_team(task.project.team, 'assignment_changed')
            return Response(AssignmentSerializer(assignment).data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark task as completed with evidence."""
        task = self.get_object()
        serializer = CompletionEvidenceSerializer(data=request.data)

        if serializer.is_valid():
            if serializer.validated_data['task'] != task:
                raise ValidationError({'task': 'Must match URL task.'})
            with transaction.atomic():
                evidence = serializer.save()
                task.status = 'COMPLETED'
                task.progress = 100
                task.save()
                propose_task_evidence(task)
            AdaptiveEngine.refresh_team(task.project.team, 'task_completed')
            return Response(CompletionEvidenceSerializer(evidence).data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AssignmentViewSet(viewsets.ModelViewSet):
    queryset = Assignment.objects.all()
    serializer_class = AssignmentSerializer
    permission_classes: ClassVar = [IsAuthenticated]

    def get_queryset(self):
        return super().get_queryset().filter(task__project__team__in=managed_teams(actor(self.request.user)))

    def perform_create(self, serializer):
        manager=actor(self.request.user)
        with scope_lock(manager):
            require_assignment(manager,serializer.validated_data['task'],[serializer.validated_data['member'].id])
            assignment = serializer.save(decided_by=manager)
        AdaptiveEngine.refresh_team(assignment.task.project.team, 'assignment_changed')

    def perform_update(self, serializer):
        manager=actor(self.request.user)
        with scope_lock(manager):
            require_assignment(manager,serializer.validated_data.get('task',serializer.instance.task),[serializer.validated_data.get('member',serializer.instance.member).id])
            assignment = serializer.save(decided_by=manager)
        AdaptiveEngine.refresh_team(assignment.task.project.team, 'assignment_changed')

    def perform_destroy(self, instance):
        team = instance.task.project.team
        manager=actor(self.request.user)
        with scope_lock(manager):
            require_team(manager,team)
            instance.delete()
        AdaptiveEngine.refresh_team(team, 'assignment_changed')


class BlockerViewSet(viewsets.ModelViewSet):
    queryset = Blocker.objects.all()
    serializer_class = BlockerSerializer

    def perform_update(self, serializer):
        blocker = serializer.save()
        AdaptiveEngine.refresh_team(blocker.task.project.team, 'blocker_changed')

    def create(self, request, *args, **kwargs):
        """Create blocker and update task status."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        blocker = serializer.save()

        # Update task status to BLOCKED
        task = blocker.task
        task.status = 'BLOCKED'
        task.save()
        AdaptiveEngine.refresh_team(task.project.team, 'blocker_reported')

        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CompletionEvidenceViewSet(viewsets.ModelViewSet):
    queryset = CompletionEvidence.objects.all()
    serializer_class = CompletionEvidenceSerializer

    def perform_create(self, serializer):
        evidence = serializer.save()
        if evidence.task.status == 'COMPLETED':
            propose_task_evidence(evidence.task)
        AdaptiveEngine.refresh_team(evidence.task.project.team, 'completion_evidence')

    def perform_update(self, serializer):
        evidence = serializer.save()
        AdaptiveEngine.refresh_team(evidence.task.project.team, 'completion_evidence')
