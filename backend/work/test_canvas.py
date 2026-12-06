import copy
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from core.models import Workspace, Division, Team, Member
from work.models import Project, Task, Assignment, ProjectCanvas


class ProjectCanvasTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.workspace=Workspace.objects.create(name='Company')
        cls.team=Team.objects.create(workspace=cls.workspace,name='Backend')
        cls.people={}
        for key,role in [('manager','TEAM_LEAD'),('other','TEAM_LEAD'),('hr','HR'),('worker','EMPLOYEE'),('guest','EMPLOYEE'),('freelance','FREELANCE')]:
            user=get_user_model().objects.create_user(username='canvas-'+key,email=key+'@canvas.test')
            cls.people[key]=Member.objects.create(team=cls.team,user=user,name=key,email=user.email,role=role)
        cls.division=Division.objects.create(workspace=cls.workspace,name='Teknis',manager=cls.people['manager'])
        cls.team.division=cls.division;cls.team.save()
        cls.project=Project.objects.create(workspace=cls.workspace,team=cls.team,name='Concept')
        cls.other_project=Project.objects.create(workspace=cls.workspace,team=cls.team,name='Other')
        cls.task=Task.objects.create(project=cls.project,title='Real task',estimated_effort=3)
        cls.foreign_task=Task.objects.create(project=cls.other_project,title='Foreign task',estimated_effort=5)
        Assignment.objects.create(task=cls.task,member=cls.people['worker'],decided_by=cls.people['manager'],reason='Assigned')

    def setUp(self):
        self.client=APIClient();self.login('manager')
        self.url='/api/v1/projects/'+str(self.project.id)+'/canvas'
        self.element={'id':'shape','kind':'rectangle','x':100,'y':80,'width':180,'height':100,'rotation':0,'color':'#244b48','fill':'transparent','lineWidth':3}

    def login(self,key):
        self.client.force_authenticate(user=self.people[key].user)

    def put(self,elements,revision=0):
        return self.client.put(self.url,{'schemaVersion':1,'revision':revision,'elements':elements},format='json')

    def test_saves_project_scoped_documents_without_mutating_tasks(self):
        before=list(Task.objects.values('id','status','progress','estimated_effort'))
        card={**self.element,'id':'card','kind':'task','taskId':str(self.task.id)}
        response=self.put([self.element,card]);self.assertEqual(response.status_code,200,response.data)
        self.assertEqual(response.data['document']['revision'],1)
        self.assertEqual(self.client.get(self.url).data['document']['elements'][1]['taskId'],str(self.task.id))
        self.assertEqual(list(Task.objects.values('id','status','progress','estimated_effort')),before)
        self.assertFalse(ProjectCanvas.objects.filter(project=self.other_project).exists())

    def test_conflicting_revision_does_not_overwrite_the_first_editor(self):
        self.assertEqual(self.put([self.element]).status_code,200)
        response=self.put([{**self.element,'x':999}],0)
        self.assertEqual(response.status_code,409)
        self.assertEqual(ProjectCanvas.objects.get(project=self.project).elements[0]['x'],100)

    def test_editable_tables_roundtrip_and_invalid_cells_are_rejected(self):
        table={**self.element,'kind':'table','cells':[['Judul','Pemilik'],['Konsep <b>teks biasa</b>','Bima']]}
        response=self.put([table]);self.assertEqual(response.status_code,200,response.data)
        self.assertEqual(self.client.get(self.url).data['document']['elements'][0]['cells'],table['cells'])
        for cells in [[],[[]],[['A'],['B','C']],[[1]],[['x'*501]],[['']]*21,[['']*9],{'x':'value'}]:
            response=self.put([{**table,'cells':cells}],1)
            self.assertEqual(response.status_code,400,response.data)
            self.assertEqual(ProjectCanvas.objects.get(project=self.project).revision,1)
        self.assertEqual(self.put([{**self.element,'cells':[['A']]}],1).status_code,400)

    def test_participants_can_edit_hr_reads_and_other_manager_or_guest_cannot(self):
        self.login('worker');self.assertEqual(self.put([self.element]).status_code,200)
        self.login('hr');response=self.client.get(self.url);self.assertEqual(response.status_code,200);self.assertFalse(response.data['canEdit']);self.assertEqual(self.put([],1).status_code,403)
        for key in ['other','guest','freelance']:
            self.login(key);self.assertEqual(self.client.get(self.url).status_code,403);self.assertEqual(self.put([],1).status_code,403)
        self.login('manager');self.division.manager=None;self.division.save()
        self.assertEqual(self.put([],1).status_code,403)

    def test_foreign_workspace_and_task_references_are_rejected(self):
        other=Workspace.objects.create(name='Foreign')
        team=Team.objects.create(workspace=other,name='Team')
        project=Project.objects.create(workspace=other,team=team,name='Private')
        self.assertEqual(self.client.get('/api/v1/projects/'+str(project.id)+'/canvas').status_code,404)
        self.assertEqual(self.put([{**self.element,'kind':'task','taskId':str(self.foreign_task.id)}]).status_code,400)
        self.assertFalse(ProjectCanvas.objects.exists())

    def test_rejects_invalid_shape_image_and_dangling_connector_atomically(self):
        cases=[[self.element,self.element],[{**self.element,'width':-1}],[{**self.element,'kind':'image','src':'data:image/svg+xml;base64,AAAA'}],[{**self.element,'kind':'image','src':'data:image/png;base64,AAAA'}],[{**self.element,'kind':'arrow','fromId':'absent','points':[{'x':0,'y':0}]}],[{**self.element,'onload':'alert(1)'}]]
        for elements in cases:
            self.assertEqual(self.put(copy.deepcopy(elements)).status_code,400)
            self.assertFalse(ProjectCanvas.objects.exists())

    def test_pending_offer_has_no_access_but_confirmed_helper_does(self):
        self.task.resolution_data={'proposal':True,'supportAssignments':[{'memberId':str(self.people['freelance'].id),'hours':2,'note':'Help','confirmedAt':'2026-09-29'}]};self.task.save()
        self.login('freelance');self.assertEqual(self.client.get(self.url).status_code,403)
        self.task.resolution_data['proposal']=False;self.task.save()
        self.assertEqual(self.put([self.element]).status_code,200)

    def test_shape_variants_fonts_and_multi_stroke_drawings_roundtrip(self):
        elements=[{**self.element,'kind':kind,'id':kind,'points':[{'x':0,'y':0},{'x':100,'y':50}]} for kind in ['rounded','diamond','triangle','pentagon','hexagon','star','parallelogram','cylinder','note','line','double-arrow','elbow-arrow','curve-arrow']]
        elements.append({**self.element,'id':'drawing','kind':'stroke','paths':[[{'x':0,'y':20},{'x':150,'y':20}],[{'x':130,'y':0},{'x':150,'y':20},{'x':130,'y':40}]]})
        elements.append({**self.element,'id':'text','kind':'text','text':'Canvas text','fontFamily':'serif','fontSize':28,'fontWeight':700,'italic':True,'textAlign':'center'})
        response=self.put(elements)
        self.assertEqual(response.status_code,200,response.data)
        self.assertEqual(response.data['document']['elements'],elements)
        self.assertEqual(self.put([{**self.element,'fontFamily':'url(bad)'}],1).status_code,400)
        self.assertEqual(ProjectCanvas.objects.get(project=self.project).revision,1)
