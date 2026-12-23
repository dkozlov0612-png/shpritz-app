// Сервер консультанта на имитации Gemini, базы и сайта; запуск как в Cloud Run, из переменной CODE
import http from 'node:http';import fs from 'node:fs';import {spawn} from 'node:child_process';import assert from 'node:assert';
const c={};let mode='ok',sys='',calls=0;const s=http.createServer(async(q,r)=>{let b='';for await(const x of q)b+=x;const j=(o,st=200)=>{r.statusCode=st;r.end(JSON.stringify(o))},u=q.url;
 if(u.endsWith('/token'))return j({access_token:'t',expires_in:3600});if(u.startsWith('/data/'))return r.end(fs.readFileSync('public'+u));
 if(u.endsWith('/pub/edits'))return j({fields:{p:{mapValue:{fields:{i802:{stringValue:'{"hide":true}'}}}}}});
 if(u.endsWith(':commit')){const f=JSON.parse(b).writes[0].transform.fieldTransforms;return j({writeResults:[{transformResults:f.map(x=>({integerValue:String(c[x.fieldPath]=(c[x.fieldPath]||0)+1)}))}]})}
 if(u.includes(':generateContent')){calls++;assert.equal(q.headers['x-goog-api-key'],'K');const d=JSON.parse(b);sys=d.systemInstruction.parts[0].text;if(mode==='pay')return j({error:{}},402);return j({candidates:[{content:{parts:[{text:JSON.stringify({text:'Советую <b>это</b>',ids:['i798','i802','i999','i798']})}]}}]})}j({},404)});
await new Promise(r=>s.listen(0,r));const B='http://localhost:'+s.address().port,PORT=18080;
const p=spawn('node',['-e',"import('data:text/javascript;base64,'+process.env.CODE)"],{env:{PATH:process.env.PATH,PORT,CODE:fs.readFileSync('server/ai.mjs').toString('base64'),GEMINI_KEY:'K',SITE_URL:B,FS_API:B,MD_API:B,GM_API:B},stdio:'inherit'});await new Promise(r=>setTimeout(r,900));
const O='https://shpritz-app.web.app',post=(o,origin=O,ip='1.1.1.1')=>fetch('http://localhost:'+PORT,{method:'POST',headers:{origin,'x-forwarded-for':'9.9.9.9, '+ip},body:JSON.stringify(o)}).then(async r=>[r.status,await r.json()]);
const m=[{r:'u',t:'тёплый'}],cid='abcdefgh1';
try{let[,a]=await post({cid,lang:'lv',msgs:m});assert.deepEqual(a.ids,['i798']);assert.equal(a.left,9);assert.ok(!sys.includes('i802|')&&sys.includes('i798|'));console.log('символов в каталоге для ИИ:',sys.length);
 assert.equal((await post({cid,msgs:m},'https://evil.example'))[0],403);assert.equal((await post({cid,msgs:[]}))[0],400);
 for(let i=0;i<9;i++)await post({cid,msgs:m});const n=calls;[,a]=await post({cid,msgs:m});assert.equal(a.off,'you');assert.equal(calls,n);
 mode='pay';[,a]=await post({cid:'другой'.length?'zzzzzzzz2':'',msgs:m},O,'2.2.2.2');assert.equal(a.off,'ai');console.log('СЕРВЕР ИИ: ПРОВЕРКИ ПРОШЛИ')}finally{p.kill();s.close()}
