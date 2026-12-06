import uuid
from typing import ClassVar

from django.db import models

from core.models import Member, Team, Workspace


class Project(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='projects')
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='projects')
    name = models.CharField(max_length=255)
    deadline = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class TaskStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pending'
    IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
    BLOCKED = 'BLOCKED', 'Blocked'
    COMPLETED = 'COMPLETED', 'Completed'


class TaskComplexity(models.TextChoices):
    LOW = 'LOW', 'Low'
    MEDIUM = 'MEDIUM', 'Medium'
    HIGH = 'HIGH', 'High'


class Task(models.Model):
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.PROTECT, related_name="parts")
    is_container = models.BooleanField(default=False)
    start_date = models.DateField(null=True, blank=True)
    remaining_hours = models.FloatField(null=True, blank=True)
    resolution_data = models.JSONField(default=dict)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    tags = models.JSONField(default=list)
    required_skills = models.JSONField(default=list)  # list of str
    complexity = models.CharField(max_length=10, choices=TaskComplexity.choices, default=TaskComplexity.MEDIUM)
    estimated_effort = models.IntegerField(help_text='Hours')
    progress = models.PositiveSmallIntegerField(default=0, help_text='Percent complete (0-100)')
    deadline = models.DateField(null=True, blank=True)
    access_requirements = models.JSONField(default=list)  # list of str e.g. ["Flexible Hours", "Remote"]
    status = models.CharField(max_length=20, choices=TaskStatus.choices, default=TaskStatus.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class TaskDna(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='dna_versions')
    version = models.PositiveIntegerField()
    proposal = models.JSONField(default=dict)
    final = models.JSONField(default=dict)
    model = models.CharField(max_length=100, blank=True)
    prompt = models.CharField(max_length=100, blank=True)
    source_snapshot = models.JSONField(default=dict)
    status = models.CharField(max_length=20, default='proposal')
    confirmed_by = models.ForeignKey(Member, null=True, blank=True, on_delete=models.SET_NULL,
                                     related_name='confirmed_task_dnas')
    confirmed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints: ClassVar = [models.UniqueConstraint(fields=['task', 'version'], name='unique_task_dna_version')]
        ordering: ClassVar = ['-version']


class Assignment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='assignments')
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='assignments')
    decided_by = models.ForeignKey(Member, on_delete=models.SET_NULL, null=True, related_name='decisions_made')
    reason = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.task.title} → {self.member.name}"


class BlockerType(models.TextChoices):
    TECHNICAL = 'TECHNICAL', 'Technical'
    ACCESS = 'ACCESS', 'Access'
    DEPENDENCY = 'DEPENDENCY', 'Dependency'
    RESOURCE = 'RESOURCE', 'Resource'
    OTHER = 'OTHER', 'Other'


class BlockerStatus(models.TextChoices):
    OPEN = 'OPEN', 'Open'
    IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
    RESOLVED = 'RESOLVED', 'Resolved'


class Blocker(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='blockers')
    type = models.CharField(max_length=20, choices=BlockerType.choices)
    note = models.TextField()
    status = models.CharField(max_length=20, choices=BlockerStatus.choices, default=BlockerStatus.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.task.title} - {self.type}"


class CompletionEvidence(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.OneToOneField(Task, on_delete=models.CASCADE, related_name='completion_evidence')
    estimated_effort = models.IntegerField(help_text='Hours')
    actual_effort = models.IntegerField(help_text='Hours')
    factors = models.JSONField(default=list)  # list of context factors
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Evidence for {self.task.title}"


class ResolutionPlan(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="resolution_plans")
    task = models.ForeignKey(Task, on_delete=models.PROTECT, related_name="resolution_plans")
    creator = models.ForeignKey(Member, on_delete=models.PROTECT, related_name="resolution_plans")
    data = models.JSONField(default=dict)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering: ClassVar = ["-updated_at"]


class ProjectCanvas(models.Model):
    project = models.OneToOneField(Project, on_delete=models.CASCADE, primary_key=True, related_name='canvas')
    elements = models.JSONField(default=list)
    revision = models.PositiveIntegerField(default=0)
    updated_by = models.ForeignKey(Member, null=True, on_delete=models.SET_NULL, related_name='canvas_edits')
    updated_at = models.DateTimeField(auto_now=True)
