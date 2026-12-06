from django.db import connection
from django.db.migrations.executor import MigrationExecutor
from django.test import TransactionTestCase
from work.models import Project, Task


class DivisionMigrationTests(TransactionTestCase):
    def test_legacy_ids_tasks_and_names_survive_without_multiple_division_grants(self):
        executor = MigrationExecutor(connection)
        executor.migrate([('core', '0006_team_manager')])
        try:
            old = executor.loader.project_state([('core', '0006_team_manager')]).apps
            workspace = old.get_model('core', 'Workspace').objects.create(name='Existing organization')
            teams = old.get_model('core', 'Team')
            first = teams.objects.create(workspace_id=workspace.pk, name='A')
            second = teams.objects.create(workspace_id=workspace.pk, name='B')
            person = old.get_model('core', 'Member').objects.create(team_id=first.pk, name='Manager', email='m@migration.test', role='TEAM_LEAD')
            teams.objects.filter(pk__in=[first.pk, second.pk]).update(manager_id=person.pk)
            project = Project.objects.create(workspace_id=workspace.pk, team_id=first.pk, name='Existing project')
            task = Task.objects.create(project=project, title='Existing task', estimated_effort=3)
            current = MigrationExecutor(connection)
            current.migrate(current.loader.graph.leaf_nodes())
            from core.models import Division, Team, Member
            self.assertEqual(Division.objects.filter(manager_id=person.pk).count(), 1)
            self.assertEqual(set(Team.objects.filter(workspace_id=workspace.pk).values_list('id', flat=True)), {first.pk, second.pk})
            self.assertEqual(set(Division.objects.filter(workspace_id=workspace.pk).values_list('name', flat=True)), {'A', 'B'})
            self.assertEqual(Member.objects.get(pk=person.pk).team_id, first.pk)
            self.assertEqual(Task.objects.get(pk=task.pk).project_id, project.pk)
        finally:
            current = MigrationExecutor(connection)
            current.migrate(current.loader.graph.leaf_nodes())
