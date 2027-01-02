// One layout for every course page. The page JSON keeps the facts; this file sets the order:
// photo hero with stats and employer logos, what the job is, the three tracks (FDE programs only), the curriculum
// as an accordion, the brochure, projects, tools, the rest of the page, then related courses.
import { esc, inline, p, paras, btns, section, head, isUsed } from './blocks.mjs';
import { ALUMNI, statList, companyWall } from './alumni.mjs';
import { PROGRAMS, BUSINESS, AI, STAGES } from './programs.mjs';
import { icon, moduleIcon } from './icons.mjs';
import { ALT } from './photos.mjs';

const BRO = { label: 'Get the brochure', href: '#brochure', style: 'line' };
const CLOUD = '/assets/images/companies/salesforce.svg'; // the crisp vector mark
const APPLY = { label: 'Apply for the next batch', href: '#apply' };
export const isCourse = (pg) => /^\/(programs|courses)\/./.test(pg.path);

// ---------- names and photos ----------
// The name used in the curriculum heading, the brochure line and the form. The path decides, so every page agrees.
const NAME = {
  'ai-agentic-engineer-course': 'AI Engineer', 'ai-data-engineering-course': 'Data Engineering and AI', 'ai-product-manager-course': 'AI Product Manager',
  'business-analyst-course': 'Business Analyst with GenAI', 'data-analyst-course': 'Data Analyst and AI',  'full-stack-java-course': 'Full Stack Java', 'fullstack-ai-agents-course': 'Full Stack and AI Agents', 'multicloud-devops-ai-agents-course': 'Multi Cloud DevOps and AI',
  'power-bi-course': 'Power BI', 'python-ai-agents-course': 'Python and AI Agents',  'salesforce-all-clouds-masters-course': 'Salesforce', 'salesforce-data-cloud-course': 'Salesforce Data 360', 'salesforce-development-course': 'Salesforce Developer',
   'salesforce-masters-course': 'Salesforce Business Analyst',   
  'servicenow-admin-course': 'ServiceNow Admin',  'servicenow-development-course': 'ServiceNow Developer',    'servicenow-masters-course': 'ServiceNow',  
  'salesforce-admin-course': 'Salesforce Admin', 'servicenow-itam-course': 'ServiceNow ITAM', 'servicenow-itom-course': 'ServiceNow ITOM',
  'snowflake-data-engineering-course': 'Snowflake data engineering', 'databricks-data-engineering-course': 'Databricks data engineering', 'microsoft-fabric-data-engineering-course': 'Microsoft Fabric data engineering'
};
const slugOf = (pg) => pg.path.split('/').pop();
export function courseName(pg) {
  const f = PROGRAMS.find((x) => x.href === pg.path); if (f) return f.short;
  return NAME[slugOf(pg)] || pg.blocks[0].title.replace(/ (course|training).*$/i, '').replace(/&/g, 'and');
}
const PHOTO = {
  'ai-agentic-engineer-course': 'homeDesk', 'ai-data-engineering-course': 'devsDesks', 'ai-product-manager-course': 'womanSticky', 'business-analyst-course': 'womanBoard', 'data-analyst-course': 'analystWoman',
   'full-stack-java-course': 'womanCoder', 'fullstack-ai-agents-course': 'devsPair', 'multicloud-devops-ai-agents-course': 'switch', 'power-bi-course': 'dashDark', 'python-ai-agents-course': 'consultant', 
   'salesforce-all-clouds-masters-course': 'mentorTeam', 'salesforce-data-cloud-course': 'beanie', 'salesforce-development-course': 'architectMan',  'salesforce-masters-course': 'boardroomIndia',   
  'servicenow-admin-course': 'indiaSmile',  'servicenow-development-course': 'devHoodie',    'servicenow-masters-course': 'indiaLaptops',  
  'salesforce-admin-course': 'adminMan', 'servicenow-itam-course': 'stockroom', 'servicenow-itom-course': 'opsMan'
};

// ---------- proof: stats and the companies alumni work at ----------
export function proof() { return `<div class="proof">${statList()}${companyWall()}</div>`; }

// ---------- the three tracks, side by side, through the four delivery stages ----------
const AI_ROW = ['Check the data, then choose rules, a model or an LLM', 'Build retrieval, tools and the agent itself', 'Run evals, add guardrails and trace every answer', 'Run it unattended, watched and gated'];
const BIZ_ROW = ['Watch the work, set the baseline and make the case', 'Write requirements that can be tested', 'Run the pilot and win the launch decision', 'Compare the result with a control group'];
const PLATFORM_ROW = {
  general: ['Assess the client’s cloud, network and access', 'Build the landing zone, cluster and pipelines', 'Secure the models and rehearse a recovery', 'Track cost, uptime and incidents'],
  salesforce: ['Map each step to objects, owners and Flows', 'Build in Agentforce, grounded in Data 360', 'Check sharing rules, then leave the sandbox', 'Report results on a Salesforce dashboard'],
  servicenow: ['Map each step to catalog items and approvals', 'Build the flow and the AI agent, with a confirm step', 'Test every role, then release by update set', 'Report handoffs and incidents on the platform'],
  workday: ['List the process steps, approvals and fields', 'Design the worker data read and the HR screen', 'Prove each security group sees only its fields', 'Report joiner and 90-day outcomes'],
  snowflake: ['Model the events and write the baseline in SQL', 'Build the pipeline and the searchable policies', 'Prove masking and row access by identity', 'Build the scorecard: pilot against control'],
  databricks: ['Build the event log and time every step', 'Build the pipeline, the index and the retrieval', 'Version the evals and hand over the jobs', 'Watch for drift between model versions'],
  fabric: ['Build the baseline report you will reuse', 'Build the pipeline and the reporting model', 'Test row-level security on every path', 'Publish the weekly operations report']
};
export const TRACK_ROWS = { ai: AI_ROW, biz: BIZ_ROW, platform: PLATFORM_ROW };
const ordered = (x, m) => (x.id === 'general' ? ['biz', 'plt', 'ai'] : ['plt', 'ai', 'biz']).map((k) => m[k]); // platform programs start with the platform
function diagram(x, H = 'h3') {
  const rows = ordered(x, { biz: [BUSINESS.title, 'The problem and the proof', BIZ_ROW, 'biz'], plt: [x.id === 'general' ? 'Platform engineering' : x.unit, 'The system it runs on', PLATFORM_ROW[x.id], 'plt'], ai: [AI.title, 'The agent itself', AI_ROW, 'ai'] });
  const mark = x.logo ? `<img src="${x.id === 'salesforce' ? CLOUD : x.logo}" alt="">` : icon('verify', 'fi');
  return `<div class="trk" data-trk><div class="trk-h"><span></span>${STAGES.map(([t, q]) => `<div><${H}>${esc(t)}</${H}><p>${esc(q)}</p></div>`).join('')}<span></span></div>
${rows.map(([t, s, c, k], n) => `<div class="trk-r r${n} ${k}"><div class="trk-n"><${H}>${esc(t)}</${H}><p>${esc(s)}</p></div>${c.map((v, i) => `<div class="trk-c"><b class="trk-s">${esc(STAGES[i][0])}</b><p>${esc(v)}</p></div>`).join('')}<div class="trk-j" aria-hidden="true"></div></div>`).join('')}
<div class="trk-o"><span class="trk-i">${mark}</span><p><b>Make AI agents work for clients</b><span>Where all three tracks meet</span></p></div>
<div class="trk-f"><span>To pass each stage</span>${STAGES.map(([t, , , e]) => `<p><b class="trk-s">${esc(t)}</b>${esc(e)}.</p>`).join('')}<span></span></div></div>`;
}
const TRACK_LINKS = `<p class="tr-l">See every module: <a href="/fde-business-product-track">Business and Product</a> <a href="/fde-ai-data-track">AI and Data</a> <a href="/fde-platform-engineering-track">Platform engineering</a></p>`;
export function tracks(b) {
  if (b.program) return section(b, `${head(b)}${diagram(PROGRAMS.find((q) => q.id === b.program))}${TRACK_LINKS}${btns(b.ctas)}`);
  // no program set: the reader picks one and the diagram follows
  const nm = (x) => (x.id === 'general' ? 'General FDE' : x.unit);
  return section(b, `${head(b)}<div data-layers><div class="tsw" role="tablist" aria-label="Choose a program">${PROGRAMS.map((x, i) => `<button type="button" role="tab" id="tt-${x.id}" aria-controls="tp-${x.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><img src="${x.logo || '/assets/images/brand/edify-nuva-logo.png'}" alt="" width="24" height="24"><b>${esc(nm(x))}</b></button>`).join('')}</div>${PROGRAMS.map((x, i) => `<div role="tabpanel" id="tp-${x.id}" aria-labelledby="tt-${x.id}"${i ? ' hidden' : ''}>${diagram(x)}</div>`).join('')}</div>${TRACK_LINKS}${btns(b.ctas)}`);
}

// ---------- brochure: one line after the tools ----------
export function strip(b) {
  return section(b, `<div class="strip"><p>${esc(b.text)}</p>${btns([{ label: b.button || 'Get the brochure', href: '#brochure' }, { label: 'Sit in a free class', href: '/free-fde-class-hyderabad', style: 'line' }])}</div>`);
}

// ---------- related courses in the same family ----------
let FAMILIES = [];
export function setCatalog(pages) { FAMILIES = pages.find((x) => x.path === '/programs')?.blocks.find((b) => b.type === 'catalog')?.families || []; }
const FAM = (path) => (/salesforce/.test(path) ? 'Salesforce' : /servicenow/.test(path) ? 'ServiceNow' : /workday/.test(path) ? 'Workday' : /snowflake|databricks|fabric/.test(path) ? 'AI and data' : FAMILIES.find((f) => f.name !== 'Forward deployed engineering' && f.items.some((i) => i.href === path))?.name || 'Application stack');
export function related(b) {
  return section(b, `${head(b)}<ul class="rel">${b.items.map((i) => `<li><a href="${i.href}"><b>${esc(i.title)}</b><span>${esc(i.meta || '')}</span></a></li>`).join('')}</ul>${b.read ? `<div class="kb-r"><h3>From the knowledge base</h3><ul>${b.read.map(([t, h]) => `<li><a href="/knowledge-base/${h}">${esc(t)}</a></li>`).join('')}</ul></div>` : ''}`);
}
// three articles that answer what people ask before they pick this course
const KB_FOR = [
  [/revenue|marketing-cloud|salesforce/, [['What is Agentforce?', 'what-is-agentforce'], ['What is Data 360?', 'what-is-salesforce-data-360'], ['Salesforce admin vs developer', 'salesforce-admin-vs-developer']]],
  [/servicenow/, [['What is ServiceNow Otto?', 'what-is-servicenow-otto'], ['What is AI Control Tower?', 'servicenow-ai-control-tower'], ['ServiceNow admin vs developer', 'servicenow-admin-vs-developer']]],
  [/workday/, [['What is Workday Extend?', 'what-is-workday-extend'], ['What is an AI agent?', 'what-is-an-ai-agent'], ['Human in the loop, explained', 'human-in-the-loop-ai']]],
  [/snowflake/, [['What is Snowflake Cortex?', 'what-is-snowflake-cortex'], ['Snowflake vs Databricks', 'snowflake-vs-databricks'], ['What is RAG?', 'what-is-rag']]],
  [/databricks/, [['What is Unity Catalog?', 'what-is-unity-catalog'], ['Snowflake vs Databricks', 'snowflake-vs-databricks'], ['What is a vector database?', 'what-is-a-vector-database']]],
  [/fabric|power-bi/, [['What are Microsoft Fabric and OneLake?', 'microsoft-fabric-and-onelake'], ['Snowflake vs Databricks', 'snowflake-vs-databricks'], ['Glossary of data terms', 'glossary']]],
  [/data/, [['Snowflake vs Databricks', 'snowflake-vs-databricks'], ['What is RAG?', 'what-is-rag'], ['Glossary of data terms', 'glossary']]],
  [/cyber|quality/, [['What is prompt injection?', 'what-is-prompt-injection'], ['What are AI guardrails?', 'what-are-ai-guardrails'], ['Human in the loop, explained', 'human-in-the-loop-ai']]],
  [/product|analyst/, [['PoC vs pilot', 'poc-vs-pilot'], ['Agentic AI vs generative AI', 'agentic-ai-vs-generative-ai'], ['Human in the loop, explained', 'human-in-the-loop-ai']]],
  [/programs\/forward-deployed/, [['FDE vs solutions engineer vs consultant', 'fde-vs-solutions-engineer-vs-consultant'], ['Can you become an FDE without coding?', 'can-you-become-an-fde-without-coding'], ['PoC vs pilot', 'poc-vs-pilot']]],
  [/./, [['What is an AI agent?', 'what-is-an-ai-agent'], ['MCP vs API', 'mcp-vs-api'], ['LangGraph vs LangChain', 'langgraph-vs-langchain']]]
];
function relatedBlock(pg) {
  const fam = FAM(pg.path), f = FAMILIES.find((x) => x.name === fam); if (!f) return null;
  const fdeP = PROGRAMS.find((x) => x.href === pg.path);
  const twin = PROGRAMS.find((x) => x.id !== 'general' && (fam === x.unit || (/snowflake|databricks|fabric/.test(pg.path) && pg.path.includes(x.id))));
  const items = f.items.filter((i) => i.href !== pg.path);
  if (!fdeP) items.unshift(twin ? { title: twin.name, href: twin.href, meta: 'The same platform, with the business and AI tracks' } : { title: 'Forward Deployed AI Engineer', href: PROGRAMS[0].href, meta: 'Business, AI and cloud in one program' });
  const own = ['Salesforce', 'ServiceNow', 'Workday'].includes(fam);
  return { type: 'related', id: 'related', title: own ? `${fam} training by role and module` : 'More AI, data and engineering courses', lead: fdeP ? `Want ${own ? `${fam} training` : 'platform training'} without the business and AI tracks? Each of these courses goes deep on one part.` : own ? `Taking a different ${fam} role? Compare the other courses.` : 'Compare the courses closest to this one.', items, read: KB_FOR.find(([re]) => re.test(pg.path))[1] };
}

// ---------- curriculum in groups, each module behind a tap ----------
export function grouped(b) {
  let first = true;
  return section(b, `${head(b)}${b.groups.map((g) => `<div class="cg ${g.k || ''}"><div class="cg-h"><h3>${esc(g.title)}</h3>${p(g.note)}</div><div class="acc">${g.sections.map((s) => { const o = first ? ' open' : ''; first = false; return `<details${o}><summary><h4>${inline(s.title)}</h4><span class="meta">${esc(s.meta)}</span></summary><div class="acc-b">${p(s.summary)}<ul class="mods">${s.modules.map((m) => `<li${b.icons ? ' class="mi"' : ''}>${b.icons ? moduleIcon(m.title) : ''}${typeof m === 'string' ? inline(m) : `<b>${inline(m.title)}</b>${m.text ? `<span>${inline(m.text)}</span>` : ''}${m.task ? `<span class="on-p">${inline(m.task)}</span>` : ''}`}</li>`).join('')}</ul></div></details>`; }).join('')}</div></div>`).join('')}${btns(b.ctas)}`);
}

// ---------- tools and ways to learn, for the Workday pages that had neither ----------
// A tool is listed only when that page's own curriculum names it.
const VOCAB = {
  workday: [['EIB', /\bEIB\b/], ['Workday Studio', /Studio/], ['Core Connectors', /Core Connector/], ['Document Transformation', /Document Transformation/], ['XSLT', /XSLT/], ['Report Writer', /Report Writer/], ['Calculated fields', /Calculated Field/i], ['RaaS', /\bRaaS\b/], ['Prism Analytics', /Prism/], ['Workday Extend', /\bExtend\b/], ['Illuminate', /Illuminate/], ['Agent System of Record', /Agent System/], ['Adaptive Planning', /Adaptive/]]
};
function toolsBlock(pg, name) {
  const v = VOCAB[/\/workday-/.test(pg.path) ? 'workday' : '']; if (!v) return null;
  const text = JSON.stringify(pg.blocks.filter((b) => b.type === 'curriculum')), items = v.filter(([, r]) => r.test(text)).map(([t]) => t).slice(0, 12);
  return items.length > 2 ? { type: 'tags', title: 'Tools you work with', body: `The ${name} labs use the tools consultants work with on projects.`, items } : null;
}
const WAYS = { type: 'modes', title: 'Learn in Hyderabad or live online', items: [{ title: 'In person in Hyderabad', body: 'Classes on the 11th floor of Meenakshi Tech Park, Gachibowli, on weekday and weekend batches. Your trainer is in the room.', ctas: [{ label: 'See the campus', href: '/fde-course-hyderabad', style: 'line' }] }, { title: 'Live online from anywhere', body: 'The same course taught live on evening and weekend batches, on IST and PST. You ask questions in class and a trainer reviews your work.', ctas: [{ label: 'See live online classes', href: '/online-fde-course', style: 'line' }] }] };

// ---------- put the page in order ----------
export function courseBlocks(pg) {
  const B = pg.blocks, of = (t) => B.filter((b) => b.type === t), name = courseName(pg), key = slugOf(pg);
  const fde = PROGRAMS.find((x) => x.href === pg.path), h = { ...B[0] };
  const inc = h.aside?.type === 'included' ? h.aside : null;
  if (inc) h.aside = { type: 'photo', src: PHOTO[key], alt: ALT[PHOTO[key]] };
  if (/salesforce\.webp/.test(h.logo || '')) h.logo = CLOUD;
  if (!h.aside?.src) throw new Error(`no hero photo for ${pg.path}`);
  h.ctas = [APPLY, BRO]; h.stats = true;
  delete h.facts;
  const best = `Built to be the world’s best ${name} curriculum`;
  const st = { type: 'strip', text: `Take the full ${name} syllabus with you.` };
  const rel = relatedBlock(pg);
  const out = [h];
  const rest = B.slice(1).filter((b) => b.type !== 'logos');
  const has = ALUMNI.filter((a) => a.programHref === pg.path && a.company && a.photo);
  const people = has.length ? { type: 'people', title: has.length > 1 ? `${name} alumni and where they work` : `${name} alumni`, items: has.slice(0, 8) } : null;
  if (fde) {
    const cur = of('curriculum')[0], tasks = Object.fromEntries((B.find((b) => b.type === 'table' && /^The business modules/.test(b.title))?.rows || []));
    const unit = fde.id === 'general' ? 'Platform engineering' : fde.unit;
    const plat = cur ? cur.sections : [{ title: `${unit} modules`, meta: `${fde.count} modules`, summary: fde.builds + '.', modules: fde.modules.map(([title, text]) => ({ title, text })) }];
    const deep = { snowflake: 'snowflake', databricks: 'databricks', fabric: 'microsoft-fabric' }[fde.id];
    const G = { type: 'grouped', id: 'curriculum', title: best, lead: `${fde.count + 20} modules in three tracks. Open a line to see what is inside.${fde.baseline ? ' ' + fde.baseline : ''}`, groups: [
      { k: 'plt', title: unit, note: deep ? `Your platform. For lesson-level detail, see the [${fde.unit} data engineering course](/programs/${deep}-data-engineering-course).` : 'Your platform. This track changes with the program you choose.', sections: plat },
      { k: 'ai', title: AI.title, note: 'The same ten modules in every FDE program. One agent, built end to end.', sections: [{ title: 'Build the agent, from first API to production', meta: '10 modules', summary: AI.ends + '.', modules: AI.modules.map(([title, text, tools]) => ({ title, text: tools ? `${text} Tools: ${tools}.` : text })) }] },
      { k: 'biz', title: BUSINESS.title, note: 'The same ten modules in every FDE program, practiced on your platform.', sections: [{ title: 'Find the problem and prove the result', meta: '10 modules', summary: BUSINESS.ends + '.', modules: BUSINESS.modules.map(([title, text]) => ({ title, text, task: tasks[title] ? `**Your task:** ${tasks[title]}.` : '' })) }] }] };
    if (fde.id === 'general') { G.icons = true; G.groups = ['ai', 'plt', 'biz'].map((k) => G.groups.find((g) => g.k === k)); } // the general program leads with AI; platform programs lead with their platform
    for (const b of rest) {
      if (b.type === 'layers') { out.push({ type: 'tracks', tone: 'gray', id: 'tracks', program: fde.id, title: 'Three tracks, aligned to one client project', lead: 'Each delivery stage asks something of every track, and ends at a gate where the client decides to go, change or stop.' }, G); continue; }
      if (b.type === 'curriculum' || b.type === 'gates' || (b.type === 'table' && /^The business modules/.test(b.title))) continue;
      if (b.type === 'faq' && rel) out.push(rel);
      out.push(b);
      if (b.type === 'tags') out.push(st);
    }
    return out;
  }
  for (const b0 of rest) {
    let b = b0;
    if (b.type === 'curriculum') { b = { ...b, tone: undefined, theme: undefined, id: 'curriculum', title: best, lead: b.lead || (b.sections ? `${b.sections.length} sections. Open a line to see what is inside.` : undefined), ctas: undefined };
      // layout "grouped": each section is a row with its name on the left, as on the FDE pages
      if (b.layout === 'grouped') b = { type: 'grouped', id: 'curriculum', title: best, lead: `${b.sections.reduce((n, s) => n + s.modules.length, 0)} modules in ${b.sections.length} section${b.sections.length === 1 ? "" : "s"}. Open a line to see what is inside.`, icons: true, groups: b.sections.map((s) => ({ title: s.title, note: s.summary, sections: [{ title: s.line, meta: s.meta, modules: s.modules }] })) };
      out.push(b);
      if (!of('tags').length) { const t = toolsBlock(pg, name); out.push(...(t ? [t] : []), st); }
      if (!of('modes').length) out.push(WAYS);
      continue; }
    if (b.type === 'courses' && rel) continue;
    if (b.type === 'people' && people) out.push(people);
    if (b.type === 'faq' && rel) out.push(rel);
    out.push(b);
    if (b.type === 'tags') out.push(st);
  }
  return out;
}
