import {JSDOM} from 'jsdom';
import React from 'react';
import {renderToString} from 'react-dom/server';

// Adapt the reviewed design runtime at build time; leave its vendored source intact.
// Both the server render and browser hydration use this identical adapter.
export function hydrationRuntime(source){
 const replace=(a,b)=>{if(!source.includes(a))throw new Error('Design runtime changed: adapter must be reviewed.');source=source.replace(a,b);};
 replace('const dc = doc.querySelector("x-dc");\n    if (!dc) return null;', 'const state = doc.getElementById("de-prerender-state");\n    if (state) return JSON.parse(state.textContent);\n    const dc = doc.querySelector("x-dc");\n    if (!dc) return null;');
 replace('runtime.adoptParsed(rootName, parsed);', 'runtime.adoptParsed(rootName, parsed);\n    for (const item of parsed.imports || []) { runtime.markFetched(item.name); runtime.adoptParsed(item.name, item); }');
 replace('if (!window.__resources) {', 'if (!window.__resources && !doc.getElementById("de-prerender-state")) {');
 replace('const dc = doc.querySelector("x-dc");\n    const hostEl = doc.createElement("div");\n    hostEl.id = "dc-root";\n    dc.replaceWith(hostEl);', 'const dc = doc.querySelector("x-dc");\n    const existing = doc.getElementById("dc-root");\n    const hostEl = existing || doc.createElement("div");\n    hostEl.id = "dc-root";\n    if (dc) dc.replaceWith(hostEl);');
 replace('if (ReactDOM.createRoot)\n      ReactDOM.createRoot(hostEl).render(h(StandaloneRoot));', 'if (existing && ReactDOM.hydrateRoot)\n      ReactDOM.hydrateRoot(hostEl, h(StandaloneRoot));\n    else if (ReactDOM.createRoot)\n      ReactDOM.createRoot(hostEl).render(h(StandaloneRoot));');
 replace('return h(realTag, props, ...renderDeckKids(kids, kidKeys, vals, ctx));', `for (const [from, to] of Object.entries({"stroke-width":"strokeWidth","stroke-linecap":"strokeLinecap","stroke-linejoin":"strokeLinejoin",autocomplete:"autoComplete",maxlength:"maxLength"})) {
        if (from in props) { props[to] = props[from]; delete props[from]; }
      }
      if (props.style && /url\\(/.test(props.style.backgroundImage || "")) {
        props.style = {...props.style, "--de-bg": props.style.backgroundImage.replace(/url\\(\\s*(['"]?)dev-home\\//g, "url($1/dev-home/")};
        delete props.style.backgroundImage;
        props["data-de-background"] = "";
      }
      if (realTag === "img") {
        props.loading = "lazy"; props.decoding = "async";
        if (typeof props.style?.width === "number" && typeof props.style?.height === "number") { props.width = props.style.width; props.height = props.style.height; }
      }
      return h(realTag, props, ...renderDeckKids(kids, kidKeys, vals, ctx));`);
 replace('function StandaloneRoot() {', 'function StandaloneRoot() {\n      React.useEffect(() => { window.__deDesignHydrated = true; document.dispatchEvent(new Event("de:design-hydrated")); }, []);');
 return source;
}

export function prepareDesign(html,seed={}){
 const dom=new JSDOM(html),doc=dom.window.document;
 const script=doc.querySelector('script[data-dc-script]');
 let js=script.textContent;
 // One deterministic initial state is shared by build and browser; no whole-page
 // timers or refetch of content already delivered with the page.
 js=js.replace(/state = (\{[^\n]+?\});/,(_,state)=>'state = {...'+state+', ...'+JSON.stringify({now:1791936000000,spot:0,...seed})+'};');
 js=js.replace(/componentDidMount\(\) \{[\s\S]*?\n  componentDidUpdate/, 'componentDidMount() {}\n  componentDidUpdate');
 js=js.replace(/componentDidMount\(\) \{[^\n]*\}/,'componentDidMount() {}');
 js=js.replace(/componentDidUpdate\(prev\) \{[\s\S]*?\n  \}/,'componentDidUpdate() {}');
 js=js.replace('hasSalary: !!c.salary,','hasSalary: !!c.salary && !c.salary.draft,');
 js=js.replace(': HOME_FAQS;', ': HOME_FAQS.filter(f => !/earn|salary/i.test(f.q));');
 // Keep the full repeating logo track: half of it must cover wide viewports
 // throughout the animation, including the reverse row and loop boundary.
 js=js.replace("src: x.f, alt: '', style:","src: x.f, alt: '', width: 28, height: 28, loading: 'lazy', decoding: 'async', style:");
 const tpl=doc.querySelector('x-dc');
 if(!seed.c)tpl.querySelectorAll('main [style-hover]').forEach(el=>el.removeAttribute('style-hover'));
 tpl.querySelectorAll('#curriculum [style-hover]').forEach(el=>el.removeAttribute('style-hover'));
 // Draft market figures stay out of public page text and the advisor corpus.
 if (!seed.c) tpl.querySelectorAll('[data-screen-label="Roles and salary"],[data-screen-label="Why now"]').forEach(el=>el.remove());
 tpl.querySelectorAll('helmet title,sc-helmet title').forEach(x=>x.remove());
 // Accordion panels stay in the HTML, with native hidden semantics, even when
 // collapsed. Crawlers and no-JS readers receive the full approved curriculum.
 for(const el of tpl.querySelectorAll('sc-if')){
  const expr=el.getAttribute('value');
  if(!/^\{\{ [smfp]\.open \}\}$/.test(expr||''))continue;
  const name=expr.slice(3,-3);const panel=doc.createElement('div');
  panel.setAttribute('hidden','{{ !'+name+' }}');panel.setAttribute('data-de-accordion-panel','');
  panel.append(...el.childNodes);el.replaceWith(panel);
 }
 for(const el of tpl.querySelectorAll('button')){
  const action=el.getAttribute('onclick')||el.getAttribute('sc-camel-on-click');
  const match=action?.match(/^\{\{ ([smfp])\.toggle \}\}$/);
  if(match)el.setAttribute('aria-expanded','{{ '+match[1]+'.open }}');
  if(match?.[1]==='p'){el.setAttribute('data-de-feature','');el.setAttribute('data-de-feature-color','{{ p.color }}');el.setAttribute('data-de-feature-tint','{{ p.tint }}');}
  if(el.closest('#curriculum')) {
   if(action==='{{ toggleAllSecs }}')el.setAttribute('data-de-disclosure','all');
   else if(match&&['s','m'].includes(match[1]))el.setAttribute('data-de-disclosure',match[1]==='s'?'section':'module');
  }
 }
 for (const el of tpl.querySelectorAll('table,thead,tbody,tfoot,tr,sc-raw-table,sc-raw-thead,sc-raw-tbody,sc-raw-tr')) for (const child of [...el.childNodes]) if (child.nodeType===3 && !child.textContent.trim()) child.remove();
 const props=JSON.parse(script.getAttribute('data-props')||'{}');
 if(seed.mainHTML){
  tpl.querySelector('main').innerHTML='{{ staticMain }}';
  js=js.replace('return {\n      cd,', 'return {staticMain: React.createElement("div", {dangerouslySetInnerHTML: {__html: this.state.mainHTML}}),\n      cd,');
 }
 if(seed.curriculumHTML){
  tpl.querySelector('#curriculum').innerHTML='{{ staticCurriculum }}';
  js=js.replace('const vals = {', 'const vals = {staticCurriculum: React.createElement("div", {dangerouslySetInnerHTML: {__html: this.state.curriculumHTML}}),');
 }
 const parsed={template:tpl.innerHTML,js,props};dom.window.close();return parsed;
}

export async function renderDesign(page,parsed,runtime){
 const dom=new JSDOM(page,{url:'https://edifynuva-admissions-website-dev.vercel.app/',runScripts:'outside-only'});
 const w=dom.window,d=w.document; const original=d.querySelector('x-dc');
 const host=d.createElement('div');host.id='dc-root';original.replaceWith(host);
 d.querySelector('script[data-dc-script]').remove();
 const state=d.createElement('script');state.id='de-prerender-state';state.type='application/json';
 state.textContent=JSON.stringify(parsed).replaceAll('<','\\u003c');d.body.append(state);
 Object.defineProperty(d,'readyState',{value:'loading',configurable:true});
 w.React=React;let rendered=false;
 w.ReactDOM={hydrateRoot:(target,element)=>{target.innerHTML=renderToString(element);rendered=true;},createRoot:target=>({render:element=>{target.innerHTML=renderToString(element);rendered=true;}})};
 const errors=[];w.console.error=(...args)=>errors.push(args.join(' '));
 w.fetch=()=>{throw new Error('Unexpected fetch during static page generation');};
 w.eval(runtime);await new Promise(resolve=>setTimeout(resolve,0));
 if(!rendered)w.__dcBoot();
 if(errors.length||!rendered||d.querySelector('.sc-placeholder,.sc-has-error'))throw new Error('Static design render failed: '+errors.join('; '));
 const result=dom.serialize();dom.window.close();return result;
}
