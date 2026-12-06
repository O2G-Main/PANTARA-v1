import uuid
from unittest.mock import patch
from datetime import date
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from core.models import Workspace, Team, Division, Member, WorkProfile
from work.models import Project, Task, Assignment
from work import resolution as service

class TeamScopeTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.workspace=Workspace.objects.create(name='Company')
        cls.a=Team.objects.create(workspace=cls.workspace,name='Backend')
        cls.b=Team.objects.create(workspace=cls.workspace,name='Frontend')
        cls.people={}
        for key,team,role in [('a',cls.a,'TEAM_LEAD'),('b',cls.b,'TEAM_LEAD'),('hr',cls.a,'HR'),('wa',cls.a,'EMPLOYEE'),('wb',cls.b,'EMPLOYEE')]:
            user=get_user_model().objects.create_user(username=key,email=key+'@scope.test')
            member=Member.objects.create(user=user,team=team,role=role,name=key,email=user.email)
            WorkProfile.objects.create(member=member,available_hours=40,weekly_limit=40)
            cls.people[key]=member
        cls.da=Division.objects.create(workspace=cls.workspace,name='Backend',manager=cls.people['a']);cls.a.division=cls.da;cls.a.save()
        cls.db=Division.objects.create(workspace=cls.workspace,name='Frontend',manager=cls.people['b']);cls.b.division=cls.db;cls.b.save()
        cls.project=Project.objects.create(workspace=cls.workspace,team=cls.a,name='Owned')
        cls.other=Project.objects.create(workspace=cls.workspace,team=cls.b,name='Other')
        cls.task=Task.objects.create(project=cls.project,title='Owned task',description='Work',estimated_effort=3,deadline=date(2026,10,2))
        cls.foreign=Task.objects.create(project=cls.other,title='Other task',description='Work',estimated_effort=3,deadline=date(2026,10,2))

    def setUp(self):
        clock=patch('work.resolution.today',return_value='2026-09-29');clock.start();self.addCleanup(clock.stop)
        self.client=APIClient();self.login('a')

    def login(self,key):
        self.client.force_authenticate(user=self.people[key].user)

    def plan(self,task=None,**extra):
        return {'taskId':str((task or self.task).id),'strategy':'reschedule','reason':'Schedule adjusted for project needs','changes':[{'taskId':str((task or self.task).id),'dueDate':'2026-10-05'}],**extra}

    def test_assignment_rejects_foreign_worker_without_writes(self):
        forged={'task':str(self.task.id),'member':str(self.people['wb'].id),'reason':'Forged task action'}
        self.assertEqual(self.client.post('/api/tasks/'+str(self.task.id)+'/assign/',forged,format='json').status_code,403)
        self.assertEqual(Assignment.objects.count(),0)
        for key,expected in [('wb',403),('wa',201)]:
            response=self.client.post('/api/assignments/',{'task':str(self.task.id),'member':str(self.people[key].id),'decided_by':str(self.people['b'].id),'reason':'Task assignment'},format='json')
            self.assertEqual(response.status_code,expected,response.data)
        self.assertEqual(Assignment.objects.count(),1)
        self.assertEqual(Assignment.objects.get().decided_by_id,self.people['a'].id)

    def test_other_project_and_forged_support_are_denied(self):
        for data in [self.plan(self.foreign),self.plan(strategy='support',changes=[],support={'memberId':str(self.people['wb'].id),'hours':2,'note':'Help from a different team'})]:
            response=self.client.post('/api/v1/resolutions/preview',{'id':str(uuid.uuid4()),'input':data},format='json')
            self.assertEqual(response.status_code,403,response.data)

    def test_hr_owns_responsibility_and_team_move(self):
        body={'division':'Backend','team':'Backend','managerEmail':self.people['b'].email}
        self.assertEqual(self.client.put('/api/v1/hr/division-managers',body,format='json').status_code,403)
        response=self.client.patch('/api/members/'+str(self.people['wa'].id)+'/',{'team':str(self.b.id)},format='json')
        self.assertEqual(response.status_code,403)
        self.login('hr');Division.objects.filter(pk=self.db.pk).update(manager=None);response=self.client.put('/api/v1/hr/division-managers',body,format='json')
        self.assertEqual(response.status_code,200,response.data)
        self.da.refresh_from_db();self.assertEqual(self.da.manager_id,self.people['b'].id)
        self.login('a');self.assertEqual(self.client.get('/api/tasks/'+str(self.task.id)+'/').status_code,404)

    def test_revocation_blocks_existing_ready_plan(self):
        # No task mutation is permitted after HR revokes the creator's scope.
        response=self.client.post('/api/v1/resolutions',{'id':str(uuid.uuid4()),'input':self.plan()},format='json')
        self.assertEqual(response.status_code,200,response.data);pid=response.data['plan']['id']
        response=self.client.post('/api/v1/resolutions/'+pid+'/request',{},format='json')
        self.assertEqual(response.status_code,200,response.data)
        self.login('hr');self.client.put('/api/v1/hr/division-managers',{'division':'Backend','team':'Backend','managerEmail':''},format='json')
        self.login('a');before=self.task.deadline
        response=self.client.post('/api/v1/resolutions/'+pid+'/apply',{'key':'commit'},format='json')
        self.assertEqual(response.status_code,403,response.data);self.task.refresh_from_db();self.assertEqual(self.task.deadline,before)

    def test_bootstrap_is_scoped_and_no_scope_means_no_tasks_or_workers(self):
        response=self.client.get('/api/v1/workspace/bootstrap');self.assertEqual(response.status_code,200,response.data)
        self.assertNotIn(str(self.people['wb'].id),[m['id'] for m in response.data['members']])
        self.assertNotIn(str(self.foreign.id),[t['id'] for t in response.data['tasks']])
        Division.objects.filter(pk=self.da.pk).update(manager=None)
        response=self.client.get('/api/v1/workspace/bootstrap');self.assertEqual(response.data['members'],[]);self.assertEqual(response.data['tasks'],[])

    def test_manager_cannot_rehome_project_to_bypass_scope(self):
        response=self.client.patch('/api/projects/'+str(self.project.id)+'/',{'team':str(self.b.id)},format='json')
        self.assertEqual(response.status_code,403,response.data)
        self.project.refresh_from_db();self.assertEqual(self.project.team_id,self.a.id)

    def test_only_hr_places_registered_pool_member_without_duplicate(self):
        pool=Team.objects.create(workspace=self.workspace,name='Belum ditempatkan',is_pool=True)
        person=Member.objects.create(team=pool,name='Registered',email='pool@scope.test',role='EMPLOYEE')
        before=Member.objects.count()
        body={'ids':[str(person.id)],'division':'Backend','team':'Backend'}
        self.assertEqual(self.client.post('/api/v1/teams/members',body,format='json').status_code,403)
        for key in ['a','b','wa']:
            self.login(key)
            self.assertEqual(self.client.post('/api/v1/hr/members/place',body,format='json').status_code,403)
        person.refresh_from_db();self.assertEqual(person.team_id,pool.id)
        self.login('hr')
        response=self.client.post('/api/v1/hr/members/place',body,format='json')
        self.assertEqual(response.status_code,200,response.data);person.refresh_from_db();self.assertEqual(person.team_id,self.a.id)
        self.assertEqual(Member.objects.count(),before)
        self.assertEqual(response.data['members'][0]['id'],str(person.id))

    def test_placement_cannot_take_other_manager_members_or_modify_unknown_ids(self):
        for ids in [[str(self.people['wb'].id)],[str(uuid.uuid4())]]:
            response=self.client.post('/api/v1/hr/members/place',{'ids':ids,'division':'Backend','team':'Backend'},format='json')
            self.assertEqual(response.status_code,403,response.data)
        self.people['wb'].refresh_from_db();self.assertEqual(self.people['wb'].team_id,self.b.id)
        response=self.client.post('/api/v1/hr/members/place',{'ids':[str(self.people['wa'].id)],'division':'Frontend','team':'Frontend'},format='json')
        self.assertEqual(response.status_code,403,response.data)

    def test_hr_can_transfer_between_managers_and_unknown_ids_do_not_partially_apply(self):
        self.login('hr')
        before=self.people['wa'].team_id
        response=self.client.post('/api/v1/hr/members/place',{'ids':[str(self.people['wa'].id),str(uuid.uuid4())],'division':'Frontend','team':'Frontend'},format='json')
        self.assertEqual(response.status_code,403,response.data)
        self.people['wa'].refresh_from_db();self.assertEqual(self.people['wa'].team_id,before)
        response=self.client.post('/api/v1/hr/members/place',{'ids':[str(self.people['wa'].id)],'division':'Frontend','team':'Frontend'},format='json')
        self.assertEqual(response.status_code,200,response.data)
        self.people['wa'].refresh_from_db();self.assertEqual(self.people['wa'].team_id,self.b.id)

    def test_manager_names_teams_and_moves_existing_people_within_own_division(self):
        response=self.client.post('/api/v1/teams',{'division':'Backend','name':'API'},format='json')
        self.assertEqual(response.status_code,200,response.data)
        target=Team.objects.get(division=self.da,name='API')
        original=self.people['wa'].id
        response=self.client.post('/api/v1/teams/members',{'division':'Backend','team':'API','ids':[str(original)]},format='json')
        self.assertEqual(response.status_code,200,response.data)
        self.people['wa'].refresh_from_db();self.assertEqual(self.people['wa'].team_id,target.id)
        self.assertEqual(self.people['wa'].id,original)
        response=self.client.post('/api/v1/teams',{'division':'Backend','previous':'API','name':'Platform'},format='json')
        self.assertEqual(response.status_code,200,response.data)
        target.refresh_from_db();self.assertEqual(target.name,'Platform')
        self.assertEqual(self.client.post('/api/v1/teams',{'division':'Backend','name':'platform'},format='json').status_code,400)

    def test_manager_cannot_create_or_place_across_divisions_even_using_hr_route(self):
        self.assertEqual(self.client.post('/api/v1/teams',{'division':'Frontend','name':'Forged'},format='json').status_code,403)
        for route in ['/api/v1/teams/members','/api/v1/hr/members/place']:
            response=self.client.post(route,{'division':'Backend','team':'Backend','ids':[str(self.people['wa'].id),str(self.people['wb'].id)]},format='json')
            self.assertEqual(response.status_code,403,response.data)
        self.people['wb'].refresh_from_db();self.assertEqual(self.people['wb'].team_id,self.b.id)
        self.login('wa')
        self.assertEqual(self.client.post('/api/v1/teams',{'division':'Backend','name':'Forbidden'},format='json').status_code,403)

    def test_hr_cannot_give_one_manager_two_divisions(self):
        self.login('hr')
        response=self.client.put('/api/v1/hr/division-managers',{'division':'Frontend','managerEmail':self.people['a'].email},format='json')
        self.assertEqual(response.status_code,400,response.data)
        self.db.refresh_from_db();self.assertEqual(self.db.manager_id,self.people['b'].id)

    def test_manager_sees_unplaced_team_members_only_in_own_division(self):
        pool=Team.objects.create(workspace=self.workspace,division=self.da,name='Unplaced',is_pool=True)
        worker=Member.objects.create(team=pool,name='Existing',email='existing@scope.test',role='EMPLOYEE')
        response=self.client.get('/api/v1/workspace/bootstrap')
        self.assertIn(str(worker.id),[p['id'] for p in response.data['members']])
        self.assertEqual(response.data['divisions'],['Backend'])
        self.assertEqual([s['division'] for s in response.data['managementScopes']],['Backend'])
        self.assertNotIn(str(self.other.id),[p['id'] for p in response.data['projects']])
        response=self.client.post('/api/v1/teams/members',{'division':'Backend','team':'Backend','ids':[str(worker.id)]},format='json')
        self.assertEqual(response.status_code,200,response.data)

    def test_hr_owns_division_names_and_rename_preserves_team_and_manager(self):
        self.assertEqual(self.client.post('/api/v1/hr/divisions',{'name':'New division'},format='json').status_code,403)
        self.login('hr')
        self.assertEqual(self.client.post('/api/v1/hr/divisions',{'name':'New division'},format='json').status_code,200)
        self.assertEqual(self.client.post('/api/v1/hr/divisions',{'name':'new DIVISION'},format='json').status_code,400)
        response=self.client.patch('/api/v1/hr/divisions/Backend',{'name':'Engineering'},format='json')
        self.assertEqual(response.status_code,200,response.data)
        self.a.refresh_from_db();self.da.refresh_from_db()
        self.assertEqual(self.a.division_id,self.da.id)
        self.assertEqual(self.da.manager_id,self.people['a'].id)
        self.assertEqual(self.da.name,'Engineering')
