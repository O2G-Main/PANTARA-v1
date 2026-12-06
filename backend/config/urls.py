from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)
from rest_framework.routers import DefaultRouter

from adaptive.views import (
    AdaptiveAnalysisViewSet,
    EmployeeSkillViewSet,
    SkillEvidenceViewSet,
    SkillViewSet,
    TaskSkillRequirementViewSet,
)
from core.views import (
    CapacitySignalViewSet,
    MemberViewSet,
    TeamViewSet,
    WorkProfileViewSet,
    WorkspaceViewSet,
)
from work.views import (
    AssignmentViewSet,
    BlockerViewSet,
    CompletionEvidenceViewSet,
    ProjectViewSet,
    TaskViewSet,
)


def health(request):
    return JsonResponse({"status": "ok", "service": "pantara-backend"})


router = DefaultRouter()
router.register(r'workspaces', WorkspaceViewSet)
router.register(r'teams', TeamViewSet)
router.register(r'members', MemberViewSet)
router.register(r'work-profiles', WorkProfileViewSet)
router.register(r'capacity-signals', CapacitySignalViewSet)
router.register(r'projects', ProjectViewSet)
router.register(r'tasks', TaskViewSet)
router.register(r'assignments', AssignmentViewSet)
router.register(r'blockers', BlockerViewSet)
router.register(r'completion-evidences', CompletionEvidenceViewSet)
router.register(r'adaptive-analyses', AdaptiveAnalysisViewSet)
router.register(r'skills', SkillViewSet)
router.register(r'employee-skills', EmployeeSkillViewSet)
router.register(r'task-skill-requirements', TaskSkillRequirementViewSet)
router.register(r'skill-evidence', SkillEvidenceViewSet)

task_analyze_dna = TaskViewSet.as_view({'post': 'analyze_dna'})
task_confirm_dna = TaskViewSet.as_view({'put': 'confirm_dna'})

urlpatterns = [
    path("api/v1/", include("work.resolution_api")),
    path('api/v1/tasks/<uuid:pk>/analyze-dna', task_analyze_dna, name='task-analyze-dna'),
    path('api/v1/tasks/<uuid:pk>/confirm-dna', task_confirm_dna, name='task-confirm-dna'),
    path("api/v1/", include("work.resolution_tasks")),
    path("api/v1/", include("work.canvas_api")),
    path('api/health/', health, name='health'),
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),

    # OpenAPI 3.0 Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]
