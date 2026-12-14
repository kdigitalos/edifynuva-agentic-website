// Builds /fde-syllabus (the deployment experience and the full FDE syllabus)
// from data/fde-syllabus.json. Run: node scripts/build-fde-syllabus.mjs
// The page is static HTML first; js/fde-syllabus.js only enhances it.
import {readFile, writeFile} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = '20261214-fde-syllabus-v2';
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
  'physical-ai': {tone: '#E05BD0', status: 'design', lab: 'The Robotics Lab in Gachibowli. Work is reported in three modes that are never mixed up: simulation, recorded data and supervised hardware.', exams: 'No vendor exam. This is not an industrial safety certification or a drone pilot licence.', map: {x: 232, y: 396, w: 300, d: 112, h: 58}},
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
const courses = data.courses.map((c) => ({...c, ...PUBLIC[c.slug], lead: c.lead.replace(/\s*There is no charter[^.]*\./, '')}));
const coreByStage = {1: ['C1', 'C2', 'C3', 'C4'], 2: ['C5', 'C6'], 3: ['C7', 'C8'], 4: ['C9', 'C10']};

function moduleCard(m, label, kind) {
  return `<article class="fx-mod" data-kind="${kind}"><header><span class="fx-mod-n">${e(label)}</span><h4>${e(m.title)}</h4></header><div class="fx-mod-grid"><div><span class="fx-k">You learn</span><ul>${m.topics.map((t) => `<li>${e(t)}</li>`).join('')}</ul></div><div><span class="fx-k">You build</span><p>${e(m.lab)}</p></div><div><span class="fx-k">You hand over</span><p>${e(m.evidence)}</p></div></div></article>`;
}

function coursePanel(c, i) {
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
  const cta = c.route ? `<a class="fx-btn fx-btn-light" href="${c.route}">Open the ${e(c.name)} page</a>` : `<a class="fx-btn fx-btn-light" href="/contact">Ask about ${e(c.name)}</a>`;
  return `<div class="fx-course${i === 0 ? ' is-active' : ''}" id="track-${c.slug}" data-course="${c.slug}" style="--tone:${c.tone}" role="tabpanel" aria-labelledby="tab-${c.slug}">
<div class="fx-course-top"><div><p class="fx-eyebrow"><span class="fx-dot"></span>${e(c.dept)} · ${e(c.stack)}</p><h3 class="fx-course-name">${e(c.name)}</h3><p class="fx-lead">${e(c.lead)}</p>${c.status === 'design' ? `<p class="fx-note">${DESIGN_NOTE}</p>` : ''}</div><div class="fx-outcomes"><span class="fx-k">A graduate can do this alone, on a brief they have not seen</span><ul>${c.outcomes.map((o) => `<li>${e(o)}</li>`).join('')}</ul></div></div>
<div class="fx-stages">${stageBlocks}</div>
<div class="fx-course-foot"><div class="fx-loops"><h4>Three engagements, one evidence pack each</h4><ol>${loops}</ol></div><div class="fx-facts"><div><span class="fx-k">Lab</span><p>${e(c.lab)}</p></div><div><span class="fx-k">Exams</span><p>${e(c.exams)}</p></div><div><span class="fx-k">Assessment</span><p>Labs, practical checkpoints, the capstone and an individual defence. The final gate is a timed practical on a case you have not seen.</p></div>${cta}</div></div>
</div>`;
}

const buildings = courses.map((c, i) => `<div role="button" tabindex="0" class="fx-b${i === 0 ? ' is-active' : ''}" data-course="${c.slug}" style="--x:${c.map.x}px;--y:${c.map.y}px;--w:${c.map.w}px;--d:${c.map.d}px;--h:${c.map.h}px;--tone:${c.tone}" aria-label="${e(c.dept)}: ${e(c.name)}"><i class="fx-f fx-top"></i><i class="fx-f fx-front"></i><i class="fx-f fx-left"></i><i class="fx-f fx-right"></i><span class="fx-tag">${e(c.dept)}</span></div>`).join('');
const mapList = courses.map((c, i) => `<li><button type="button" class="fx-map-item${i === 0 ? ' is-active' : ''}" data-course="${c.slug}" style="--tone:${c.tone}"><span class="fx-dot"></span><span><strong>${e(c.dept)}</strong><em>${e(c.name)}</em></span></button></li>`).join('');
const mapCards = courses.map((c, i) => `<div class="fx-map-card${i === 0 ? ' is-active' : ''}" data-course="${c.slug}" style="--tone:${c.tone}"><p class="fx-eyebrow"><span class="fx-dot"></span>${e(c.dept)} · ${e(STATUS[c.status])}</p><h3>${e(c.name)}</h3><p class="fx-map-stack">${e(c.stack)}</p><p class="fx-map-brief"><span class="fx-k">Your first brief</span>${e(c.loops[0].brief)}</p><a class="fx-btn fx-btn-tone" href="#track-${c.slug}" data-open-course="${c.slug}">Read this syllabus</a></div>`).join('');
const tabs = courses.map((c, i) => `<button type="button" role="tab" id="tab-${c.slug}" class="fx-tab${i === 0 ? ' is-active' : ''}" aria-selected="${i === 0}" aria-controls="track-${c.slug}" data-course="${c.slug}" style="--tone:${c.tone}"><span class="fx-dot"></span>${e(c.name)}</button>`).join('');
const moduleCount = courses.reduce((n, c) => n + c.stages.reduce((k, s) => k + s.modules.length, 0), 0) + data.core.length;

const title = 'FDE Syllabus: Eight Forward Deployed Engineer Tracks';
const description = 'Try a forward deployed engineer’s job in three taps, walk the Kaveri Group client map, and read the stage-by-stage syllabus for eight FDE tracks.';
const url = 'https://www.edifynuva.com/fde-syllabus';
const ld = {'@context': 'https://schema.org', '@graph': [
  {'@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: 'en', dateModified: data.asOf, isPartOf: {'@id': 'https://www.edifynuva.com/#website'}, publisher: {'@id': 'https://www.edifynuva.com/#organization'}},
  {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.edifynuva.com/'}, {'@type': 'ListItem', position: 2, name: 'FDE syllabus', item: url}]},
]};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<base href="/"><meta charset="utf-8">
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
<link rel="stylesheet" href="/dev-home/fonts.css">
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
<div class="fx-hero-cta"><a class="fx-btn fx-btn-grad" href="#fx-brief-card">Take the brief</a><a class="fx-btn fx-btn-ghost" href="#syllabus">Skip to the syllabus</a></div>
<ul class="fx-hero-facts"><li><strong>8</strong> tracks</li><li><strong>${moduleCount}</strong> modules</li><li><strong>3</strong> engagements per track</li><li><strong>0</strong> placement promises</li></ul>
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
<div class="fx-done" hidden><div class="fx-pipe" aria-hidden="true"><span>Discover</span><span>Build</span><span>Evaluate</span><span>Deploy</span></div><p class="fx-done-score"></p><p class="fx-done-h">You just did a forward deployed engineer’s job.</p><p class="fx-done-p">Scope with the business. Build the agent. Prove it. Stay until it works. Every track below teaches that, on one platform, three times over.</p><div class="fx-hero-cta"><a class="fx-btn fx-btn-grad" href="#map">Choose where to deploy</a><button type="button" class="fx-btn fx-btn-ghost" data-brief-reset>Run it again</button></div></div>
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
<h2 id="fx-map-h">One client. <em>Eight places to deploy.</em></h2>
<p class="fx-sub">Kaveri Group is a simulated company with a hospital chain, a manufacturer, a retailer and a services arm. Each department runs on a different platform, and each one is a track. Pick a building.</p>
<div class="fx-map-grid">
<div class="fx-scene" style="--rz:-34deg"><div class="fx-plane"><div class="fx-ground"></div>${buildings}</div><p class="fx-hint">Drag to turn the campus</p></div>
<div class="fx-map-side"><ul class="fx-map-list">${mapList}</ul><div class="fx-map-cards" aria-live="polite">${mapCards}</div></div>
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
<p class="fx-eyebrow"><span class="fx-dot"></span>The syllabus · platform facts checked 14 December 2026</p>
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
<ul><li><strong>That a job is guaranteed.</strong> Edify Nuva does not guarantee an interview, offer, salary, employer or timeline.</li><li><strong>That an FDE certificate exists.</strong> No platform vendor issues one. The exams named here are the ones each track honestly prepares for.</li><li><strong>That every track is open.</strong> Five tracks are marked as design previews until training access, fees, faculty and timetable are confirmed.</li><li><strong>That the platforms stand still.</strong> Labs use generally available features, and every platform fact on this page carries the date it was checked.</li></ul>
</div>
</section>

<section class="fx-end" aria-labelledby="fx-end-h">
<div class="fx-wrap">
<h2 id="fx-end-h">Start with one conversation.</h2>
<p>Tell an advisor where you are starting from. They will map your background to a track, on campus in Gachibowli or live online.</p>
<div class="fx-hero-cta"><a class="fx-btn fx-btn-white" href="/contact">Talk to an advisor</a><a class="fx-btn fx-btn-ghost" href="https://wa.me/919515175554">WhatsApp us</a><a class="fx-btn fx-btn-ghost" href="tel:+919963471616">Call +91 99634 71616</a></div>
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
console.log(`Built fde-syllabus.html: ${courses.length} tracks, ${moduleCount} modules, ${(html.length / 1024).toFixed(0)} KB.`);
