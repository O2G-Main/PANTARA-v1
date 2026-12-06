import json
from pathlib import Path
from unittest.mock import patch

from django.test import SimpleTestCase, override_settings

from work.jev_dna import JevDnaError
from work.jev_hr import read_hr_need

CASES = json.loads((Path(__file__).resolve().parents[2] / 'docs/fixtures/hr-development-cases.json').read_text('utf-8'))
CATALOG = [{'id': c['competency']['id'], 'name': c['competency']['name']} for c in CASES]


def jev(*scores):
    return {'answers': {f'competency_{i}': {'type': 'noul', 'noul': s} for i, s in enumerate(scores)}}


@override_settings(TYPESAFE_API_KEY='test-key')
class ReadHrNeedTests(SimpleTestCase):
    def read(self, result=None, error=None, catalog=CATALOG):
        with patch('work.jev_hr.post', return_value=result, side_effect=error) as post:
            out = read_hr_need('finance-17', 2, CASES[0]['need'], catalog)
        return out, post

    def test_matched_returns_one_catalog_id_and_sends_only_need_and_names(self):
        out, post = self.read(jev(.95, .1))
        self.assertEqual((out['result'], out['competencyId']), ('matched', 'finance-recon'))
        self.assertEqual(out['revision'], 2)
        state, questions = post.call_args.args
        self.assertEqual(state, {'need': CASES[0]['need']})
        self.assertEqual(len(questions), 2)

    def test_two_plausible_competencies_ask_one_question(self):
        out, _ = self.read(jev(.9, .7))
        self.assertEqual(out['result'], 'clarify')
        self.assertIsNone(out['competencyId'])
        self.assertIn('Rekonsiliasi bank', out['question'])
        self.assertIn('Pengujian E2E', out['question'])

    def test_middling_single_match_asks_confirmation(self):
        out, _ = self.read(jev(.7, .1))
        self.assertEqual(out['result'], 'clarify')

    def test_nothing_relevant_is_unavailable(self):
        self.assertEqual(self.read(jev(.2, .1))[0]['result'], 'unavailable')

    def test_failure_and_bad_answers_fall_back_to_manual(self):
        self.assertEqual(self.read(error=JevDnaError('down'))[0]['result'], 'unavailable')
        self.assertEqual(self.read({'answers': {}})[0]['result'], 'unavailable')
        self.assertEqual(self.read(jev(1.5, .1))[0]['result'], 'unavailable')

    @override_settings(TYPESAFE_API_KEY='')
    def test_missing_key_is_unavailable_without_calling_jev(self):
        out, post = self.read(jev(.9, .1))
        self.assertEqual(out['result'], 'unavailable')
        post.assert_not_called()

    def test_rejects_invalid_input(self):
        for args in [('', 1, 'x', CATALOG), ('r', True, 'x', CATALOG), ('r', 1, ' ', CATALOG),
                     ('r', 1, 'x' * 2001, CATALOG), ('r', 1, 'x', []), ('r', 1, 'x', CATALOG + CATALOG)]:
            with self.assertRaises(ValueError):
                read_hr_need(*args)
