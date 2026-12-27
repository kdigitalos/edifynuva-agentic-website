// Static local review only. No CRM, provider credentials or model calls.
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const publicRoots=new Set(['css','js','images','homepage','dev-home','programs','courses','resources','demos','brochures','previews','data']);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon','.xml':'application/xml','.txt':'text/plain'};
const notice='<div role="note" style="background:#F7F2EC;color:#3B2E4A;text-align:center;padding:7px 16px;font:500 11px/1.5 Arial;position:relative;z-index:100001">LOCAL PREVIEW · Enquiry and message delivery disabled</div><script>document.addEventListener("click",function(e){var a=e.target.closest("a");if(a&&/^(tel:|mailto:|https?:\\/\\/(wa\\.me|api\\.whatsapp|rzp\\.io))/.test(a.getAttribute("href")||""))e.preventDefault();},true);</script>';
http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:4200'){res.writeHead(403);res.end();return;}
  const url=new URL(req.url,'http://127.0.0.1:4200');
  if(url.pathname.startsWith('/api/')){
   res.writeHead(url.pathname==='/api/availability'?200:503,{'Content-Type':'application/json','Cache-Control':'no-store'});
   res.end(JSON.stringify(url.pathname==='/api/availability'?{enquiries:false,aiAdvisor:false,humanChat:false}:{ok:false,error:'Enquiries and messaging are disabled in this local design review.'}));return;
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  let name=decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html';
  const parts=name.split('/');
  if(parts.some(p=>p.startsWith('.'))||(parts.length>1&&!publicRoots.has(parts[0]))){res.writeHead(404);res.end();return;}
  if(!path.extname(name))name+='.html';
  if(name.startsWith('data/')&&!name.endsWith('.json')){res.writeHead(404);res.end();return;}
  const filename=path.resolve(root,name),type=types[path.extname(filename)];
  if(!filename.startsWith(root)||!type||!(await stat(filename)).isFile()){res.writeHead(404);res.end();return;}
  let body=await readFile(filename);
  if(type.startsWith('text/html'))body=Buffer.from(body.toString().replace(/(<body\b[^>]*>)/i,'$1'+notice));
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive'});
  res.end(req.method==='HEAD'?undefined:body);
 }catch(error){res.writeHead(error.code==='ENOENT'?404:500);res.end('Unable to serve local preview.');}
}).listen(4200,'127.0.0.1',()=>console.log('Local website review: http://127.0.0.1:4200 · integrations disabled'));
