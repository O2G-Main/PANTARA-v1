"""HR development need reader. Jev maps free text to one catalog competency; it never sets targets or coverage."""
from django.conf import settings

from work.jev_dna import JevDnaError, post, probability

MAX_NEED = 2000


def _unavailable(request_id, revision):
    return {'requestId': request_id, 'revision': revision, 'result': 'unavailable',
            'competencyId': None, 'question': None}


def read_hr_need(request_id, revision, need, competencies):
    """Return matched (one valid catalog ID), clarify (one fixed-template question), or unavailable.

    Input is need text plus catalog ID/name only: no member names, evaluations, or documents.
    Any failure returns unavailable so HR keeps manual entry.
    """
    if not isinstance(request_id, str) or not request_id or not isinstance(revision, int) or isinstance(revision, bool):
        raise ValueError('Invalid request.')
    if not isinstance(need, str) or not need.strip() or len(need) > MAX_NEED:
        raise ValueError('Invalid need text.')
    if not isinstance(competencies, list) or not 1 <= len(competencies) <= 30:
        raise ValueError('Provide 1-30 catalog competencies.')
    if any(not isinstance(c, dict) or not isinstance(c.get('id'), str) or not c['id']
           or not isinstance(c.get('name'), str) or not c['name'].strip() or len(c['name']) > 100
           for c in competencies):
        raise ValueError('Invalid catalog competency.')
    if len({c['id'] for c in competencies}) != len(competencies):
        raise ValueError('Duplicate competency ID.')
    if not settings.TYPESAFE_API_KEY:
        return _unavailable(request_id, revision)

    questions = {f'competency_{i}': {'type': 'noul', 'instructions': {
        'question': 'Does the stated development need target this competency?', 'competency': c['name']}}
        for i, c in enumerate(competencies)}
    try:
        answers = post({'need': need}, questions)['answers']
        scores = []
        for i, c in enumerate(competencies):
            answer = answers.get(f'competency_{i}')
            if not isinstance(answer, dict) or answer.get('type') != 'noul':
                raise JevDnaError('Invalid Jev answer.')
            scores.append((probability(answer.get('noul')), c))
    except JevDnaError:
        return _unavailable(request_id, revision)

    scores.sort(key=lambda s: s[0], reverse=True)
    top, rest = scores[0], scores[1:]
    review = settings.JEV_RELEVANCE_REVIEW_THRESHOLD
    if top[0] < review:
        return _unavailable(request_id, revision)
    rivals = [c for score, c in rest if score >= review]
    if top[0] >= settings.JEV_RELEVANCE_THRESHOLD and not rivals:
        return {'requestId': request_id, 'revision': revision, 'result': 'matched',
                'competencyId': top[1]['id'], 'question': None}
    names = ' atau '.join(c['name'] for c in [top[1], *rivals[:1]])
    question = f'Kebutuhan ini lebih dekat ke {names}?' if rivals else f'Apakah kebutuhan ini tentang {top[1]["name"]}?'
    return {'requestId': request_id, 'revision': revision, 'result': 'clarify',
            'competencyId': None, 'question': question}
