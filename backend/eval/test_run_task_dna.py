import importlib.util
import os
from unittest import TestCase
from unittest.mock import patch

SCRIPT = os.path.join(os.path.dirname(__file__), 'run_task_dna.py')
SPEC = importlib.util.spec_from_file_location('run_task_dna', SCRIPT)
RUNNER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(RUNNER)


class TaskDnaEvalTests(TestCase):
    def test_reports_false_positive_and_false_negative(self):
        case = {'title': 'Contoh', 'description': '',
                        'expected': {'required': ['a', 'b'], 'levels': {'a': 'advanced'},
                                     'complexity': 'low', 'effortSize': 'S'}}
        result = {
            'model': 'test',
            'requirements': [
                {'competencyId': 'a', 'relevance': 0.9, 'level': {'value': 'advanced'}},
                {'competencyId': 'b', 'relevance': 0.2, 'level': {'value': 'beginner'}},
                {'competencyId': 'c', 'relevance': 0.8, 'level': {'value': 'beginner'}},
            ],
            'complexity': {'value': 'low', 'confidence': 0.8},
            'effortSize': {'value': 'S', 'confidence': 0.8},
        }
        with patch.object(RUNNER, 'analyze_task_dna', return_value=result):
            evaluated = RUNNER.evaluate(case, 0.7, [])

        self.assertEqual(evaluated['false_positive'], ['c'])
        self.assertEqual(evaluated['false_negative'], ['b'])
        self.assertEqual(evaluated['precision'], 0.5)
        self.assertEqual(evaluated['recall'], 0.5)
        self.assertFalse(evaluated['required_ok'])
