import {validateBirthdaySubmission,normalizedName} from '../dist/submissions.js';
import {assets,baseData} from './assets.generated.js';

const publicColumns='id, name, email, day, month';
const githubOrigin='https://alvaroguzmandg.github.io';
function corsHeaders(request){
 const origin=request.headers.get('Origin'),own=new URL(request.url).origin;
 const headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
 if(origin===githubOrigin||origin===own){headers['Access-Control-Allow-Origin']=origin;headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS';headers['Access-Control-Allow-Headers']='Content-Type'}
 return headers;
}
function apiJson(request,data,status=200){return Response.json(data,{status,headers:corsHeaders(request)})}
function fullList(rows){
 const emails=new Set(baseData.people.map(p=>p.email.toLowerCase()));
 const keys=new Set(baseData.people.map(p=>normalizedName(p.name)+'|'+p.day+'|'+p.month));
 return [...baseData.people,...rows.filter(p=>!emails.has(p.email)&&!keys.has(normalizedName(p.name)+'|'+p.day+'|'+p.month))];
}
async function readJsonBody(request){
 if(!request.body)throw Error('Completá los datos del cumpleaños.');
 const reader=request.body.getReader();let size=0;const chunks=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();throw Error('Los datos ingresados son demasiado largos.')}chunks.push(value)}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 try{return JSON.parse(new TextDecoder().decode(bytes))}catch{throw Error('No pudimos leer los datos. Completá el formulario nuevamente.')}
}
async function handleApi(request,env){
 const url=new URL(request.url);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:corsHeaders(request)});
 if(url.pathname!=='/api/birthdays')return apiJson(request,{error:'No encontramos esta página.'},404);
 if(request.method!=='GET'&&request.method!=='POST')return apiJson(request,{error:'Acción no disponible.'},405);
 if(!env.DB)return apiJson(request,{error:'El registro compartido no está disponible. Intentá de nuevo en unos minutos.'},503);
 if(request.method==='GET'){
  const {results}=await env.DB.prepare('SELECT '+publicColumns+' FROM birthday_additions ORDER BY created_at, id').all();
  return apiJson(request,{updatedAt:baseData.updatedAt,people:fullList(results)});
 }
 const origin=request.headers.get('Origin');
 if(origin!==githubOrigin&&origin!==url.origin)return apiJson(request,{error:'Agregá el cumpleaños desde la página del equipo.'},403);
 if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return apiJson(request,{error:'Completá el formulario de cumpleaños.'},415);
 let person;
 try{const input=await readJsonBody(request);person=validateBirthdaySubmission(input)}catch(error){return apiJson(request,{error:error.message,field:error.field},400)}
 const duplicate=baseData.people.find(p=>p.email.toLowerCase()===person.email||(normalizedName(p.name)===person.nameKey&&p.day===person.day&&p.month===person.month));
 if(duplicate)return apiJson(request,{error:duplicate.name+' ya tiene un cumpleaños registrado. No agregamos un duplicado.'},409);
 const id='birthday-'+crypto.randomUUID(),createdAt=new Date().toISOString();
 const result=await env.DB.prepare('INSERT INTO birthday_additions (id, first_name, last_name, name, email, name_key, day, month, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(id,person.firstName,person.lastName,person.name,person.email,person.nameKey,person.day,person.month,createdAt).run();
 if(!result.meta?.changes)return apiJson(request,{error:'Esta persona ya tiene un cumpleaños registrado. No agregamos un duplicado.'},409);
 const {results}=await env.DB.prepare('SELECT '+publicColumns+' FROM birthday_additions ORDER BY created_at, id').all();
 return apiJson(request,{person:{id,name:person.name,email:person.email,day:person.day,month:person.month},people:fullList(results)},201);
}
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path.startsWith('/api/')){
   try{return await handleApi(request,env)}catch{ return apiJson(request,{error:'No pudimos guardar o consultar los cumpleaños. Intentá nuevamente en unos minutos.'},503)}
  }
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Acción no disponible.',{status:405});
  const asset=assets[path==='/'?'/index.html':path];
  if(!asset)return new Response('Página no encontrada',{status:404});
  return new Response(request.method==='HEAD'?null:asset.body,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
 }
};
