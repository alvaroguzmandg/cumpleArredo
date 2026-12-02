import {readFile,writeFile,mkdir} from 'node:fs/promises';
const files=['index.html','styles.css','app.js','core.js','greetings.js','submissions.js','birthdays.json'];
const assets={};
for(const file of files){const extension=file.split('.').pop();assets['/'+file]={body:await readFile('dist/'+file,'utf8'),type:({html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'}[extension])+'; charset=utf-8'}}
const baseData=JSON.parse(assets['/birthdays.json'].body);
const validation=(await readFile('dist/submissions.js','utf8')).replaceAll('export function ','function ');
const worker=(await readFile('worker/index.js','utf8')).replace(/^import .*;\n/gm,'');
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+';\nconst baseData='+JSON.stringify(baseData)+';\n'+validation+'\n'+worker);
console.log('Worker y archivos de GitHub Pages preparados.');
