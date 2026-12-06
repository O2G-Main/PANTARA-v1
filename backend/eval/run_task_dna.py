"""Jev Task DNA eval. Labels are provisional and not production measurements."""
import argparse
import json
import os
import sys
import time

import django

BACKEND_DIR = os.path.dirname(os.path.dirname(__file__))
sys.path.insert(0, BACKEND_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from work.jev_dna import analyze_task_dna


def evaluate(case, threshold, skills):
    started = time.monotonic()
    result = analyze_task_dna(case['title'], case['description'], skills)
    latency_ms = round((time.monotonic() - started) * 1000)
    by_id = {item['competencyId']: item for item in result['requirements']}
    required = {item['competencyId'] for item in result['requirements'] if item['relevance'] >= threshold}
    expected = case['expected']
    expected_required = set(expected['required'])
    true_positive = required & expected_required
    false_positive = required - expected_required
    false_negative = expected_required - required
    precision = len(true_positive) / len(required) if required else 1.0 if not expected_required else 0.0
    recall = len(true_positive) / len(expected_required) if expected_required else 1.0
    expected_levels = expected['levels']
    levels = {key: by_id[key]['level']['value'] for key in expected_levels if key in by_id}
    return {
        'model': result['model'], 'latency_ms': latency_ms,
        'required_ok': required == expected_required,
        'levels_ok': levels == expected_levels,
        'complexity_ok': result['complexity']['value'] == expected['complexity'],
        'effort_size_ok': result['effortSize']['value'] == expected['effortSize'],
        'predicted': {'required': sorted(required), 'levels': levels,
                      'complexity': result['complexity']['value'], 'effortSize': result['effortSize']['value']},
        'relevance': {key: item['relevance'] for key, item in by_id.items()},
        'confidence': {'complexity': result['complexity']['confidence'], 'effortSize': result['effortSize']['confidence']},
        'false_positive': sorted(false_positive), 'false_negative': sorted(false_negative),
        'precision': precision, 'recall': recall,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--threshold', type=float, default=0.7)
    args = parser.parse_args()
    if not 0 <= args.threshold <= 1:
        parser.error('--threshold must be between 0 and 1')

    with open(os.path.join(os.path.dirname(__file__), 'task_dna_cases.json'), encoding='utf-8') as handle:
        cases = json.load(handle)

    all_runs = []
    for case in cases:
        normal = evaluate(case, args.threshold, case['skills'])
        reordered = evaluate(case, args.threshold, list(reversed(case['skills'])))
        record = {
            'id': case['id'], 'source': case.get('source', 'simulated labels'),
            'threshold': args.threshold, 'normal': normal, 'reordered_catalog': reordered,
            'consistent_after_reorder': normal['predicted'] == reordered['predicted'],
            'note': 'Data simulasi dan label acuan sementara, bukan evaluasi produksi.',
        }
        all_runs.append(record)
        print(json.dumps(record, ensure_ascii=False))

    summary = {
        'cases': len(all_runs),
        'runs': len(all_runs) * 2,
        'threshold': args.threshold,
        'required_exact_match': sum(item['normal']['required_ok'] for item in all_runs),
        'levels_exact_match': sum(item['normal']['levels_ok'] for item in all_runs),
        'complexity_exact_match': sum(item['normal']['complexity_ok'] for item in all_runs),
        'effort_exact_match': sum(item['normal']['effort_size_ok'] for item in all_runs),
        'catalog_reorder_consistent': sum(item['consistent_after_reorder'] for item in all_runs),
        'mean_precision': round(sum(item['normal']['precision'] for item in all_runs) / len(all_runs), 3),
        'mean_recall': round(sum(item['normal']['recall'] for item in all_runs) / len(all_runs), 3),
        'note': 'Ringkasan provisional dari data simulasi, bukan akurasi produksi.',
    }
    print(json.dumps({'summary': summary}, ensure_ascii=False))


if __name__ == '__main__':
    main()
