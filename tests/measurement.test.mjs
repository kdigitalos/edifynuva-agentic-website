import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../js/de-measurement.js', import.meta.url), 'utf8');

function runtime({ page = '/programs', referrer = '' } = {}) {
  const sent = [];
  const listeners = {};
  const location = new URL(page, 'https://dev.edifynuva.com');
  const document = {
    referrer,
    addEventListener(name, handler) { listeners[name] = handler; },
    querySelector() { return null; }
  };
  const window = {
    __deMeasurementEvents: [],
    gtag(...args) { sent.push(args); }
  };
  const context = {
    URL,
    document,
    location,
    matchMedia() { return { matches: false }; },
    window
  };
  vm.runInNewContext(source, context);
  return { window, sent, listeners };
}

test('sends bounded cookieless event parameters without identifiers', () => {
  const { window, sent } = runtime();
  window.deTrack('program_directory_filter', {
    filter_category: 'AI & Data',
    result_count: 6,
    overly_long: 'x'.repeat(140)
  });
  assert.equal(sent.length, 1);
  assert.equal(sent[0][0], 'event');
  assert.equal(sent[0][1], 'program_directory_filter');
  assert.equal(sent[0][2].page_path, '/programs');
  assert.equal(sent[0][2].overly_long.length, 100);
});

test('redacts contact-like search entries and keeps useful bounded terms', () => {
  const { window } = runtime();
  assert.equal(window.deMeasurement.safeSearchTerm('ServiceNow GRC'), 'servicenow grc');
  assert.equal(window.deMeasurement.safeSearchTerm('person@example.com'), '[redacted]');
  assert.equal(window.deMeasurement.safeSearchTerm('+91 9876543210'), '[redacted]');
  assert.equal(window.deMeasurement.safeSearchTerm('https://example.com/course'), '[redacted]');
});

test('routes production interactions to the new property and keeps development separate', () => {
  for (const host of ['edifynuva.com', 'www.edifynuva.com', 'dev.edifynuva.com']) {
    const { window, sent } = runtime({ page: `https://${host}/programs` });
    window.deTrack('program_directory_filter', { result_count: 4 });
    assert.equal(sent.length, 1);
    assert.equal(sent[0][2].send_to, host === 'dev.edifynuva.com' ? 'G-VGHPXLV5W5' : 'G-N35E9HQ187');
  }
});

test('attributes resource and program-directory journeys without browser storage', () => {
  const resourceJourney = runtime({
    page: '/programs/ai-agentic-engineer-course',
    referrer: 'https://dev.edifynuva.com/blog'
  }).window.deMeasurement.advisorAttribution();
  assert.equal(resourceJourney.program_id, '/programs/ai-agentic-engineer-course');
  assert.equal(resourceJourney.assisted_resource, '/blog');

  const directoryJourney = runtime({
    page: '/programs/power-bi-course',
    referrer: 'https://dev.edifynuva.com/programs'
  }).window.deMeasurement.advisorAttribution();
  assert.equal(directoryJourney.program_entry, 'program_directory');
});

test('attributes Placement and Alumni influence on an advisor request', () => {
  const placement = runtime({ page: '/placement' }).window.deMeasurement.advisorAttribution();
  const alumni = runtime({ page: '/programs/ai-product-manager-owner-course', referrer: 'https://dev.edifynuva.com/alumni' }).window.deMeasurement.advisorAttribution();
  assert.equal(placement.career_influence, 'placement');
  assert.equal(alumni.career_influence, 'alumni');
});
