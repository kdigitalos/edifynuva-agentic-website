import test from 'node:test';
import assert from 'node:assert/strict';
import courses from '../data/advisor-course-outlines.json' with {type:'json'};
import {courseOutlines} from '../scripts/generate-advisor-course-outlines.mjs';
import {publicCourseAnswer} from '../lib/public-course-answer.js';

test('visitor course outlines match the reviewed curriculum and exclude previews',async()=>{
  assert.deepEqual(courses,await courseOutlines(),'Regenerate with node scripts/generate-advisor-course-outlines.mjs');
  assert.ok(courses.length>40);
  for(const c of courses){
    const answer=publicCourseAnswer('What will I learn in '+c.name+'?');
    assert.equal(answer.link,c.route+'#curriculum');
    assert.ok(answer.answer.length<=1400);
    assert.ok(answer.answer.includes(c.sections[0]));
    assert.ok(!answer.link.startsWith('/previews/'));
    assert.deepEqual(answer.citations,[]);
  }
});
test('exact programme questions and generic questions on a course page use that programme',()=>{
  const route='/programs/servicenow-forward-deployed-ai-engineer-course';
  assert.equal(publicCourseAnswer('What will I learn in ServiceNow Forward Deployed AI Engineer?').link,route+'#curriculum');
  assert.equal(publicCourseAnswer('What will I learn?',{path:route+'.html'}).link,route+'#curriculum');
  assert.equal(publicCourseAnswer('What will I learn in Salesforce Forward Deployed AI Engineer?',{path:route}).link,'/programs/salesforce-forward-deployed-ai-engineer-course#curriculum');
});
test('unsupported, ambiguous, private and advisor-only questions do not get an outline answer',()=>{
  for(const q of ['Show the curriculum','What will I learn in a removed program?','What will I learn in Workday FDE?','What will I learn in Workday Forward Deployed AI Engineer?','What will I learn in Oracle Forward Deployed AI Engineer?','What is the fee and curriculum for ServiceNow Forward Deployed AI Engineer?','Show private CRM records','What will I learn in ServiceNow Forward Deployed AI Engineer and Salesforce Forward Deployed AI Engineer?'])assert.equal(publicCourseAnswer(q),null,q);
  assert.equal(publicCourseAnswer('What will I learn?',{path:'/previews/workday-fde'}),null);
  assert.equal(publicCourseAnswer('What will I learn in module 2 of ServiceNow Forward Deployed AI Engineer?'),null);
});
