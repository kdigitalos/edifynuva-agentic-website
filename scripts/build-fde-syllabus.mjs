// Builds /fde-syllabus (the deployment experience and the full FDE syllabus)
// from data/fde-syllabus.json. Run: node scripts/build-fde-syllabus.mjs
// The page is static HTML first; js/fde-syllabus.js only enhances it.
import {readFile, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = '20261215-fde-v4';
const e = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const pad = (n) => String(n).padStart(2, '0');

// Public wording for lab, exams and status. Planning notes stay in the plan, not on the page.
const PUBLIC = {
  flagship: {tone: '#8E7BFF', status: 'open', lab: 'Your own cloud account and repository. Frameworks and model providers are taught in pairs, so no lab depends on one vendor.', exams: 'No vendor exam is tied to this track. A cloud associate certificate is a useful extra.', map: {x: 208, y: 196, w: 144, d: 144, h: 150}},
  salesforce: {tone: '#3FA9F5', status: 'open', lab: 'A free Salesforce Developer Edition org with Agentforce and Data 360, one per learner.', exams: 'Agentforce Specialist and Platform Developer I. Salesforce has no FDE certification.', map: {x: 28, y: 44, w: 132, d: 112, h: 96}},
  servicenow: {tone: '#52D6A4', status: 'open', lab: 'A Personal Developer Instance for platform work. The AI Agent Studio modules run on a licensed instance.', exams: 'Certified System Administrator, Certified Application Developer and, for ITSM work, CIS-ITSM.', map: {x: 208, y: 28, w: 144, d: 112, h: 118}},
  workday: {tone: '#F5B544', status: 'design', lab: 'Workday developer tenant access is being confirmed with Workday.', exams: 'No exam is promised. Workday Pro certification is open to customers and partners only.', map: {x: 400, y: 44, w: 132, d: 112, h: 84}},
  microsoft: {tone: '#6FC3FF', status: 'design', lab: 'Microsoft Fabric, with a paid capacity for the data agent modules.', exams: 'DP-700 Fabric Data Engineer Associate and DP-600 Fabric Analytics Engineer Associate.', map: {x: 28, y: 212, w: 132, d: 112, h: 104}},
  snowflake: {tone: '#7FE3F0', status: 'design', lab: 'A Snowflake account with Cortex AI enabled.', exams: 'SnowPro Core, and SnowPro Advanced: Data Engineer for learners with production experience.', map: {x: 400, y: 212, w: 132, d: 112, h: 110}},
  databricks: {tone: '#FF7A59', status: 'design', lab: 'A Databricks workspace with Unity Catalog, Genie Agents and Agent Bricks.', exams: 'Data Engineer Associate and Generative AI Engineer Associate.', map: {x: 28, y: 388, w: 132, d: 120, h: 90}},
  sap: {tone: '#3D8BFF', status: 'design', lab: 'SAP BTP access for the cohort is being confirmed. Where a native tenant is not available, a lab runs as a clearly labelled contract replay.', exams: 'The track follows the ground covered by SAP’s Joule Studio Developer (C_JSD) and Generative AI Developer (C_AIG) certifications. No exam is promised until the lab environment is confirmed.', map: {x: 214, y: 396, w: 132, d: 112, h: 100}},
  'physical-ai': {tone: '#E05BD0', status: 'design', lab: 'The Robotics Lab in Gachibowli. Work is reported in three modes that are never mixed up: simulation, recorded data and supervised hardware.', exams: 'No vendor exam. This is not an industrial safety certification or a drone pilot licence.', map: {x: 400, y: 388, w: 132, d: 120, h: 70}},
};
const STATUS = {open: 'Admissions open', design: 'Programme design preview'};
const DESIGN_NOTE = 'Programme design preview. Training access, fees, faculty and batch timetable are to be confirmed.';
const STAGES = [
  {n: 1, name: 'Foundations', gate: 'A signed use-case brief and a tested service'},
  {n: 2, name: 'Platform', gate: 'Loop 1 evidence pack accepted'},
  {n: 3, name: 'Agentic build', gate: 'The agent passes its regression suite, including every authorization test'},
  {n: 4, name: 'Trust and operations', gate: 'Loop 2 evidence pack accepted, with a rehearsed rollback'},
  {n: 5, name: 'Residency', gate: 'Panel defence and an unseen practical'},
];

const data = JSON.parse(await readFile(resolve(root, 'data/fde-syllabus.json'), 'utf8'));
const courses = data.courses.map((c) => ({...c, ...PUBLIC[c.slug], lead: c.lead.replace(/\s*There is no charter[^.]*\./, ''), loops: c.loops.map((l) => ({...l, brief: l.brief.replace(', from the charter', '')}))}));
const coreByStage = {1: ['C1', 'C2', 'C3', 'C4'], 2: ['C5', 'C6'], 3: ['C7', 'C8'], 4: ['C9', 'C10']};

function moduleCard(m, label, kind) {
  return `<article class="fx-mod" data-kind="${kind}"><header><span class="fx-mod-n">${e(label)}</span><h4>${e(m.title)}</h4></header><div class="fx-mod-grid"><div><span class="fx-k">You learn</span><ul>${m.topics.map((t) => `<li>${e(t)}</li>`).join('')}</ul></div><div><span class="fx-k">You build</span><p>${e(m.lab)}</p></div><div><span class="fx-k">You hand over</span><p>${e(m.evidence)}</p></div></div>${m.tools || m.maps ? `<div class="fx-mod-tools">${m.tools ? `<span class="fx-k">Tools</span><ul class="fx-chips">${m.tools.map((t) => `<li>${e(t)}</li>`).join('')}</ul>` : ''}${m.maps ? `<p class="fx-maps"><span>Exam area</span>${e(m.maps)}</p>` : ''}</div>` : ''}</article>`;
}

function coursePanel(c, i, own = false) {
  const usesCore = c.slug !== 'flagship';
  const stageBlocks = STAGES.map((s) => {
    const own = c.stages.find((x) => x.n === s.n);
    const core = usesCore ? data.core.filter((m) => (coreByStage[s.n] || []).includes(m.id)) : [];
    let body = '';
    if (s.n === 5) {
      const solo = c.loops[2];
      body = `<article class="fx-mod fx-mod-res" data-kind="residency"><header><span class="fx-mod-n">Loop 3</span><h4>The solo engagement</h4></header><div class="fx-mod-grid"><div><span class="fx-k">The brief</span><p>${e(solo.brief)}</p></div><div><span class="fx-k">You work as</span><p>The single named forward deployed engineer, from kickoff to handoff.</p></div><div><span class="fx-k">You hand over</span><p>A versioned implementation, an evaluation set, a baseline-to-pilot scorecard and a runbook with monitoring and rollback.</p></div></div></article>`;
    } else {
      body = core.map((m) => moduleCard(m, m.id, 'core')).join('') + (own ? own.modules.map((m) => moduleCard(m, (usesCore ? 'P' : 'M') + pad(m.n), 'track')).join('') : '');
    }
    const stageName = own && s.n !== 5 ? own.name : s.name;
    return `<section class="fx-stage" data-stage="${s.n}"><div class="fx-stage-head"><span class="fx-stage-n">Stage ${s.n}</span><h3>${e(stageName)}</h3><p class="fx-gate"><span>Gate</span>${e(s.gate)}</p></div><div class="fx-mods">${body}</div></section>`;
  }).join('');
  const loops = c.loops.map((l, k) => `<li><span class="fx-loop-n">Loop ${k + 1}</span><strong>${e(['Guided', 'Pod', 'Solo'][k])}</strong><p>${e(l.brief)}</p><p class="fx-score"><span>Scorecard</span>${e(l.scorecard)}</p></li>`).join('');
  const cta = own || !c.route ? '' : `<a class="fx-btn fx-btn-light" href="${c.route}.html">Open the ${e(c.name)} page</a>`;
  return `<div class="fx-course${i === 0 ? ' is-active' : ''}" id="track-${c.slug}" data-course="${c.slug}" style="--tone:${c.tone}" role="tabpanel" aria-labelledby="tab-${c.slug}">
<div class="fx-course-top"><div><p class="fx-eyebrow"><span class="fx-dot"></span>${e(c.dept)} · ${e(c.stack)}</p><h3 class="fx-course-name">${e(c.name)}</h3><p class="fx-lead">${e(c.lead)}</p>${c.status === 'design' ? `<p class="fx-note">${DESIGN_NOTE}</p>` : ''}</div><div class="fx-outcomes"><span class="fx-k">A graduate can do this alone, on a brief they have not seen</span><ul>${c.outcomes.map((o) => `<li>${e(o)}</li>`).join('')}</ul></div></div>
<div class="fx-stages">${stageBlocks}</div>
<div class="fx-course-foot"><div class="fx-loops"><h4>Three engagements, one evidence pack each</h4><ol>${loops}</ol></div><div class="fx-facts"><div><span class="fx-k">Lab</span><p>${e(c.lab)}</p></div><div><span class="fx-k">Exams</span><p>${e(c.exams)}</p></div>${c.bench ? `<div><span class="fx-k">Checked against</span><p>${e(c.bench)}</p></div>` : ''}<div><span class="fx-k">Assessment</span><p>Labs, practical checkpoints, the capstone and an individual defence. The final gate is a timed practical on a case you have not seen.</p></div>${cta}</div></div>
</div>`;
}

const buildings = courses.map((c, i) => `<div role="button" tabindex="0" class="fx-b${i === 0 ? ' is-active' : ''}" data-course="${c.slug}" style="--x:${c.map.x}px;--y:${c.map.y}px;--w:${c.map.w}px;--d:${c.map.d}px;--h:${c.map.h}px;--tone:${c.tone}" aria-label="${e(c.dept)}: ${e(c.name)}"><i class="fx-f fx-top"></i><i class="fx-f fx-front"></i><i class="fx-f fx-left"></i><i class="fx-f fx-right"></i><span class="fx-tag">${e(c.dept)}</span></div>`).join('');
const mapCards = courses.map((c, i) => `<div class="fx-map-card${i === 0 ? ' is-active' : ''}" data-course="${c.slug}" style="--tone:${c.tone}"><p class="fx-eyebrow"><span class="fx-dot"></span>${e(c.dept)} · ${e(STATUS[c.status])}</p><h3>${e(c.name)}</h3><p class="fx-map-stack">${e(c.stack)}</p><p class="fx-map-brief"><span class="fx-k">Your first brief</span>${e(c.loops[0].brief)}</p><a class="fx-btn fx-btn-tone" href="#track-${c.slug}" data-open-course="${c.slug}">Read this syllabus</a></div>`).join('');
const tabs = courses.map((c, i) => `<button type="button" role="tab" id="tab-${c.slug}" class="fx-tab${i === 0 ? ' is-active' : ''}" aria-selected="${i === 0}" aria-controls="track-${c.slug}" data-course="${c.slug}" style="--tone:${c.tone}"><span class="fx-dot"></span>${e(c.name)}</button>`).join('');
const moduleCount = courses.reduce((n, c) => n + c.stages.reduce((k, s) => k + s.modules.length, 0), 0) + data.core.length;

const title = 'FDE Syllabus: Nine Forward Deployed Engineer Tracks';
const description = 'Try a forward deployed engineer’s job in three taps, walk the Kaveri Group client map, and read the stage-by-stage syllabus for nine FDE tracks.';
const url = 'https://www.edifynuva.com/fde-syllabus';
const ld = {'@context': 'https://schema.org', '@graph': [
  {'@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: 'en', dateModified: data.asOf, isPartOf: {'@id': 'https://www.edifynuva.com/#website'}, publisher: {'@id': 'https://www.edifynuva.com/#organization'}},
  {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.edifynuva.com/'}, {'@type': 'ListItem', position: 2, name: 'FDE syllabus', item: url}]},
]};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${e(description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0E0A14">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Edify Nuva"><meta property="og:locale" content="en_IN">
<meta property="og:title" content="${title}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://www.edifynuva.com/images/og-cover.webp">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${e(description)}"><meta name="twitter:image" content="https://www.edifynuva.com/images/og-cover.webp">
<link rel="icon" href="images/favicon.webp">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;600&display=swap">
<link rel="stylesheet" href="/css/site-header.css?v=20260918-program-roles-v1">
<link rel="stylesheet" href="/css/fde-syllabus.css?v=${VERSION}">
<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script>
</head>
<body class="fx-page" data-active="programs">
<de-resource-header></de-resource-header>
<main id="main-content" class="fx">

<section class="fx-hero" id="brief" aria-labelledby="fx-h1">
<canvas class="fx-field" aria-hidden="true"></canvas>
<div class="fx-wrap fx-hero-grid">
<div class="fx-hero-copy">
<p class="fx-eyebrow"><span class="fx-dot fx-pulse"></span>Forward deployed engineering, taught as a deployment</p>
<h1 id="fx-h1">Don’t read about the job. <em>Do it.</em></h1>
<p class="fx-sub">A forward deployed engineer goes inside a company, builds the AI that fixes a real problem, and stays until people use it. A brief is waiting for you. It takes three decisions.</p>
<div class="fx-hero-cta"><a class="fx-btn fx-btn-ghost" href="#syllabus">Skip to the syllabus</a></div>
<ul class="fx-hero-facts"><li><strong>${courses.length}</strong> tracks</li><li><strong>${moduleCount}</strong> modules</li><li><strong>3</strong> engagements per track</li><li><strong>0</strong> placement promises</li></ul>
</div>
<div class="fx-brief" id="fx-brief-card" data-step="0">
<div class="fx-brief-bar"><span></span><span></span><span></span><b>brief / kaveri-hospitals / support-queue</b><i>Simulated client</i></div>
<div class="fx-brief-msg"><div class="fx-avatar" aria-hidden="true">KH</div><div><strong>Head of Operations, Kaveri Hospitals</strong><p>Three people sort our support queue by hand every morning. Tickets wait for hours. We have been told AI can fix it. Can you?</p></div></div>
<ol class="fx-steps" aria-label="Your three decisions"><li data-s="1">Ask</li><li data-s="2">Build</li><li data-s="3">Ship</li></ol>
<div class="fx-q" data-q="1"><p class="fx-q-title">1. Your first question to the client</p>
<button type="button" data-ok="0" data-say="An engineer’s reflex. The model is the last thing to pick, once you know the problem.">Which model do you want us to use?</button>
<button type="button" data-ok="1" data-say="That is discovery. You now know who loses time, which systems hold the truth and how the client will judge the result.">Who loses time today, and what would make this a win for you?</button>
<button type="button" data-ok="0" data-say="Access comes after scope, and only as much as the work needs.">Can I have admin access to every system?</button></div>
<div class="fx-q" data-q="2" hidden><p class="fx-q-title">2. What you build first</p>
<button type="button" data-ok="0" data-say="Too wide to test and too wide to trust. Nobody can say when it is done.">A chatbot that every team can ask anything</button>
<button type="button" data-ok="1" data-say="One workflow, a clear success measure, and a person in the loop where it matters.">An agent that routes each ticket with a reason, and hands edge cases to a person</button>
<button type="button" data-ok="0" data-say="Useful later. It reports the problem and leaves three people sorting the queue.">A dashboard of ticket volumes</button></div>
<div class="fx-q" data-q="3" hidden><p class="fx-q-title">3. Before it goes live</p>
<button type="button" data-ok="0" data-say="A demo is not evidence. The first wrong routing will cost you the client’s trust.">Launch to every team on Monday</button>
<button type="button" data-ok="1" data-say="Evidence first, least privilege, a small pilot and a way back. That is how it survives production.">Test it on past tickets, keep its tools read-only, pilot with one team, rehearse the rollback</button>
<button type="button" data-ok="0" data-say="The queue is still sorted by hand, and the model you waited for will need the same tests.">Wait six months for a better model</button></div>
<p class="fx-say" aria-live="polite"></p>
<div class="fx-done" hidden><div class="fx-pipe" aria-hidden="true"><span>Discover</span><span>Build</span><span>Evaluate</span><span>Deploy</span></div><p class="fx-done-score"></p><p class="fx-done-h">You just did a forward deployed engineer’s job.</p><p class="fx-done-p">Scope with the business. Build the agent. Prove it. Stay until it works. Every track below teaches that, on one platform, three times over.</p><div class="fx-hero-cta"><a class="fx-btn fx-btn-grad" href="#map">Choose where to deploy</a><button type="button" class="fx-btn fx-btn-ghost" data-brief-reset="1">Run it again</button></div></div>
</div>
</div>
</section>

<section class="fx-role" aria-labelledby="fx-role-h">
<div class="fx-wrap">
<p class="fx-eyebrow fx-ink"><span class="fx-dot"></span>The role in one line</p>
<h2 id="fx-role-h">Sit with the business. Build the agent. <em>Stay until it works.</em></h2>
<div class="fx-two">
<article class="fx-room"><span class="fx-k">The client room</span><h3>Half consultant</h3><ul><li>Who loses time today?</li><li>Which systems hold the truth?</li><li>What would make this a win?</li><li>Who approves the launch, and who owns it afterwards?</li></ul></article>
<div class="fx-seam" aria-hidden="true"><span>one person</span></div>
<article class="fx-code"><span class="fx-k">The build</span><h3>Half engineer</h3><pre><code>triage = Agent(
  tools=[tickets.search, kb.lookup],
  instructions=open("triage.md").read(),
)
evals.run(
  past_tickets,
  must_pass=["routing", "no_disclosure"],
)
release(pilot="one team", rollback=True)</code></pre></article>
</div>
</div>
</section>

<section class="fx-map" id="map" aria-labelledby="fx-map-h">
<div class="fx-wrap">
<p class="fx-eyebrow"><span class="fx-dot"></span>Kaveri Group · the client every learner works for</p>
<h2 id="fx-map-h">One client. <em>Nine places to deploy.</em></h2>
<p class="fx-sub">Kaveri Group is a simulated company with a hospital chain, a manufacturer, a retailer and a services arm. Each department runs on a different platform, and each one is a track. Pick a building, or drag to turn the campus.</p>
<div class="fx-map-grid">
<div class="fx-scene" style="--rz:-34deg"><div class="fx-plane"><div class="fx-ground"></div>${buildings}</div><p class="fx-hint">Drag to turn the campus</p></div>
<div class="fx-map-side"><div class="fx-map-cards" aria-live="polite">${mapCards}</div></div>
</div>
</div>
</section>

<section class="fx-run" aria-labelledby="fx-run-h">
<div class="fx-wrap">
<p class="fx-eyebrow fx-ink"><span class="fx-dot"></span>How every track runs</p>
<h2 id="fx-run-h">Five stages. Four gates. <em>Progress is earned, not scheduled.</em></h2>
<ol class="fx-rail">${STAGES.map((s) => `<li><span class="fx-rail-n">${pad(s.n)}</span><strong>${e(s.name)}</strong><p><span>Gate</span>${e(s.gate)}</p></li>`).join('')}</ol>
<div class="fx-loop-cards">
<article><span class="fx-loop-n">Loop 1</span><h3>Guided</h3><p>You run a complete engagement with a tutor beside you, on a worked brief such as case-status self-service.</p></article>
<article><span class="fx-loop-n">Loop 2</span><h3>Pod</h3><p>A pod of four takes a larger Kaveri Group engagement. The requirements change in the second sprint, as they do on the job.</p></article>
<article><span class="fx-loop-n">Loop 3</span><h3>Solo</h3><p>You are the single named engineer on a brief you have not seen, and you defend it before a panel.</p></article>
</div>
<p class="fx-pack"><strong>Every loop ends with the same evidence pack:</strong> a versioned implementation, an evaluation set, a baseline-to-pilot scorecard, and a runbook with monitoring and rollback.</p>
</div>
</section>

<section class="fx-syl" id="syllabus" aria-labelledby="fx-syl-h">
<div class="fx-wrap">
<p class="fx-eyebrow"><span class="fx-dot"></span>The syllabus · platform facts checked 14 and 15 December 2026</p>
<h2 id="fx-syl-h">Every module ends in something <em>you hand over.</em></h2>
<p class="fx-sub">Each module opens with a client problem, runs a lab on the real platform, and closes with evidence that a reviewer signs off while playing the customer.</p>
<div class="fx-tabs" role="tablist" aria-label="Tracks">${tabs}</div>
<div class="fx-tools"><div class="fx-stagetabs" role="group" aria-label="Filter by stage"><button type="button" class="is-active" data-stage="all">All stages</button>${STAGES.map((s) => `<button type="button" data-stage="${s.n}">${s.n} · ${e(s.name)}</button>`).join('')}</div><label class="fx-search"><span class="fx-sr">Search modules</span><input type="search" placeholder="Search modules: MCP, evals, rollback…" autocomplete="off"></label></div>
<p class="fx-count" aria-live="polite"></p>
${courses.map(coursePanel).join('\n')}
</div>
</section>

<section class="fx-honest" aria-labelledby="fx-honest-h">
<div class="fx-wrap">
<h2 id="fx-honest-h">What this page will not tell you</h2>
<ul><li><strong>That a job is guaranteed.</strong> Edify Nuva does not guarantee an interview, offer, salary, employer or timeline.</li><li><strong>That an FDE certificate exists.</strong> No platform vendor issues one. The exams named here are the ones each track honestly prepares for.</li><li><strong>That every track is open.</strong> Six tracks are marked as design previews until training access, fees, faculty and timetable are confirmed.</li><li><strong>That the platforms stand still.</strong> Labs use generally available features, and every platform fact on this page carries the date it was checked.</li></ul>
</div>
</section>

<section class="fx-end" aria-labelledby="fx-end-h">
<div class="fx-wrap">
<h2 id="fx-end-h">Start with one conversation.</h2>
<p>Tell an advisor where you are starting from. They will map your background to a track, on campus in Gachibowli or live online.</p>
<div class="fx-hero-cta"><a class="fx-btn fx-btn-white" href="/contact.html">Talk to an advisor</a></div>
</div>
</section>

</main>
<de-resource-footer></de-resource-footer>
<script defer src="js/site-governance.js?v=20261001-chat-enabled-v2"></script>
<script defer src="js/resources.js?v=20260927-social-links"></script>
<script defer src="js/fde-syllabus.js?v=${VERSION}"></script>
</body>
</html>
`;
await writeFile(resolve(root, 'fde-syllabus.html'), html);
// ---------------------------------------------------------------------------
// Track pages: one themed page per track, plus the homepage blocks.
// The first five are the hero tracks; the homepage stage shows only those.
const TRACKS = {
  'physical-ai': {hero: true, file: 'fde-physical-ai', scene: 'robot', tone: '#FF2E88', tone2: '#00E5FF', bg: '#050507', label: 'Physical AI FDE', kicker: 'Robotics Lab · Gachibowli', h1: 'Take robots from a demo to <em>the factory floor.</em>', title: 'Physical AI FDE Track: Robots on the Factory Floor', description: 'The Physical AI forward deployed engineer track: ROS 2, simulation, robot learning, commissioning and fleet operations, in the Gachibowli Robotics Lab.'},
  flagship: {hero: true, file: 'fde-ai-engineer', scene: 'lattice', tone: '#8E7BFF', tone2: '#4F8BFF', bg: '#0B0916', label: 'Forward Deployed AI Engineer', kicker: 'Any stack · agents, MCP, evals', h1: 'Ship production AI on <em>any stack.</em>', title: 'Forward Deployed AI Engineer Track | Edify Nuva FDE', description: 'Learn to scope, build, evaluate and ship production AI agents on any stack, through three client engagements and a fourteen-module syllabus.'},
  salesforce: {hero: true, file: 'fde-salesforce', scene: 'cloud', tone: '#1B96FF', tone2: '#9BDCFF', bg: '#051326', label: 'Salesforce FDE', brand: 'salesforce', kicker: 'Agentforce · Data 360 · Agent Script', h1: 'Put agents into production on <em>Agentforce.</em>', title: 'Salesforce FDE Track: Agentforce in Production', description: 'Become a Salesforce forward deployed engineer: Agentforce, Agent Script, Data 360, testing and release, taught through three client engagements.'},
  servicenow: {hero: true, file: 'fde-servicenow', scene: 'rings', tone: '#62D84E', tone2: '#1FD1B2', bg: '#04130F', label: 'ServiceNow FDE', brand: 'servicenow', kicker: 'Workflow Studio · AI Agent Studio · Action Fabric', h1: 'Put AI to work inside <em>the workflow.</em>', title: 'ServiceNow FDE Track: AI Agents in the Workflow', description: 'Become a ServiceNow forward deployed engineer: Workflow Studio, AI Agent Studio, Action Fabric and governance, taught through three client engagements.'},
  workday: {hero: true, file: 'fde-workday', scene: 'arc', tone: '#F5A623', tone2: '#3D8BFF', bg: '#08122A', label: 'Workday FDE', brand: 'workday', kicker: 'HCM · Extend · Sana · governed agents', h1: 'Bring agents to <em>people, pay and time.</em>', title: 'Workday FDE Track: Agents for HR and Payroll', description: 'A Workday forward deployed engineer track in design: HCM configuration, Extend, Sana and governed agents, taught through three client engagements.'},
  sap: {file: 'fde-sap', scene: 'flow', tone: '#3D8BFF', tone2: '#F0AB00', bg: '#050B1E', label: 'SAP FDE', brand: 'sap', kicker: 'BTP · clean core · CAP · Joule', h1: 'Ship agents finance can trust, on <em>a clean core.</em>', title: 'SAP FDE Track: Agents on a Clean Core | Edify Nuva', description: 'An SAP forward deployed engineer track in design: BTP, clean-core extensions, CAP, Integration Suite and Joule agents, taught through three client engagements.'},
  snowflake: {file: 'fde-snowflake', scene: 'crystal', tone: '#29B5E8', tone2: '#C8F4FF', bg: '#04121C', asOf: '14 December 2026', label: 'Snowflake FDE', brand: 'snowflake', kicker: 'Pipelines · semantic views · Cortex agents', h1: 'Turn governed data into <em>answers people trust.</em>', title: 'Snowflake FDE Track: Governed Data to Cortex Agents', description: 'A Snowflake forward deployed engineer track in design: pipelines, semantic views, Cortex analytics and agents, taught through three client engagements.'},
  databricks: {file: 'fde-databricks', scene: 'bricks', tone: '#FF5A36', tone2: '#FFB38A', bg: '#140807', asOf: '14 December 2026', label: 'Databricks FDE', brand: 'databricks', kicker: 'Lakehouse · Unity Catalog · Agent Bricks', h1: 'Build the lakehouse, then <em>the agent on top.</em>', title: 'Databricks FDE Track: Lakehouse to Production Agents', description: 'A Databricks forward deployed engineer track in design: lakehouse pipelines, Unity Catalog, Genie and Agent Bricks, taught through three client engagements.'},
};
// A vendor logo is used only when its file is already in the repository.
// Pages use the copy under homepage/, which ships with the production build.
const brandLogo = (b) => ['svg', 'webp', 'png'].map((x) => `homepage/images/brands/${b}.${x}`).find((f) => existsSync(resolve(root, f)));
const tracks = Object.keys(TRACKS).map((slug) => { const t = TRACKS[slug]; return {...courses.find((c) => c.slug === slug), ...t, logo: t.brand ? brandLogo(t.brand) : ''}; });
const heroes = tracks.filter((t) => t.hero);
const more = tracks.filter((t) => !t.hero);
const themeCss = '/* Generated by scripts/build-fde-syllabus.mjs. Track themes. */\n' + tracks.map((h) => `[data-course="${h.slug}"]{--tone:${h.tone};--tone2:${h.tone2};--tbg:${h.bg}}`).join('\n') + '\n';
await writeFile(resolve(root, 'css/fde-themes.css'), themeCss);
const mark = (h) => h.logo ? `<span class="fx-logo"><img src="${h.logo}" alt="${e(h.label.replace(' FDE', ''))}" width="28" height="28" loading="lazy"></span>` : `<span class="fx-logo fx-logo-t" aria-hidden="true">${e(h.label.slice(0, 1))}</span>`;
const count = (h) => h.stages.reduce((n, s) => n + s.modules.length, 0) + (h.slug === 'flagship' ? 0 : data.core.length);
const others = (cur) => tracks.filter((h) => h.slug !== cur).map((h) => `<a class="fx-other" data-course="${h.slug}" href="/${h.file}.html">${mark(h)}<span><strong>${e(h.label)}</strong><em>${e(h.kicker)}</em></span><i aria-hidden="true">→</i></a>`).join('');

function trackPage(h) {
  const url = 'https://www.edifynuva.com/' + h.file;
  const ldt = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebPage', '@id': url + '#webpage', url, name: h.title, description: h.description, inLanguage: 'en', dateModified: data.asOf, isPartOf: {'@id': 'https://www.edifynuva.com/#website'}, publisher: {'@id': 'https://www.edifynuva.com/#organization'}},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.edifynuva.com/'}, {'@type': 'ListItem', position: 2, name: 'FDE syllabus', item: 'https://www.edifynuva.com/fde-syllabus'}, {'@type': 'ListItem', position: 3, name: h.label, item: url}]},
  ]};
  const first = h.loops[0];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(h.title)}</title>
<meta name="description" content="${e(h.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="${h.bg}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Edify Nuva"><meta property="og:locale" content="en_IN">
<meta property="og:title" content="${e(h.title)}"><meta property="og:description" content="${e(h.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://www.edifynuva.com/images/og-cover.webp">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(h.title)}"><meta name="twitter:description" content="${e(h.description)}"><meta name="twitter:image" content="https://www.edifynuva.com/images/og-cover.webp">
<link rel="icon" href="images/favicon.webp">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;600&display=swap">
<link rel="stylesheet" href="/css/site-header.css?v=20260918-program-roles-v1">
<link rel="stylesheet" href="/css/fde-syllabus.css?v=${VERSION}">
<link rel="stylesheet" href="/css/fde-themes.css?v=${VERSION}">
<script type="application/ld+json">${JSON.stringify(ldt).replaceAll('<', '\\u003c')}</script>
</head>
<body class="fx-page" data-active="programs">
<de-resource-header></de-resource-header>
<main id="main-content" class="fx fx-track" data-course="${h.slug}">

<section class="fx-thero" aria-labelledby="fx-h1">
<canvas class="fx-3d" data-scene="${h.scene}" aria-hidden="true"></canvas>
<div class="fx-wrap fx-thero-grid">
<div class="fx-thero-copy">
<p class="fx-chip">${mark(h)}<span>${e(h.label)}</span><b>${e(STATUS[h.status])}</b></p>
<h1 id="fx-h1">${h.h1}</h1>
<p class="fx-sub">${e(h.lead)}</p>
<div class="fx-hero-cta"><a class="fx-btn fx-btn-tone2" href="#syllabus">Read the syllabus</a><a class="fx-btn fx-btn-ghost" href="#first-brief">See your first brief</a></div>
<ul class="fx-hero-facts"><li><strong>${count(h)}</strong> modules</li><li><strong>5</strong> stages</li><li><strong>3</strong> client engagements</li></ul>
${h.status === 'design' ? `<p class="fx-note">${DESIGN_NOTE}</p>` : ''}
</div>
</div>
<p class="fx-scroll" aria-hidden="true">${e(h.kicker)}</p>
</section>

<section class="fx-first" id="first-brief" aria-labelledby="fx-first-h">
<div class="fx-wrap fx-first-grid">
<div><p class="fx-eyebrow"><span class="fx-dot"></span>Your first brief · ${e(h.dept)}, Kaveri Group</p><h2 id="fx-first-h">The work starts with <em>a client problem.</em></h2><p class="fx-first-brief">${e(first.brief)}</p><p class="fx-score fx-first-score"><span>Scorecard</span>${e(first.scorecard)}</p></div>
<div class="fx-outcomes"><span class="fx-k">A graduate can do this alone, on a brief they have not seen</span><ul>${h.outcomes.map((o) => `<li>${e(o)}</li>`).join('')}</ul></div>
</div>
</section>

<section class="fx-syl" id="syllabus" aria-labelledby="fx-syl-h">
<div class="fx-wrap">
<p class="fx-eyebrow"><span class="fx-dot"></span>The syllabus · platform facts checked ${h.asOf || '15 December 2026'}</p>
<h2 id="fx-syl-h">Every module ends in something <em>you hand over.</em></h2>
<div class="fx-tools"><div class="fx-stagetabs" role="group" aria-label="Filter by stage"><button type="button" class="is-active" data-stage="all">All stages</button>${STAGES.map((s) => `<button type="button" data-stage="${s.n}">${s.n} · ${e(s.name)}</button>`).join('')}</div><label class="fx-search"><span class="fx-sr">Search modules</span><input type="search" placeholder="Search modules: MCP, evals, rollback…" autocomplete="off"></label></div>
<p class="fx-count" aria-live="polite"></p>
${coursePanel(h, 0, true).replace('<div class="fx-course-top">', '<div class="fx-course-top" hidden>')}
</div>
</section>

<section class="fx-more" aria-labelledby="fx-more-h">
<div class="fx-wrap">
<p class="fx-eyebrow"><span class="fx-dot"></span>One method, many places to deploy it</p>
<h2 id="fx-more-h">The other <em>FDE tracks.</em></h2>
<div class="fx-others">${others(h.slug)}</div>
<p class="fx-more-note">Every other Edify Nuva course is in the <a href="/programs.html">programme catalogue</a>.</p>
</div>
</section>

<section class="fx-end" aria-labelledby="fx-end-h">
<div class="fx-wrap">
<h2 id="fx-end-h">Start with one conversation.</h2>
<p>Tell an advisor where you are starting from. Edify Nuva does not guarantee an interview, offer, salary, employer or timeline, and no platform vendor issues an FDE certificate.</p>
<div class="fx-hero-cta"><a class="fx-btn fx-btn-white" href="/contact.html">Talk to an advisor</a><a class="fx-btn fx-btn-ghost" href="/fde-syllabus.html">Compare all ${courses.length} tracks</a></div>
</div>
</section>

</main>
<de-resource-footer></de-resource-footer>
<script defer src="js/site-governance.js?v=20261001-chat-enabled-v2"></script>
<script defer src="js/resources.js?v=20260927-social-links"></script>
<script defer src="js/fde-syllabus.js?v=${VERSION}"></script>
<script type="module" src="js/fde-scenes.js?v=${VERSION}"></script>
</body>
</html>
`;
}
for (const h of tracks) await writeFile(resolve(root, h.file + '.html'), trackPage(h));

// ---------------------------------------------------------------------------
// Homepage blocks. No inline custom properties and no boolean attributes:
// the homepage is prerendered through the design runtime.
// {{cms:...}} markers become CMS field attributes in index.html only.
const ROLES = [
  {from: 'Software Engineer', does: 'Builds to a ticket', slug: 'flagship', l: ['#FF6A2B', '#3A1306'], r: ['#140A2E', '#C9B8FF', 'linear-gradient(90deg,#9db4ff,#d7b3ff 50%,#ff9ed2)'], gains: 'Owns one customer outcome, from discovery to handoff'},
  {from: 'Salesforce Admin', does: 'Configures orgs, flows and reports', slug: 'salesforce', l: ['#F1E4D3', '#2A1A10'], r: ['#0B5CAB', '#FFFFFF'], gains: 'Puts Agentforce agents into production and proves they work'},
  {from: 'ServiceNow Developer', does: 'Builds catalogue items and workflows', slug: 'servicenow', l: ['#111111', '#8F8F8F'], r: ['#62D84E', '#04130F'], gains: 'Puts governed AI agents inside the workflow'},
  {from: 'Workday Consultant', does: 'Configures HCM business processes', slug: 'workday', l: ['#FF4FA0', '#5A0B31'], r: ['#08122A', '#F5A623'], gains: 'Brings governed agents to people, pay and time'},
  {from: 'Automation Engineer', does: 'Programs one cell', slug: 'physical-ai', l: ['#FFD8A8', '#4A2508'], r: ['#050507', '#FF2E88', 'linear-gradient(90deg,#FF2E88,#00E5FF)'], gains: 'Takes robots from simulation to a commissioned floor'},
  {from: 'SAP Consultant', does: 'Configures modules and writes custom code', slug: 'sap', l: ['#2F5BFF', '#F2F5FF'], r: ['#FFD23F', '#0D1640'], gains: 'Extends on a clean core and ships agents finance can trust'},
  {from: 'Data Analyst', does: 'Builds dashboards', slug: 'snowflake', l: ['#C6FF3D', '#0F1400'], r: ['#04121C', '#29B5E8'], gains: 'Delivers governed metrics and natural-language analytics'},
  {from: 'Data Engineer', does: 'Builds pipelines', slug: 'databricks', l: ['#F3EEE6', '#1B1A18'], r: ['#FF5A36', '#1A0805'], gains: 'Delivers a lakehouse workflow and the agent on top of it'},
].map((r) => ({...r, track: tracks.find((t) => t.slug === r.slug)}));
// Each pair brings its own colours: l paints the familiar side, r the forward deployed side.
const pdRoles = e(JSON.stringify(ROLES.map((r) => ({from: r.from, to: r.track.label, href: '/' + r.track.file + '.html', l: r.l, r: r.r}))));
const totalModules = moduleCount;
const briefCard = html.slice(html.indexOf('<div class="fx-brief"'), html.indexOf('</div>\n</div>\n</section>\n\n<section class="fx-role"')).replaceAll(' hidden>', '>').replace('href="#map">Choose where to deploy', 'href="#deploy">Choose where to deploy');
const showTabs = heroes.map((h, i) => `<button type="button" class="fx-show-tab${i === 0 ? ' is-active' : ''}" data-show="${h.slug}" data-scene="${h.scene}" data-course="${h.slug}">${mark(h)}<span><strong>${e(h.label)}</strong><em>${e(h.dept)}</em></span></button>`).join('');
const showCards = heroes.map((h, i) => `<div class="fx-show-card${i === 0 ? ' is-active' : ''}" data-course="${h.slug}"><p class="fx-eyebrow"><span class="fx-dot"></span>${e(h.kicker)} · ${e(STATUS[h.status])}</p><h3>${h.h1}</h3><p class="fx-show-brief"><span class="fx-k">Your first brief</span>${e(h.loops[0].brief)}</p><a class="fx-btn fx-btn-tone2" href="/${h.file}.html">Open the ${e(h.label)} track</a></div>`).join('');
const moreRow = more.map((h) => `<a class="fx-other" data-course="${h.slug}" href="/${h.file}.html">${mark(h)}<span><strong>${e(h.label)}</strong><em>${e(h.kicker)}</em></span><i aria-hidden="true">→</i></a>`).join('');
const roleBlock = html.slice(html.indexOf('<section class="fx-role"'), html.indexOf('<section class="fx-map"'));
const runBlock = html.slice(html.indexOf('<section class="fx-run"'), html.indexOf('<section class="fx-syl"'));
const blocks = {
  hero: `<div class="fx"><section class="fx-pd" id="top" aria-labelledby="fx-h1" data-roles="${pdRoles}" data-logo="/images/logo.webp">
<div class="pd-layer pd-l" aria-hidden="true"><div class="pd-head"><p class="pd-eyebrow">Forward deployed engineering, taught as a deployment</p><p class="pd-h">Your next role is <em>Forward Deployed.</em></p></div><p class="pd-line"><span class="pd-stack"><i>The role you know</i><span class="pd-word" data-l="1">${e(ROLES[0].from)}</span></span></p><p class="pd-sum">A forward deployed engineer goes inside a company, builds the AI that fixes a real problem, and stays until people use it. Grab the tile and throw it.</p></div>
<div class="pd-layer pd-r"><div class="pd-head"><p class="pd-eyebrow"><span{{cms:hero.eyebrow:Plain Text}}>Forward deployed engineering, taught as a deployment</span></p><h1{{cms:hero.heading:Plain Text}} id="fx-h1" class="pd-h">Your next role is <em>Forward Deployed.</em></h1></div><p class="pd-line" aria-hidden="true"><span class="pd-stack"><i>The forward deployed role</i><span class="pd-word" data-r="1">Forward Deployed Engineer</span></span></p><p class="pd-sum"{{cms:hero.summary:Inline HTML}}>A forward deployed engineer goes inside a company, builds the AI that fixes a real problem, and stays until people use it. Grab the tile and throw it.</p></div>
<div class="pd-glow" aria-hidden="true"></div>
<a class="pd-hit" href="#roles" aria-label="See how each role maps to a forward deployed track"></a>
<div class="pd-shadow" aria-hidden="true"></div><svg class="pd-cord" aria-hidden="true"><line class="pd-c0"></line><line class="pd-c1"></line><circle r="3.6"></circle></svg><canvas class="pd-gl" aria-hidden="true"></canvas><span class="pd-grab" aria-hidden="true"></span>
<div class="pd-cta"><a{{cms:hero.primary_cta:Plain Text}} class="fx-btn pd-btn1" href="#brief">Take the brief</a><a{{cms:hero.secondary_cta:Plain Text}} class="fx-btn pd-btn2" href="#deploy">See the tracks</a></div>
</section></div>`,
  roles: `<div class="fx"><section class="fx-roles" id="roles" aria-labelledby="fx-roles-h"><div class="fx-wrap">
<p class="fx-eyebrow fx-ink"><span class="fx-dot"></span>The role map</p>
<h2 id="fx-roles-h">Same platform. <em>A different job.</em></h2>
<p class="fx-sub fx-sub-ink">A forward deployed engineer keeps the platform skill and takes on the parts that used to belong to other people: discovery, evaluation, release and handoff.</p>
<ol class="fx-rolemap">${ROLES.map((r) => `<li data-course="${r.slug}"><div class="fx-rm-from"><span class="fx-k">The role you know</span><strong>${e(r.from)}</strong><p>${e(r.does)}</p></div><span class="fx-rm-arrow" aria-hidden="true"></span><a class="fx-rm-to" href="/${r.track.file}.html">${mark(r.track)}<span class="fx-k">Forward deployed</span><strong>${e(r.track.label)}</strong><p>${e(r.gains)}</p></a></li>`).join('')}</ol>
<ul class="fx-stats"><li><strong data-count="${courses.length}">${courses.length}</strong><span>FDE tracks</span></li><li><strong data-count="${totalModules}">${totalModules}</strong><span>modules, each ending in something you hand over</span></li><li><strong data-count="3">3</strong><span>client engagements in every track</span></li><li><strong data-count="0">0</strong><span>placement promises</span></li></ul>
</div></section></div>`,
  brief: `<div class="fx"><section class="fx-briefsec" id="brief" aria-labelledby="fx-brief-h"><canvas class="fx-field" aria-hidden="true"></canvas><div class="fx-wrap fx-hero-grid"><div class="fx-hero-copy"><p class="fx-eyebrow"><span class="fx-dot fx-pulse"></span>Try the job before you choose a track</p><h2 id="fx-brief-h">Don’t read about the job. <em>Do it.</em></h2><p class="fx-sub">A brief from a simulated client is waiting. It takes three decisions, and each one shows how a senior engineer would think.</p></div>${briefCard}</div></div></section></div>`,
  show: `<div class="fx"><section class="fx-show" id="deploy" data-course="${heroes[0].slug}" aria-labelledby="fx-show-h"><canvas class="fx-3d" data-scene="${heroes[0].scene}" aria-hidden="true"></canvas><div class="fx-wrap"><p class="fx-eyebrow"><span class="fx-dot"></span>Five hero tracks · one method</p><h2 id="fx-show-h">Choose where <em>you deploy.</em></h2><div class="fx-show-grid"><div class="fx-show-tabs">${showTabs}</div><div class="fx-show-cards">${showCards}</div></div><div class="fx-show-more"><span class="fx-k">More platform tracks</span><div class="fx-others">${moreRow}</div></div></div></section></div>`,
  role: `<div class="fx">${roleBlock}</div>`,
  run: `<div class="fx">${runBlock}</div>`,
  founder: `<div class="fx"><section class="fx-crew" id="founder" aria-labelledby="fx-crew-h"><div class="fx-wrap"><div class="cw">
<div class="cw-bar"><span class="cw-path">edify-nuva / founder</span><span class="cw-status">Built by 24 agents</span><button type="button" class="cw-toggle" data-crew-toggle="1" aria-pressed="false">Pause</button></div>
<div class="cw-stage"><div class="cw-guides" aria-hidden="true"></div>
<div class="cw-copy"><p class="cw-hello">Founder, Edify Nuva</p><h2 id="fx-crew-h" class="cw-name">Mani Kona.</h2><p class="cw-role">Enterprise AI architect</p><p class="cw-bio">Manikanta Kona founded Edify Nuva after 15 years in enterprise platform architecture, leading rollouts for Fortune-500 banks, telcos and insurers. Most recently he architected production agent deployments that replaced traditional triage tiers with governed, autonomous case handling.</p><div class="cw-vision"><span class="fx-k">The vision</span><p>Train engineers who can walk into a company, own one real problem and leave working AI behind, with evidence a hiring manager can open.</p></div></div>
<figure class="cw-photo"><img src="images/founder-mani-kona.webp" alt="Manikanta Kona, founder of Edify Nuva" width="760" height="900" loading="lazy"><span class="cw-scan" aria-hidden="true"></span><figcaption>mani-kona.portrait · 760 × 900</figcaption></figure>
<aside class="cw-inspector" aria-label="In numbers"><span class="fx-k">Inspector</span><dl><div><dt>Years in enterprise platforms</dt><dd data-count="15">15</dd></div><div><dt>FDE tracks designed</dt><dd data-count="${courses.length}">${courses.length}</dd></div><div><dt>Client engagements per track</dt><dd data-count="3">3</dd></div></dl><p class="cw-loc"><span class="fx-dot"></span>Gachibowli, Hyderabad</p></aside>
</div></div></div></section></div>`,
  corner: `<div class="fx"><section class="fx-corner" aria-labelledby="fx-corner-h"><div class="fx-wrap"><p class="fx-eyebrow fx-ink"><span class="fx-dot"></span>Everything else at Edify Nuva</p><h2 id="fx-corner-h">Not here for FDE? <em>The catalogue is one click away.</em></h2><div class="fx-corner-grid"><a href="/programs.html"><strong>All programmes</strong><span>AI and data, application stack, Salesforce, ServiceNow and SAP courses</span><i aria-hidden="true">→</i></a><a href="/fde-syllabus.html"><strong>All ${courses.length} FDE tracks, side by side</strong><span>The client map and the full stage-by-stage syllabus, including Microsoft Fabric</span><i aria-hidden="true">→</i></a><a href="/fde-hub.html"><strong>FDE Hub</strong><span>The role, skills, pay, interview questions and a 90-day roadmap</span><i aria-hidden="true">→</i></a></div></div></section></div>`,
};
await writeFile(resolve(root, 'dev-home/fde-home-blocks.json'), JSON.stringify(blocks, null, 1) + '\n');
console.log(`Built ${tracks.length} track pages, css/fde-themes.css and the homepage blocks.`);
console.log(`Built fde-syllabus.html: ${courses.length} tracks, ${moduleCount} modules, ${(html.length / 1024).toFixed(0)} KB.`);
