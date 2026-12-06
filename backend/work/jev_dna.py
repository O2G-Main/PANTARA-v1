"""Isolated Task DNA experiment. Results are proposals, never assignments or confirmed requirements."""
import json
import math
import urllib.error
import urllib.request

from django.conf import settings

JEV_URL = 'https://api.typesafe.ai/v1/systemone'


class JevDnaError(Exception):
    pass


def probability(value):
    if type(value) not in (int, float) or not math.isfinite(value) or not 0 <= value <= 1:
        raise JevDnaError('Invalid Jev probability.')
    return value


def analyze_task_dna(title, description, skills, open_tasks=None, *, fallback=False):
    """Return bounded judgments for Manager review; do not infer hours or evidence quotes."""
    if not settings.TYPESAFE_API_KEY:
        if fallback:
            return manual_task_dna()
        raise JevDnaError('TYPESAFE_API_KEY belum diisi di backend/.env.')
    if not isinstance(title, str) or not title.strip() or len(title) > 255:
        raise ValueError('Invalid task title.')
    if not isinstance(description, str) or len(description) > 10000:
        raise ValueError('Invalid task description.')
    if not isinstance(skills, list) or not 1 <= len(skills) <= 30:
        raise ValueError('Provide 1-30 catalog skills; do not silently truncate the catalog.')
    if open_tasks is None:
        open_tasks = []
    if not isinstance(open_tasks, list) or len(open_tasks) > 10:
        raise ValueError('Provide 0-10 open project tasks.')
    if any(not isinstance(task, dict) or not isinstance(task.get('id'), str)
           or not task['id'] or not isinstance(task.get('title'), str)
           or not task['title'].strip() for task in open_tasks):
        raise ValueError('Invalid open task.')
    if any(not isinstance(s, dict) or not isinstance(s.get('id'), str) or not s['id']
           or not isinstance(s.get('name'), str) or not s['name'].strip()
           or len(s['name']) > 100 for s in skills):
        raise ValueError('Invalid catalog skill.')
    if len({s['id'] for s in skills}) != len(skills):
        raise ValueError('Duplicate skill ID.')

    questions = {
        'complexity': {'type': 'choice', 'instructions': 'How complex is the described work?',
                       'criteria': {'low': 'Straightforward, well-defined work',
                                    'medium': 'Several steps or some unknowns',
                                    'high': 'Many interdependent steps or significant unknowns'}},
        'effort_size': {'type': 'choice', 'instructions': 'What is the rough effort size of the described work? Do not calculate hours.',
                        'criteria': {'S': 'Small, one focused unit of work', 'M': 'Medium, several steps',
                                     'L': 'Large, sustained work', 'XL': 'Very large, should likely be split'}},
    }
    for index, task in enumerate(open_tasks):
        questions[f'dependency_{index}'] = {
            'type': 'noul',
            'instructions': {'question': 'Does the new task depend on this open task being completed first?',
                             'candidate': {'id': task['id'], 'title': task['title']}},
        }
    for index, skill in enumerate(skills):
        questions[f'skill_{index}'] = {
            'type': 'noul',
            'instructions': {'question': 'Does the described work require this skill?',
                             'skill': skill['name'], 'focus': 'Judge the work, not a potential assignee.'},
        }
        questions[f'level_{index}'] = {
            'type': 'choice', 'instructions': {'question': 'What minimum proficiency is needed if this skill is required?',
                                              'skill': skill['name']},
            'criteria': {'beginner': 'Can follow clear instructions with guidance',
                         'intermediate': 'Can complete ordinary work independently',
                         'advanced': 'Can handle unfamiliar or difficult work independently'},
        }
    body = json.dumps({'model': settings.TYPESAFE_MODEL, 'state': {'title': title, 'description': description},
                       'questions': questions}).encode('utf-8')
    request = urllib.request.Request(JEV_URL, data=body, method='POST', headers={
        'Authorization': f'Bearer {settings.TYPESAFE_API_KEY}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            raw = response.read(65537)
        if len(raw) > 65536:
            raise JevDnaError('Jev response too large.')
        result = json.loads(raw)
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        if fallback:
            return manual_task_dna()
        raise JevDnaError('Analisis Jev tidak tersedia; tinjau kebutuhan secara manual.') from exc
    if not isinstance(result, dict) or not isinstance(result.get('answers'), dict):
        if fallback:
            return manual_task_dna()
        raise JevDnaError('Invalid Jev response.')
    try:
        return _parse_response(result, skills, open_tasks)
    except JevDnaError:
        if fallback:
            return manual_task_dna()
        raise


def _parse_response(result, skills, open_tasks):
    answers = result['answers']

    def choice(key, options):
        answer = answers.get(key)
        if not isinstance(answer, dict) or answer.get('type') != 'choice' or answer.get('choice') not in options:
            raise JevDnaError('Invalid Jev choice.')
        probabilities = answer.get('probabilities')
        if not isinstance(probabilities, dict) or set(probabilities) != set(options):
            raise JevDnaError('Invalid Jev choice probabilities.')
        return {'value': answer['choice'], 'probability': probability(probabilities[answer['choice']]),
                'confidence': probability(answer.get('confidence'))}

    complexity = choice('complexity', {'low', 'medium', 'high'})
    effort = choice('effort_size', {'S', 'M', 'L', 'XL'})
    for field in (complexity, effort):
        field['reviewRequired'] = field['probability'] < settings.JEV_RELEVANCE_THRESHOLD
    dependencies = []
    for index, task in enumerate(open_tasks):
        answer = answers.get(f'dependency_{index}')
        if not isinstance(answer, dict) or answer.get('type') != 'noul':
            raise JevDnaError('Invalid Jev dependency answer.')
        score = probability(answer.get('noul'))
        if score >= settings.JEV_DEPENDENCY_REVIEW_THRESHOLD:
            dependencies.append({'taskId': task['id'], 'probability': score,
                                 'status': 'required' if score >= settings.JEV_DEPENDENCY_THRESHOLD else 'review'})
    requirements = []
    for index, skill in enumerate(skills):
        answer = answers.get(f'skill_{index}')
        if not isinstance(answer, dict) or answer.get('type') != 'noul':
            raise JevDnaError('Invalid Jev skill answer.')
        relevance = probability(answer.get('noul'))
        level = choice(f'level_{index}', {'beginner', 'intermediate', 'advanced'})
        if relevance >= settings.JEV_RELEVANCE_REVIEW_THRESHOLD:
            requirements.append({'competencyId': skill['id'], 'name': skill['name'],
                                 'relevance': relevance, 'level': level,
                                 'reviewRequired': relevance < settings.JEV_RELEVANCE_THRESHOLD
                                 or level['probability'] < settings.JEV_RELEVANCE_THRESHOLD})
    return {'model': result.get('model') if isinstance(result.get('model'), str) else settings.TYPESAFE_MODEL,
            'requirements': requirements, 'complexity': complexity, 'effortSize': effort,
            'dependencies': dependencies, 'reviewRequired': True, 'status': 'proposal'}


def manual_task_dna():
    """Explicit empty manual-entry fallback; never invent Task DNA values."""
    return {'model': None, 'requirements': [], 'complexity': None, 'effortSize': None,
            'dependencies': [], 'reviewRequired': True, 'status': 'manual_required'}
