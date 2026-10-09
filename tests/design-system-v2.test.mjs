import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

test('homepage filter works alongside resource navigation and exposes selected state', () => {
  const dom = new JSDOM('<!doctype html><body><div class="tracks"><button class="track-chip active" data-filter="all">All</button><button class="track-chip" data-filter="application">Application</button></div><div class="prog-grid"><article class="prog-card t-ai"></article><article class="prog-card t-application"></article></div></body>', { url: 'https://dev.edifynuva.com/', runScripts: 'outside-only' });
  try {
    const win=dom.window, errors=[];
    win.addEventListener('error', e=>{errors.push(e.error);e.preventDefault();});
    // Exercise the production homepage filter and the shared delegated listener together.
    const main=readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
    const filter=main.slice(main.indexOf('  var trackChips'),main.indexOf('  // Use delegated modal'));
    win.eval(filter);
    win.eval(readFileSync(new URL('../js/resources.js',import.meta.url),'utf8'));
    const all=win.document.querySelector('[data-filter="all"]'), app=win.document.querySelector('[data-filter="application"]');
    assert.equal(all.getAttribute('aria-pressed'),'true');
    app.click();
    assert.equal(app.getAttribute('aria-pressed'),'true');
    assert.equal(all.getAttribute('aria-pressed'),'false');
    assert.equal(win.document.querySelectorAll('.prog-card:not(.is-hidden)').length,1);
    assert.ok(win.document.querySelector('.t-ai').classList.contains('is-hidden'));
    all.click();
    assert.equal(win.document.querySelectorAll('.prog-card:not(.is-hidden)').length,2);
    assert.deepEqual(errors,[]);
  } finally {dom.window.close();}
});
