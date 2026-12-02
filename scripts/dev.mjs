import {createServer} from 'node:http';
import {mkdirSync} from 'node:fs';
import {localDatabase} from './local-db.mjs';
await import('./build.mjs');
const {default:worker}=await import('../dist/server/index.js');
mkdirSync('.local',{recursive:true});
const DB=localDatabase('.local/preview.sqlite');
createServer(async(req,res)=>{
 try{
  const request=new Request('http://127.0.0.1:4173'+req.url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:req,duplex:'half'}:{})});
  const response=await worker.fetch(request,{DB});
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end('No pudimos abrir esta página.')}
}).listen(4173,'127.0.0.1',()=>console.log('Confetti: http://127.0.0.1:4173'));
