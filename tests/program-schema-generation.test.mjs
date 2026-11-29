import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { programDirectorySchema } from '../scripts/lib/program-directory-schema.mjs';

const root = process.cwd();
const catalog = JSON.parse(fs.readFileSync('data/program-catalog.json', 'utf8'));
const html = fs.readFileSync('programs.html', 'utf8');

test('SEO regeneration retains all approved program URLs, visible order and current count', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'edify-schema-'));
  try {
    fs.mkdirSync(path.join(temp, 'data'));
    fs.writeFileSync(path.join(temp, 'data/program-catalog.json'), JSON.stringify(catalog));
    fs.writeFileSync(path.join(temp, 'programs.html'), html.replaceAll('Compare all 56', 'Compare all 39'));
    fs.writeFileSync(path.join(temp, 'sitemap.xml'), '<urlset></urlset>');
    execFileSync(process.execPath, [path.join(root, 'scripts/enhance-seo.mjs')], { cwd: temp });
    const output = fs.readFileSync(path.join(temp, 'programs.html'), 'utf8');
    const graph = [...output.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .flatMap(match => JSON.parse(match[1])['@graph'] || []);
    const list = graph.find(node => node['@type'] === 'ItemList');
    const expected = programDirectorySchema(catalog, html);
    assert.equal(list.numberOfItems, 56);
    assert.deepEqual(list.itemListElement, expected.itemListElement);
    assert.equal(list.description, expected.description);
    assert.equal(graph.find(node => node['@type'] === 'WebPage').description, expected.description);
    assert.doesNotMatch(output, /Compare all 39/);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('schema generation rejects missing, duplicate or unapproved directory entries', () => {
  const card = html.match(/<article class="r-card">[\s\S]*?<\/article>/)[0];
  assert.throws(() => programDirectorySchema(catalog, html.replace(card, '')), /each approved program exactly once/);
  assert.throws(() => programDirectorySchema(catalog, html + card), /each approved program exactly once/);
  assert.throws(() => programDirectorySchema(catalog, html.replace(/(class="r-card-link" href=")[^"]+/, '$1programs/unapproved.html')), /unapproved route/);
});
