import courses from '../data/advisor-course-outlines.json' with {type:'json'};

const normalize=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const genericQuestions=new Set(['curriculum','syllabus','topics','modules','show the curriculum','show me the curriculum','what is the curriculum','what will i learn','what will i learn in this course','what will i learn in this program','what does this course cover']);

// Basic outlines come directly from the same reviewed content as the published
// course page. Detailed advice continues through the cited brochure service.
export function publicCourseAnswer(question,pageContext={}) {
  const query=normalize(question);
  if(!/\b(curriculum|syllabus|topics|modules)\b|\bwhat (?:will|would|can|do) i learn\b|\bwhat does .* cover\b/.test(query))return null;
  if(/\b(?:module|section|lesson|chapter)\s+\d+\b/.test(query))return null;
  if(/\b(fees?|costs?|price|discount|duration|weeks?|months?|refund|eligibility|eligible|salary|certification|guarantee|jobs?|visa|batches|batch|seats?)\b|\bhow long\b/.test(query))return null;
  const matched=courses.filter(c=>(' '+query+' ').includes(' '+normalize(c.name)+' ')).sort((a,b)=>b.name.length-a.name.length);
  let course=matched[0];
  // A more specific programme name may contain the generic FDE name. Reject
  // unrelated multiple programmes instead of choosing one arbitrarily.
  if(course && matched.some(c=>!normalize(course.name).includes(normalize(c.name))))return null;
  if(course?.name==='Forward Deployed AI Engineer') {
    const prefix=query.slice(0,query.indexOf(normalize(course.name))).trim();
    if(prefix && !['in','the','about','for','learn','program','course','of','curriculum','syllabus'].includes(prefix.split(' ').at(-1)))return null;
  }
  if(!course && genericQuestions.has(query.replace(/^please /,''))) {
    const path=String(pageContext.path||'').split(/[?#]/)[0].replace(/\.html$/,'');
    course=courses.find(c=>c.route===path);
  }
  if(!course)return null;
  const sections=course.sections.slice(0,8);
  const answer='The published '+course.name+' curriculum covers:\n'+sections.map(s=>'• '+s).join('\n')+'\n\nOpen the course page for all '+course.sections.length+' sections and their modules.';
  return {answer,action:'program_link',link:course.route+'#curriculum',quickReplies:[],citations:[],knowledgeSource:'published_course_page'};
}
