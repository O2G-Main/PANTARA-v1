import json
import urllib.error
from unittest.mock import patch

from django.test import SimpleTestCase, override_settings

from work.jev_dna import JevDnaError, analyze_task_dna, manual_task_dna


class JevTaskDnaTests(SimpleTestCase):
    @override_settings(TYPESAFE_API_KEY='test-key', TYPESAFE_MODEL='jev-latest')
    @patch('work.jev_dna.urllib.request.urlopen')
    def test_returns_catalog_bound_proposals_and_sends_no_member_data(self, urlopen):
        urlopen.return_value.__enter__.return_value.read.return_value = json.dumps({
            'model': 'jev-1.14.0',
            'answers': {
                'complexity': {'type': 'choice', 'choice': 'medium', 'confidence': .9,
                               'probabilities': {'low': .05, 'medium': .9, 'high': .05}},
                'effort_size': {'type': 'choice', 'choice': 'M', 'confidence': .8,
                                'probabilities': {'S': .1, 'M': .8, 'L': .08, 'XL': .02}},
                'skill_0': {'type': 'noul', 'noul': .93},
                'level_0': {'type': 'choice', 'choice': 'intermediate', 'confidence': .85,
                            'probabilities': {'beginner': .1, 'intermediate': .85, 'advanced': .05}},
            },
        }).encode()
        result = analyze_task_dna('Bangun API', 'Buat endpoint backend.', [{'id': 'skill-id', 'name': 'Backend API'}])
        request = urlopen.call_args.args[0]
        payload = json.loads(request.data)
        self.assertEqual(request.full_url, 'https://api.typesafe.ai/v1/systemone')
        self.assertEqual(request.get_header('Authorization'), 'Bearer test-key')
        self.assertNotIn('members', payload['state'])
        self.assertEqual(result['requirements'][0]['competencyId'], 'skill-id')
        self.assertEqual(result['requirements'][0]['level']['value'], 'intermediate')
        self.assertTrue(result['reviewRequired'])

    @override_settings(TYPESAFE_API_KEY='', TYPESAFE_MODEL='jev-latest')
    def test_requires_server_key(self):
        with self.assertRaises(JevDnaError):
            analyze_task_dna('Task', '', [{'id': 'skill-id', 'name': 'Backend API'}])

    @override_settings(TYPESAFE_API_KEY='test-key', TYPESAFE_MODEL='jev-latest')
    @patch('work.jev_dna.urllib.request.urlopen')
    def test_rejects_invalid_probability(self, urlopen):
        urlopen.return_value.__enter__.return_value.read.return_value = json.dumps({
            'answers': {
                'complexity': {'type': 'choice', 'choice': 'medium', 'confidence': .9,
                               'probabilities': {'low': .05, 'medium': .9, 'high': .05}},
                'effort_size': {'type': 'choice', 'choice': 'M', 'confidence': .8,
                                'probabilities': {'S': .1, 'M': .8, 'L': .08, 'XL': .02}},
                'skill_0': {'type': 'noul', 'noul': .9},
                'level_0': {'type': 'choice', 'choice': 'intermediate', 'confidence': .85,
                            'probabilities': {'beginner': .1, 'intermediate': .85, 'advanced': .05}},
                'dependency_0': {'type': 'noul', 'noul': 1.1},
            },
        }).encode()
        with self.assertRaises(JevDnaError):
            analyze_task_dna('Task', '', [{'id': 'skill-id', 'name': 'Backend API'}],
                             [{'id': 'task-id', 'title': 'Prerequisite'}])

    @override_settings(TYPESAFE_API_KEY='test-key', TYPESAFE_MODEL='jev-latest',
                       JEV_RELEVANCE_THRESHOLD=0.8, JEV_RELEVANCE_REVIEW_THRESHOLD=0.6,
                       JEV_DEPENDENCY_THRESHOLD=0.8, JEV_DEPENDENCY_REVIEW_THRESHOLD=0.5)
    @patch('work.jev_dna.urllib.request.urlopen')
    def test_dependencies_and_review_thresholds(self, urlopen):
        urlopen.return_value.__enter__.return_value.read.return_value = json.dumps({
            'answers': {
                'complexity': {'type': 'choice', 'choice': 'high', 'confidence': .9,
                               'probabilities': {'low': .1, 'medium': .3, 'high': .6}},
                'effort_size': {'type': 'choice', 'choice': 'L', 'confidence': .8,
                                'probabilities': {'S': .1, 'M': .2, 'L': .65, 'XL': .05}},
                'skill_0': {'type': 'noul', 'noul': .9},
                'level_0': {'type': 'choice', 'choice': 'intermediate', 'confidence': .8,
                            'probabilities': {'beginner': .2, 'intermediate': .65, 'advanced': .15}},
                'dependency_0': {'type': 'noul', 'noul': .85},
                'dependency_1': {'type': 'noul', 'noul': .55},
            },
        }).encode()
        result = analyze_task_dna('Task', 'Description', [{'id': 'api', 'name': 'API'}], [
            {'id': 'first', 'title': 'First'}, {'id': 'second', 'title': 'Second'},
        ])
        self.assertEqual(result['dependencies'], [
            {'taskId': 'first', 'probability': .85, 'status': 'required'},
            {'taskId': 'second', 'probability': .55, 'status': 'review'},
        ])
        self.assertTrue(result['complexity']['reviewRequired'])
        self.assertTrue(result['effortSize']['reviewRequired'])
        self.assertTrue(result['requirements'][0]['reviewRequired'])
        payload = json.loads(urlopen.call_args.args[0].data)
        self.assertEqual(payload['questions']['dependency_1']['instructions']['candidate']['id'], 'second')

    def test_manual_fallback_is_empty(self):
        self.assertEqual(manual_task_dna()['status'], 'manual_required')
        self.assertIsNone(manual_task_dna()['effortSize'])

    @override_settings(TYPESAFE_API_KEY='test-key')
    def test_open_tasks_validation(self):
        with self.assertRaises(ValueError):
            analyze_task_dna('Title', '', [{'id': 's', 'name': 'S'}], open_tasks=[{'id': '', 'title': 'Bad'}])
        with self.assertRaises(ValueError):
            analyze_task_dna('Title', '', [{'id': 's', 'name': 'S'}], open_tasks=[{'id': '1', 'title': 'T'} for _ in range(11)])

    @override_settings(TYPESAFE_API_KEY='test-key')
    @patch('work.jev_dna.urllib.request.urlopen', side_effect=urllib.error.URLError('network down'))
    def test_fallback_on_network_error(self, urlopen):
        result = analyze_task_dna('Title', '', [{'id': 's', 'name': 'S'}], fallback=True)
        self.assertEqual(result['status'], 'manual_required')
        with self.assertRaises(JevDnaError):
            analyze_task_dna('Title', '', [{'id': 's', 'name': 'S'}], fallback=False)
