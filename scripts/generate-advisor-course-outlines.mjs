import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
export async function courseOutlines() {
  const read=async file=>JSON.parse(await readFile(resolve(root,file),'utf8'));
  const catalog=await read('data/program-catalog.json');
  const routes=await read('dev-home/course-routes.json');
  const active=new Map(catalog.programs.filter(p=>p.status==='active').map(p=>[p.route,p]));
  return Promise.all(routes.filter(r=>active.has(r.route)).map(async r=>{
    const course=await read('dev-home/course-data/'+r.slug+'.json');
    return {name:active.get(r.route).name,route:r.route,sections:course.curriculum.sections.map(s=>s.t)};
  }));
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  await writeFile(resolve(root,'data/advisor-course-outlines.json'),JSON.stringify(await courseOutlines(),null,2)+'\n');
}
