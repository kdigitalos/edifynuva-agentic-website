import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const data = JSON.parse(await readFile(new URL('../data/fde-syllabus.json', import.meta.url), 'utf8'));
const page = await readFile(new URL('../fde-syllabus.html', import.meta.url), 'utf8');

test('the FDE syllabus data covers eight tracks and the shared core', () => {
  assert.equal(data.courses.length, 8);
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
  assert.match(rebuilt, /8 tracks, 108 modules/);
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
  assert.equal(page.match(/Programme design preview\. Training access, fees, faculty and batch timetable are to be confirmed\./g).length, 5);
});
