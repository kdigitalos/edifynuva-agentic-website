import assert from 'node:assert/strict';
import test from 'node:test';
import {
  corpusStats,
  fetchDocument,
  getProgram,
  getSiteFacts,
  listPrograms,
  searchCorpus
} from '../mcp/corpus.js';

test('builds a substantial public corpus without noindex pages', () => {
  assert.ok(corpusStats.documentCount >= 70);
  assert.equal(fetchDocument('/payment'), null);
  assert.equal(fetchDocument('/signin'), null);
});

test('search returns citation-ready public URLs', () => {
  const results = searchCorpus('ServiceNow platform admin', 5);
  assert.ok(results.length > 0);
  assert.equal(results[0].id, '/programs/servicenow-admin-course');
  assert.match(results[0].url, /^https:\/\/www\.edifynuva\.com\//);
});

test('fetch accepts both IDs and full production URLs', () => {
  const byId = fetchDocument('/programs/servicenow-admin-course');
  const byUrl = fetchDocument('https://www.edifynuva.com/programs/servicenow-admin-course');
  assert.ok(byId?.text.length > 500);
  assert.equal(byId?.id, byUrl?.id);
});

test('program tools use only the active approved catalog and exclude pricing', () => {
  const programs = listPrograms({ limit: 100 });
  const serviceNow = listPrograms({ category: 'ServiceNow' });
  const program = getProgram('servicenow-ai-platform-admin-itsm');
  assert.equal(programs.length, 56);
  assert.equal(serviceNow.length, 11);
  assert.equal(program?.name, 'ServiceNow AI Platform Admin (ITSM)');
  assert.equal(JSON.stringify(programs).toLowerCase().includes('price'), false);
});

test('site facts derive current counts from the catalog', () => {
  const facts = getSiteFacts();
  assert.equal(facts.activeProgramCount, 56);
  assert.equal(facts.categories.reduce((sum, category) => sum + category.activeProgramCount, 0), 56);
  assert.equal(facts.establishedYear, 2016);
});
