import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

// Minimum complete curriculum sizes verified against the intact pre-corruption
// revision 1c515eaa. These guard against losing whole modules during page edits.
const curricula = {
  development: { selector: '.module', minimum: 69 },
  itsm: { selector: '.module', minimum: 79 },
  hrsd: { selector: '.module', minimum: 79 },
  csm: { selector: '.module', minimum: 79 },
  grc: { selector: '.module', minimum: 79 },
  spm: { selector: '.module', minimum: 79 },
  'platform-owner': { selector: '#curriculum details', minimum: 17 },
  'solution-architect': { selector: '#curriculum details', minimum: 17 }
};

for (const [slug, curriculum] of Object.entries(curricula)) {
  test(`ServiceNow ${slug} is a complete standards-mode document`, () => {
    const source = fs.readFileSync(new URL(`../programs/servicenow-${slug}-course.html`, import.meta.url), 'utf8');
    assert.match(source, /^<!doctype html>/i);
    assert.doesNotMatch(source, /Warning:\s*truncated output|Total output lines:|\d+ tokens truncated/i);
    const dom = new JSDOM(source);
    const document = dom.window.document;
    assert.equal(document.compatMode, 'CSS1Compat');
    assert.ok(document.querySelectorAll(curriculum.selector).length >= curriculum.minimum, `${slug}: missing curriculum modules`);
    assert.equal(document.querySelectorAll('h1').length, 1);
    assert.ok(document.querySelector('#curriculum'));
    assert.ok(document.querySelector('de-resource-footer'));
    dom.window.close();
  });
}

for (const slug of ['itsm', 'hrsd', 'csm', 'grc', 'spm']) {
  test(`ServiceNow ${slug} shares one identity across source metadata and structured data`, () => {
    const source = fs.readFileSync(new URL(`../programs/servicenow-${slug}-course.html`, import.meta.url), 'utf8');
    const dom = new JSDOM(source);
    const document = dom.window.document;
    const canonical = `https://www.edifynuva.com/programs/servicenow-${slug}-course`;
    const description = document.querySelector('meta[name="description"]').content;
    assert.equal(document.querySelector('link[rel="canonical"]').href, canonical);
    for (const field of ['og:title', 'twitter:title']) {
      assert.equal(document.querySelector(`meta[property="${field}"],meta[name="${field}"]`).content, document.title);
    }
    for (const field of ['og:description', 'twitter:description']) {
      assert.equal(document.querySelector(`meta[property="${field}"],meta[name="${field}"]`).content, description);
    }
    assert.equal(document.querySelector('meta[property="og:url"]').content, canonical);
    const nodes = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el => {
      const data = JSON.parse(el.textContent);
      return data['@graph'] || [data];
    });
    for (const type of ['Course', 'WebPage']) {
      const node = nodes.find(item => item['@type'] === type);
      assert.ok(node, `${slug}: missing ${type}`);
      assert.equal(node.url, canonical);
      assert.ok(node['@id'].startsWith(canonical + '#'));
      assert.equal(node.name, document.title);
      assert.equal(node.description, description);
    }
    const crumb = nodes.find(item => item['@type'] === 'BreadcrumbList');
    assert.equal(crumb.itemListElement.at(-1).item, canonical);
    dom.window.close();
  });
}
