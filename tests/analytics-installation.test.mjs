import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const source = readFileSync(new URL('../js/site-governance.js', import.meta.url), 'utf8');
function runtime(hostname, { record, blockStorage = false, path = '/privacy', cookies = [] } = {}) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: `https://${hostname}${path}`, runScripts: 'outside-only'
  });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {} });
  if (record !== undefined) dom.window.localStorage.setItem('edify_nuva_analytics_consent_v1', record);
  if (blockStorage) Object.defineProperty(dom.window, 'localStorage', { get() { throw new Error('Storage blocked'); } });
  for (const cookie of cookies) dom.window.document.cookie = cookie;
  dom.window.eval(source);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}
function assertNoChoices(window) {
  assert.equal(window.document.querySelector('#de-analytics-choice'), null);
  assert.equal(window.document.querySelector('#de-analytics-settings'), null);
}
function assertDenied(window) {
  const consent = window.dataLayer.filter(message => message[0] === 'consent');
  assert.ok(consent.length > 0);
  for (const message of consent) for (const purpose of ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization']) {
    assert.equal(message[2][purpose], 'denied');
  }
  assert.equal(window.deAnalyticsAllowed, false);
  assertNoChoices(window);
}
for (const hostname of ['edifynuva.com', 'www.edifynuva.com']) {
  test(`${hostname} keeps storage denied before its container loads and shows no preference UI`, () => {
    for (const path of ['/', '/privacy']) {
      const dom = runtime(hostname, { path });
      const w = dom.window;
      assertDenied(w);
      assert.equal(w.dataLayer[0][0], 'consent');
      assert.equal(w.dataLayer[0][1], 'default');
      assert.deepEqual([...w.document.scripts].map(script => script.src).filter(url => url.includes('googletagmanager.com/')),
        ['https://www.googletagmanager.com/gtm.js?id=GTM-PR68MSM3']);
      assert.equal(w.dataLayer.some(message => message[0] === 'config'), false);
      assert.equal(w.dataLayer.filter(message => message.event === 'gtm.js').length, 1);
      w.gtag('event', 'program_directory_filter', { result_count: 4 });
      assert.equal(w.dataLayer.at(-1)[1], 'program_directory_filter');
      dom.window.close();
    }
  });
}
test('development retains its property with storage denied and no production container', () => {
  const dom = runtime('dev.edifynuva.com');
  assertDenied(dom.window);
  assert.equal(dom.window.dataLayer.find(message => message[0] === 'config')[1], 'G-VGHPXLV5W5');
  assert.equal([...dom.window.document.scripts].some(script => script.src.includes('/gtm.js')), false);
  dom.window.close();
});
test('local and test hosts do not load Google measurement scripts or preference UI', () => {
  for (const hostname of ['localhost', 'test.edifynuva.com']) {
    const dom = runtime(hostname);
    assertNoChoices(dom.window);
    assert.equal([...dom.window.document.scripts].some(script => script.src.includes('googletagmanager.com')), false);
    dom.window.close();
  }
});
test('paused analytics clears accessible legacy GA cookies while preserving unrelated cookies', () => {
  const dom = runtime('www.edifynuva.com', { cookies: [
    '_ga=qa; Domain=.edifynuva.com; Path=/', '_ga_N35E9HQ187=qa; Path=/', 'unrelated=keep; Path=/'
  ] });
  assertDenied(dom.window);
  assert.equal(dom.window.document.cookie, 'unrelated=keep');
  dom.window.close();
});
test('returning visitors cannot restore an older grant while preference UI is paused', () => {
  for (const record of ['broken', '{}', JSON.stringify({ version: 1, choice: 'granted', savedAt: Date.now() }),
    JSON.stringify({ version: 1, choice: 'denied', savedAt: Date.now() }),
    JSON.stringify({ version: 1, choice: 'granted', savedAt: Date.now() - 181 * 86400000 })]) {
    const dom = runtime('www.edifynuva.com', { record });
    assertDenied(dom.window);
    dom.window.close();
  }
});
test('blocked storage does not prevent the denied-storage policy or recreate the popup', () => {
  const dom = runtime('www.edifynuva.com', { blockStorage: true });
  assertDenied(dom.window);
  dom.window.close();
});
test('a legacy preference write in another tab cannot enable analytics storage', () => {
  const dom = runtime('www.edifynuva.com');
  dom.window.localStorage.setItem('edify_nuva_analytics_consent_v1', JSON.stringify({ version: 1, choice: 'granted', savedAt: Date.now() }));
  dom.window.dispatchEvent(new dom.window.StorageEvent('storage', { key: 'edify_nuva_analytics_consent_v1' }));
  assertDenied(dom.window);
  dom.window.close();
});
