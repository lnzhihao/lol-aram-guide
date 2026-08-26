import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('renders the agreed ARAM guide sections', () => {
  assert.match(html, /<title>嚎哭深渊作战室 \| 极地大乱斗攻略<\/title>/);
  assert.match(html, /嚎哭深渊作战室/);

  for (const id of ['core', 'roles', 'tempo', 'builds', 'checklist']) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
});

test('provides four accessible role filters', () => {
  assert.equal((html.match(/data-filter=/g) ?? []).length, 4);
  assert.equal((html.match(/data-role-card=/g) ?? []).length, 4);
  assert.equal((html.match(/<button\b[^>]*data-filter=[^>]*aria-pressed=/g) ?? []).length, 4);
  assert.match(html, /classList\.toggle\(['"]is-hidden['"]/);
  assert.match(html, /setAttribute\(['"]aria-pressed['"]/);
});

test('contains practical, version-independent strategy content', () => {
  for (const phrase of ['阵容拼图', '兵线就是计时器', '开战前', '交火期', '收尾期', '雪球']) {
    assert.match(html, new RegExp(phrase));
  }
});

test('includes responsive and reduced-motion safeguards', () => {
  assert.match(html, /@media\s*\(max-width:\s*760px\)/);
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /overflow-x:\s*hidden/);
  assert.match(html, /:focus-visible/);
});
