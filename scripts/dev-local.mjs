// Local static website + its existing intake proxy; never uses live credentials.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import intake from '../api/intake.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const crm = new URL(process.env.CRM_API_BASE || '');
if (crm.origin !== 'http://127.0.0.1:4100' || crm.pathname !== '/api' || !process.env.CRM_INTAKE_KEY) throw new Error('Local website requires the local CRM intake configuration.');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.ico':'image/x-icon','.pdf':'application/pdf','.txt':'text/plain','.xml':'application/xml'};
http.createServer(async (req,res)=>{
  try {
    if(req.headers.host !== '127.0.0.1:4200' || (req.headers.origin && req.headers.origin !== 'http://127.0.0.1:4200')) {res.writeHead(403);res.end('Local requests only');return;}
    const url = new URL(req.url,'http://127.0.0.1:4200');
    if(url.pathname.startsWith('/api/')) {
      if(!['/api/intake','/api/availability'].includes(url.pathname)) {res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:false,error:'This service is disabled in local development.'}));return;}
      let text='';
      for await(const chunk of req){text+=chunk;if(text.length>16384){res.writeHead(413);res.end();return;}}
      try {req.body=text?JSON.parse(text):{};} catch {res.writeHead(400);res.end();return;}
      res.status = function(status){this.statusCode=status;return this;};
      res.json = function(body){this.setHeader('Content-Type','application/json');this.end(JSON.stringify(body));return this;};
      if (url.pathname === '/api/availability') {res.json({enquiries:true,aiAdvisor:false,humanChat:false});return;}
      await intake(req,res);return;
    }
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
    const pathname = decodeURIComponent(url.pathname);
    if(pathname.split('/').some(segment=>segment.startsWith('.') || ['node_modules','scripts','tests','api'].includes(segment))){res.writeHead(404);res.end();return;}
    let relative=pathname==='/'?'index.html':pathname.replace(/^\//,'');
    if(!path.extname(relative)) relative+='.html';
    const target=path.resolve(root,relative);
    if(!target.startsWith(root) || !types[path.extname(target)]){res.writeHead(404);res.end();return;}
    const info=await stat(target);
    if(!info.isFile()){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':types[path.extname(target)],'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:await readFile(target));
  } catch(error) {res.writeHead(error.code==='ENOENT'?404:500);res.end('Unable to serve local request');}
}).listen(4200,'127.0.0.1',()=>console.log('Edify Nuva website: http://127.0.0.1:4200 (intake routes to local CRM; AI chat disabled)'));
