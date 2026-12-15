import test from 'node:test';
import assert from 'node:assert/strict';
import { Project, ProjectCatalog } from '../project-model.mjs';

const make = (id, en, ko, tag = 'Python') => new Project({
  id, title: { en, ko }, description: { en: 'Planned work', ko: '계획한 작업' },
  tags: [{ en: tag, ko: tag === 'Python' ? 'Python' : '환경 데이터' }]
});

test('bilingual search and tag filter, then reset restores original order', () => {
  const catalog = new ProjectCatalog([
    make('water', 'Water Analysis', '수질 분석'),
    make('tool', 'Monitoring Tool', '모니터링 도구', 'Environmental Data')
  ]);
  catalog.setQuery('수질');
  assert.deepEqual(catalog.results().map(item => item.id), ['water']);
  catalog.setQuery('');
  catalog.setTag('Environmental Data');
  assert.deepEqual(catalog.results().map(item => item.id), ['tool']);
  assert.equal(catalog.numberOf(catalog.results()[0]), 2);
  catalog.setQuery('missing');
  assert.equal(catalog.results().length, 0);
  catalog.clear();
  assert.deepEqual(catalog.results().map(item => item.id), ['water', 'tool']);
});

test('invalid project and duplicate id leave valid catalog untouched', () => {
  assert.throws(() => make('bad', '', '제목'), /title/);
  const catalog = new ProjectCatalog([make('water', 'Water', '수질')]);
  assert.throws(() => catalog.add(make('water', 'Other', '기타')), /Duplicate/);
  assert.equal(catalog.size, 1);
  catalog.setTag('Python');
  assert.throws(() => catalog.setTag('Unknown'), /Unknown/);
  assert.equal(catalog.tag, 'Python');
});

test('new item joins catalog without changing existing items', () => {
  const first = make('water', 'Water', '수질');
  const catalog = new ProjectCatalog([first]);
  catalog.add(make('tool', 'Tool', '도구', 'Environmental Data'));
  assert.equal(catalog.size, 2);
  assert.equal(first.title('en'), 'Water');
  assert.deepEqual(catalog.tags().map(item => item.en), ['Python', 'Environmental Data']);
});
