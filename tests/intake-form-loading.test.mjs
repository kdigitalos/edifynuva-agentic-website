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
