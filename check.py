"""Offline consistency checks. Run from the repository root after generation."""
import itertools
import json
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET


def read(path):
    return json.loads(Path(path).read_text(encoding='utf8'))


class Links(HTMLParser):
    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        ref = attrs.get('href') or attrs.get('src')
        if not ref or ref.startswith('#'):
            return
        if ref.startswith('https://'):
            assert attrs.get('target') == '_blank', ref
        else:
            assert Path(ref).is_file(), ref


Links().feed(Path('index.html').read_text(encoding='utf8'))
for key in 'AB':
    plan = read(key+'.json')
    width, height = plan['footprint']
    assert sum(w*h for x,y,w,h in plan['rooms'].values()) == width*height
    boxes = {tuple(int(node.get(k)) for k in ('x','y','width','height'))
             for node in ET.parse(key+'.svg').iter('{http://www.w3.org/2000/svg}rect')}
    for group in [plan['rooms'], {k:v['bounds'] for k,v in plan['assets'].items()}]:
        for name,(x,y,w,h) in group.items():
            assert 0 <= x < x+w <= width and 0 <= y < y+h <= height, name
            assert (x,y,w,h) in boxes, name
        for (a,(x,y,w,h)),(b,(i,j,l,m)) in itertools.combinations(group.items(),2):
            assert x+w<=i or i+l<=x or y+h<=j or j+m<=y, (a,b)
    for item in plan['assets'].values():
        x,y,w,h = item['bounds']
        assert y+h<=270 or y>=410

courses = {c['id']:c for c in read('courses.json')}
assert len(courses) == 25
for code,course in courses.items():
    lesson = read('lessons/'+code+'.json')
    assert lesson['title']==course['title'] and lesson['format_version']==1
    assert len(lesson['title'])<=140 and max(len(lesson[k]) for k in ('body','capture_notes'))<=2200
    assert 0 < len(lesson['questions']) <= 4
    for q in lesson['questions']:
        assert q['correct_choice_id'] in [c['id'] for c in q['choices']]
    assert set(course['requires']) <= courses.keys()
    seen = set()
    pending = course['requires'].copy()
    while pending:
        dep = pending.pop()
        assert dep != code, code
        if dep not in seen:
            seen.add(dep)
            pending.extend(courses[dep]['requires'])

kit = read('equipment.json')
assert len(set(e['id'] for e in kit)) == len(kit)
assert all(e['training'] in courses for e in kit)
for stage, expected in enumerate([(1980,340),(3760,650),(13070,1835),(17820,2775),(22470,3395)],1):
    totals = tuple(sum(e[k]*e['quantity'] for e in kit if e['stage']<=stage)
                   for k in ('unitAUD','annualAUD'))
    assert totals==expected, (stage,totals)
print('Checked files, geometry, learning paths, lessons and stage budgets.')

# A drawing and its browser cutaway must use the same data.
import hashlib
bundle = json.loads(Path('catalogue.js').read_text(encoding='utf8').split('const catalogue = ',1)[1])
assert bundle['layouts'] == {key: read(key+'.json') for key in 'AB'}
assert bundle['equipment'] == kit
assert bundle['stages'] == read('stages.json')
assert len(bundle['stages']) == 10
for i,stage in enumerate(bundle['stages']):
    assert len(stage['checks']) == 3
    assert Path('art/straddie.'+stage['icon']+'@1.png').is_file()
    if i in range(1,6):
        purchase = sum(e['quantity']*e['unitAUD'] for e in kit if e['stage']==i)
        assert purchase+[0,0,1500,64000,3000,2000][i]==stage['cost']
receipts = list(Path('art').glob('*.asset.json'))
assert len(receipts) == 41
for path in receipts:
    receipt=read(path)
    assert receipt['source'] and receipt['credit'] and receipt['licence']
    assert hashlib.sha256((path.parent/receipt['file']).read_bytes()).hexdigest()==receipt['sha256']
print('Checked pilot stages, default prices and all shared art receipts.')
