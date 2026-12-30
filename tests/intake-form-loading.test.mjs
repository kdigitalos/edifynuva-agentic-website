import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {versionAssetUrls} from '../scripts/lib/public-asset-version.mjs';

// The build can stamp a page and main.js with different versions. The form must still load.
test('the enquiry form loads from /js/ on a program page whatever versions the build stamped', () => {
  const main = versionAssetUrls(readFileSync('js/main.js', 'utf8'), 'aaaaaaaaaaaaaaaa');
  const start = main.indexOf('function ensureDeIntakeLoaded()'), stub = main.slice(start, main.indexOf('\n}', start) + 2);
  assert.ok(start > 0);
  const page = versionAssetUrls('<body><script src="../js/main.js?v=1"></script></body>', 'bbbbbbbbbbbbbbbb');
  const dom = new JSDOM(page, {url: 'https://example.test/programs/workday-hcm-course', runScripts: 'outside-only'});
  dom.window.eval(stub + ';ensureDeIntakeLoaded()');
  const loaded = dom.window.document.querySelector('script[src*="de-intake-form"]').src;
  assert.equal(new URL(loaded).pathname, '/js/de-intake-form.js');
});

test('while the CRM is away the form keeps trying the same enquiry, then says how to reach us', async () => {
  const fill = async replies => {
    const dom = new JSDOM('<body></body>', {url: 'https://example.test/', runScripts: 'outside-only'}), {window} = dom, sent = [], shown = [];
    let id = 0; Object.defineProperty(window, 'crypto', {value: {randomUUID: () => `id-${++id}`}});
    window.setTimeout = run => { shown.push(window.document.querySelector('#de_intake_status').textContent); queueMicrotask(run); return 0; };
    window.fetch = async (url, options) => {
      if (url !== '/api/intake') return {ok: false, status: 404, json: async () => ({})};
      sent.push(options.body); const reply = replies[Math.min(sent.length, replies.length) - 1]; if (reply instanceof Error) throw reply; return reply;
    };
    window.eval(readFileSync('js/de-intake-form.js', 'utf8')); if (!window.deIntake) window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const form = window.document.querySelector('#de_intake_form'); form.elements.name.value = 'Test Person'; form.elements.phone.value = '9876543210';
    form.dispatchEvent(new window.Event('submit', {cancelable: true, bubbles: true})); await new Promise(done => setTimeout(done, 30));
    return {sent, shown, status: window.document.querySelector('#de_intake_status').textContent, disabled: form.querySelector('button[type=submit]').disabled};
  };
  const away = {ok: false, status: 502, json: async () => ({ok: false, error: 'Unable to submit right now. Please try again.'})}, saved = {ok: true, status: 200, json: async () => ({ok: true, number: 'LEAD-9'})};
  const back = await fill([away, new Error('offline'), saved]);
  assert.equal(back.sent.length, 3); assert.equal(new Set(back.sent).size, 1); assert.match(back.shown[0], /Still sending/); assert.match(back.status, /Saved as LEAD-9/);
  const down = await fill([away]); assert.equal(down.sent.length, 3); assert.match(down.status, /Unable to submit.*\+91 9963571616/); assert.equal(down.disabled, false);
  const offline = await fill([new Error('offline')]); assert.match(offline.status, /could not send.*\+91 9963571616/i);
});
