from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from adaptive.models import Skill, TaskSkillRequirement
from core.models import Division, Member, Team, Workspace
from work.models import Project, Task, TaskDna


class TaskDnaApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.workspace = Workspace.objects.create(name='Company')
        cls.team = Team.objects.create(workspace=cls.workspace, name='Delivery')
        user = get_user_model().objects.create_user(username='lead')
        cls.manager = Member.objects.create(user=user, team=cls.team, role='TEAM_LEAD', name='Lead', email='lead@test')
        cls.division = Division.objects.create(workspace=cls.workspace, name="Teknis", manager=cls.manager)
        cls.team.division = cls.division
        cls.team.save(update_fields=['division'])
        cls.project = Project.objects.create(workspace=cls.workspace, team=cls.team, name='P')
        cls.task = Task.objects.create(project=cls.project, title='Build API', description='Implement endpoint', estimated_effort=3)
        cls.dependency = Task.objects.create(project=cls.project, title='Schema', description='Prepare schema', estimated_effort=3)
        cls.skill = Skill.objects.create(canonical_name='Python')

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.manager.user)

    def proposal(self):
        return {'model': 'mock-model', 'requirements': [{'competencyId': str(self.skill.id), 'name': 'Python',
                'relevance': .9, 'level': {'value': 'intermediate', 'probability': .9, 'confidence': .8},
                'reviewRequired': False}], 'complexity': {'value': 'medium', 'probability': .9, 'confidence': .8,
                'reviewRequired': False}, 'effortSize': {'value': 'M', 'probability': .9, 'confidence': .8,
                'reviewRequired': False}, 'dependencies': [], 'reviewRequired': True, 'status': 'proposal'}

    def analyze(self, proposal=None):
        with patch('work.task_dna.analyze_task_dna', return_value=proposal or self.proposal()):
            return self.client.post(f'/api/v1/tasks/{self.task.id}/analyze-dna', {}, format='json')

    def final(self, version, **extra):
        value = {'version': version, 'requirements': [{'competencyId': str(self.skill.id), 'level': 3}],
                 'complexity': 3, 'effortSize': 'L', 'dependencies': [{'taskId': str(self.dependency.id)}]}
        value.update(extra)
        return value

    def test_happy_path_syncs_task_and_keeps_proposal(self):
        analyzed = self.analyze()
        self.assertEqual(analyzed.status_code, 201, analyzed.data)
        response = self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', self.final(1), format='json')
        self.assertEqual(response.status_code, 200, response.data)
        dna = TaskDna.objects.get()
        self.assertTrue(dna.proposal)
        self.assertEqual(dna.final['effortSize'], 'L')
        self.task.refresh_from_db()
        self.assertEqual((self.task.estimated_effort, self.task.complexity), (12, 'HIGH'))
        self.assertEqual(self.task.resolution_data['dna']['requirements'][0]['quote'], None)
        self.assertEqual(TaskSkillRequirement.objects.get().minimum_proficiency, 'ADVANCED')

    def test_analysis_versions_and_rejects_stale_version(self):
        self.analyze()
        self.analyze()
        self.assertEqual(list(TaskDna.objects.values_list('version', flat=True)), [2, 1])
        response = self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', self.final(1), format='json')
        self.assertEqual(response.status_code, 400)

    def test_manager_corrections_and_reconfirm_rejected(self):
        self.analyze()
        body = self.final(1, requirements=[], dependencies=[], complexity=1, effortSize='S')
        self.assertEqual(self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', body, format='json').status_code, 200)
        self.assertEqual(self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', body, format='json').status_code, 400)

    @override_settings(TYPESAFE_API_KEY='')
    def test_manual_fallback_is_empty(self):
        response = self.client.post(f'/api/v1/tasks/{self.task.id}/analyze-dna', {}, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['status'], 'manual_required')
        self.assertEqual(response.data['requirements'], [])
        self.assertIsNone(response.data['effortSize'])

    def test_permission_denied_outside_managed_team(self):
        other = Team.objects.create(workspace=self.workspace, name='Other')
        project = Project.objects.create(workspace=self.workspace, team=other, name='Other')
        task = Task.objects.create(project=project, title='Hidden', estimated_effort=3)
        self.assertEqual(self.client.post(f'/api/v1/tasks/{task.id}/analyze-dna', {}, format='json').status_code, 404)
        self.assertEqual(TaskDna.objects.count(), 0)

    def test_division_grants_cover_sibling_teams_and_revocation_blocks_confirmation(self):
        sibling = Team.objects.create(workspace=self.workspace, division=self.division, name='Sibling')
        project = Project.objects.create(workspace=self.workspace, team=sibling, name='Sibling project')
        task = Task.objects.create(project=project, title='Same division', estimated_effort=3)
        with patch('work.task_dna.analyze_task_dna', return_value=self.proposal()):
            response = self.client.post(f'/api/v1/tasks/{task.id}/analyze-dna', {}, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        self.analyze()
        self.division.manager = None
        self.division.save(update_fields=['manager'])
        response = self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', self.final(1), format='json')
        self.assertEqual(response.status_code, 404, response.data)
        self.assertFalse(TaskDna.objects.filter(status='confirmed').exists())

    def test_invalid_payload_is_400(self):
        self.analyze()
        for body in [None, {'version': True, 'requirements': [], 'complexity': 1, 'effortSize': 'S', 'dependencies': []},
                     self.final(1, requirements=[{'competencyId': 'bad', 'level': True}]),
                     self.final(1, dependencies=[{'taskId': 'bad'}]),
                     self.final(1, requirements=[{'competencyId': str(self.skill.id), 'level': 1}] * 2),
                     self.final(1, dependencies=[{'taskId': str(self.task.id)}]),
                     self.final(1, effortSize=[]), self.final(1, requirements=[[]])]:
            response = self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', body, format='json')
            self.assertEqual(response.status_code, 400, response.data)

    def test_changed_source_requires_reanalysis(self):
        self.analyze()
        self.task.title = 'Changed'
        self.task.save(update_fields=['title'])
        response = self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', self.final(1), format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(TaskSkillRequirement.objects.count(), 0)

    def test_dependency_cycle_is_rejected(self):
        self.dependency.resolution_data = {'dna': {'dependencies': [{'taskId': str(self.task.id)}]}}
        self.dependency.save(update_fields=['resolution_data'])
        self.analyze()
        response = self.client.put(f'/api/v1/tasks/{self.task.id}/confirm-dna', self.final(1), format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(TaskSkillRequirement.objects.count(), 0)
