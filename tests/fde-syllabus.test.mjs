import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const data = JSON.parse(await readFile(new URL('../data/fde-syllabus.json', import.meta.url), 'utf8'));
const page = await readFile(new URL('../fde-syllabus.html', import.meta.url), 'utf8');

test('the FDE syllabus data covers nine tracks and the shared core', () => {
  assert.equal(data.courses.length, 9);
  assert.equal(data.core.length, 10);
  for (const course of data.courses) {
    assert.equal(course.loops.length, 3, `${course.slug} needs three engagements`);
    assert.ok(course.outcomes.length >= 4, `${course.slug} needs graduate outcomes`);
    for (const stage of course.stages) for (const m of stage.modules) {
      assert.ok(m.title && m.lab && m.evidence && m.topics.length, `${course.slug} module ${m.n} is incomplete`);
    }
  }
  const platform = data.courses.filter((c) => c.slug !== 'flagship');
  for (const course of platform) assert.equal(course.stages.reduce((n, s) => n + s.modules.length, 0), 12, `${course.slug} needs twelve platform modules`);
  assert.equal(data.courses[0].stages.reduce((n, s) => n + s.modules.length, 0), 14);
});

test('the published page is generated from the data and is complete without JavaScript', () => {
  const rebuilt = execFileSync(process.execPath, ['scripts/build-fde-syllabus.mjs'], {encoding: 'utf8'});
  assert.match(rebuilt, /9 tracks, 120 modules/);
  for (const course of data.courses) {
    assert.ok(page.includes(`id="track-${course.slug}"`), `${course.slug} panel is missing`);
    assert.ok(page.includes(course.stages[0].modules[0].title.replaceAll('&', '&amp;')), `${course.slug} first module is missing`);
  }
  assert.equal(page.match(/<h1\b/g).length, 1);
  assert.match(page, /<de-resource-header><\/de-resource-header>/);
  assert.match(page, /does not guarantee an interview, offer, salary, employer or timeline/);
});

test('public wording keeps planning notes and unconfirmed promises out', () => {
  assert.doesNotMatch(page, /There is no charter|my proposal|I could not confirm|Ask Databricks/i);
  assert.doesNotMatch(page, /FDE certification (?:is|included)|job guarantee[^.]*included/i);
  assert.equal(page.match(/Programme design preview\. Training access, fees, faculty and batch timetable are to be confirmed\./g).length, 6);
});

test('eight track pages are generated, each with its own theme and scene', async () => {
  const themes = await readFile(new URL('../css/fde-themes.css', import.meta.url), 'utf8');
  const scenes = new Set();
  for (const file of ['fde-physical-ai', 'fde-ai-engineer', 'fde-salesforce', 'fde-servicenow', 'fde-workday', 'fde-sap', 'fde-snowflake', 'fde-databricks']) {
    const html = await readFile(new URL(`../${file}.html`, import.meta.url), 'utf8');
    assert.equal(html.match(/<h1\b/g).length, 1, `${file} needs one h1`);
    const slug = /<main[^>]*data-course="([a-z-]+)"/.exec(html)[1];
    assert.ok(themes.includes(`[data-course="${slug}"]`), `${file} needs a theme`);
    scenes.add(/data-scene="([a-z]+)"/.exec(html)[1]);
    assert.doesNotMatch(html, /href="#(?!syllabus"|first-brief"|track-)[a-z-]*"/, `${file} has an anchor with no target`);
  }
  assert.equal(scenes.size, 8, 'every track page has a scene of its own');
});

test('the homepage hero maps familiar roles to forward deployed tracks', async () => {
  for (const file of ['index.html', 'dev-home/home.dc.html']) {
    const html = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    const roles = JSON.parse(/data-roles="([^"]+)"/.exec(html)[1].replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
    assert.equal(roles.length, 8);
    for (const r of roles) assert.ok(r.from && r.to && /^\/fde-[a-z-]+\.html$/.test(r.href), `${file} role ${r.from} is incomplete`);
    for (const id of ['top', 'roles', 'brief', 'deploy', 'founder']) assert.ok(html.includes(`id="${id}"`), `${file} is missing #${id}`);
    assert.equal(html.match(/class="fx-pd"/g).length, 1);
  }
});
