import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const source = readFileSync(new URL('../js/site-governance.js', import.meta.url), 'utf8');

function runtime(hostname, { record, blockStorage = false, path = '/privacy' } = {}) {
  const privacyControl = path === '/privacy'
    ? '<button type="button" id="de-analytics-settings" hidden>Manage analytics preferences</button>' : '';
  const dom = new JSDOM(`<!doctype html><html><head></head><body>${privacyControl}</body></html>`, {
    url: `https://${hostname}${path}`,
    runScripts: 'outside-only'
  });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {} });
  if (record !== undefined) dom.window.localStorage.setItem('edify_nuva_analytics_consent_v1', record);
  if (blockStorage) Object.defineProperty(dom.window, 'localStorage', { get() { throw new Error('Storage blocked'); } });
  dom.window.eval(source);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}

for (const hostname of ['edifynuva.com', 'www.edifynuva.com']) {
  test(`${hostname} sets denied consent before loading its own container, without a duplicate GA4 config`, () => {
    const dom = runtime(hostname);
    const { window } = dom;
    const scripts = [...window.document.scripts].map(script => script.src);
    const googleScripts = scripts.filter(url => url.includes('googletagmanager.com/'));
    assert.deepEqual(googleScripts, ['https://www.googletagmanager.com/gtm.js?id=GTM-PR68MSM3']);
    const queue = window.dataLayer;
    assert.equal(queue[0][0], 'consent');
    assert.equal(queue[0][1], 'default');
    for (const purpose of ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization']) {
      assert.equal(queue[0][2][purpose], 'denied');
    }
    assert.equal(queue.some(message => message[0] === 'config'), false);
    assert.equal(queue.filter(message => message.event === 'gtm.js').length, 1);
    assert.equal(window.deAnalyticsAllowed, false);
    const home = runtime(hostname, { path: '/' });
    assert.equal(home.window.document.querySelector('#de-analytics-settings'), null);
    assert.equal(home.window.document.querySelector('#de-analytics-choice').hidden, false);
    choice(home, 'denied');
    assert.equal(home.window.document.querySelector('#de-analytics-choice').hidden, true);
    home.window.close();
    window.gtag('event', 'program_directory_filter', { result_count: 4 });
    assert.equal(queue.at(-1)[1], 'program_directory_filter');
    dom.window.close();
  });
}

test('development retains its previous property and does not load the production container', () => {
  const dom = runtime('dev.edifynuva.com');
  const { window } = dom;
  assert.equal(window.dataLayer.find(message => message[0] === 'config')[1], 'G-VGHPXLV5W5');
  assert.equal([...window.document.scripts].some(script => script.src.includes('/gtm.js')), false);
  dom.window.close();
});

test('local and test hosts do not load Google measurement scripts', () => {
  for (const hostname of ['localhost', 'test.edifynuva.com']) {
    const dom = runtime(hostname);
    assert.equal([...dom.window.document.scripts].some(script => script.src.includes('googletagmanager.com')), false);
    dom.window.close();
  }
});

function choice(dom, value) {
  dom.window.document.querySelector(`[data-choice="${value}"]`).click();
}
function lastConsent(window) {
  return window.dataLayer.filter(message => message[0] === 'consent').at(-1)[2];
}

test('only a visitor choice grants analytics; withdrawal clears GA cookies but preserves unrelated cookies', () => {
  const dom = runtime('www.edifynuva.com');
  const w = dom.window;
  assert.equal(w.document.querySelector('#de-analytics-choice').hidden, false);
  choice(dom, 'granted');
  assert.equal(lastConsent(w).analytics_storage, 'granted');
  for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(lastConsent(w)[key], 'denied');
  assert.equal(w.deAnalyticsAllowed, true);
  assert.equal(w.document.querySelector('#de-analytics-choice').hidden, true);
  w.document.cookie = '_ga=qa; Domain=.edifynuva.com; Path=/';
  w.document.cookie = '_ga_N35E9HQ187=qa; Path=/';
  w.document.cookie = 'unrelated=keep; Path=/';
  w.document.querySelector('#de-analytics-settings').click();
  assert.equal(w.document.querySelector('#de-analytics-choice').hidden, false);
  choice(dom, 'denied');
  assert.equal(lastConsent(w).analytics_storage, 'denied');
  assert.equal(w.deAnalyticsAllowed, false);
  assert.equal(w.document.cookie, 'unrelated=keep');
  assert.equal(JSON.parse(w.localStorage.getItem('edify_nuva_analytics_consent_v1')).choice, 'denied');
  dom.window.close();
});

test('restores a current choice before starting GTM and expires stale or invalid permission', () => {
  for (const value of ['granted', 'denied']) {
    const record = JSON.stringify({version: 1, choice: value, savedAt: Date.now()});
    const dom = runtime('www.edifynuva.com', {record});
    const queue = dom.window.dataLayer;
    assert.equal(queue[0][2].analytics_storage, 'denied');
    assert.equal(queue[1][1], 'update');
    assert.equal(queue[1][2].analytics_storage, value);
    assert.ok(queue.findIndex(message => message.event === 'gtm.js') > 1);
    assert.equal(dom.window.document.querySelector('#de-analytics-choice').hidden, true);
    dom.window.close();
  }
  for (const record of ['broken', '{}', JSON.stringify({version: 1, choice: 'granted', savedAt: Date.now() - 181 * 86400000}), JSON.stringify({version: 1, choice: 'granted', savedAt: Date.now() + 86400000})]) {
    const dom = runtime('www.edifynuva.com', {record});
    assert.equal(lastConsent(dom.window).analytics_storage, 'denied');
    assert.equal(dom.window.document.querySelector('#de-analytics-choice').hidden, false);
    dom.window.close();
  }
});

test('blocked storage keeps the default denied and still honors an explicit page-level choice', () => {
  const dom = runtime('www.edifynuva.com', {blockStorage: true});
  assert.equal(lastConsent(dom.window).analytics_storage, 'denied');
  choice(dom, 'granted');
  assert.equal(lastConsent(dom.window).analytics_storage, 'granted');
  choice(dom, 'denied');
  assert.equal(lastConsent(dom.window).analytics_storage, 'denied');
  dom.window.close();
});

test('withdrawal in another tab updates the active page and privacy choices are not mounted on local hosts', () => {
  const dom = runtime('www.edifynuva.com');
  choice(dom, 'granted');
  dom.window.localStorage.removeItem('edify_nuva_analytics_consent_v1');
  dom.window.dispatchEvent(new dom.window.StorageEvent('storage', {key: 'edify_nuva_analytics_consent_v1'}));
  assert.equal(lastConsent(dom.window).analytics_storage, 'denied');
  assert.equal(dom.window.document.querySelector('#de-analytics-choice').hidden, false);
  dom.window.close();
  const local = runtime('localhost');
  assert.equal(local.window.document.querySelector('#de-analytics-choice'), null);
  local.window.close();
});
