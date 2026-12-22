// Публикует firestore.rules, если они изменились
import fs from 'node:fs';
const B='https://firebaserules.googleapis.com/v1/',P='projects/shpritz-app',R=P+'/releases/cloud.firestore',src=fs.readFileSync('firestore.rules','utf8');
const call=async(m,u,b)=>{const r=await fetch(B+u,{method:m,headers:{authorization:'Bearer '+process.env.TOKEN,'content-type':'application/json'},body:b&&JSON.stringify(b)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(`${m} ${r.status} ${j.error?.message||''}`),{status:r.status});return j};
let rel=null;try{rel=await call('GET',R)}catch(e){if(e.status!==404)throw e}
if(rel){const s=await call('GET',rel.rulesetName);if(s.source?.files?.[0]?.content===src){console.log('Правила базы без изменений');process.exit(0)}}
const n=(await call('POST',P+'/rulesets',{source:{files:[{name:'firestore.rules',content:src}]}})).name;
if(rel)await call('PATCH',R,{release:{name:R,rulesetName:n}});else await call('POST',P+'/releases',{name:R,rulesetName:n});
console.log('Правила базы опубликованы');
