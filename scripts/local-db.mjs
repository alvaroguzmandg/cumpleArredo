import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function localDatabase(filename=':memory:'){
 const sqlite=new DatabaseSync(filename);
 sqlite.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
 for(const filename of readdirSync('drizzle').filter(p=>p.endsWith('.sql')).sort()){
  if(!sqlite.prepare('SELECT name FROM local_migrations WHERE name=?').get(filename)){
   sqlite.exec(readFileSync('drizzle/'+filename,'utf8'));
   sqlite.prepare('INSERT INTO local_migrations (name) VALUES (?)').run(filename);
  }
 }
 return {sqlite,prepare(sql){
  let values=[];const statement=sqlite.prepare(sql);
  return {bind(...args){values=args;return this},async all(){return {results:statement.all(...values)}},async run(){const result=statement.run(...values);return {success:true,meta:{changes:Number(result.changes)}}}};
 }};
}
