// Выкладка public/ в Firebase Hosting без ключей.
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';
const SITE=process.env.SITE||'shpritz-app',T=process.env.TOKEN,API=(process.env.FH_API||'https://firebasehosting.googleapis.com')+'/v1beta1/',LIVE=process.env.LIVE_URL||`https://${SITE}.web.app`;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):e.name.startsWith('.')?[]:[d+'/'+e.name]);
const used=new Set(JSON.parse(fs.readFileSync('public/data/catalog.json')).map(p=>p.photo).filter(Boolean).map(f=>f.replace(/\.\w+$/,'')));
const files=Object.fromEntries(walk('public').filter(f=>!/^public\/(photos|thumbs)\//.test(f)||used.has(path.basename(f).replace(/\.\w+$/,''))).sort().map(f=>['/'+path.relative('public',f),fs.readFileSync(f)]));
const v=sha(files['/app.js']+files['/parse.js']+files['/advisor.js']+files['/i18n.js']+files['/index.html']).slice(0,8);
files['/app.js']=Buffer.from(String(files['/app.js']).replace("'./advisor.js'",`'./advisor.js?v=${v}'`).replace("'./i18n.js'",`'./i18n.js?v=${v}'`));
files['/index.html']=Buffer.from(String(files['/index.html']).replace('app.js"',`app.js?v=${v}"`));
const all=sha(Object.entries(files).map(([k,b])=>k+sha(b)).join());
try{const r=await fetch(LIVE+'/version.txt?'+Date.now());if(r.ok&&(await r.text())===all){console.log('Изменений нет');process.exit(0)}}catch{}
files['/version.txt']=Buffer.from(all);
const call=async(m,u,b)=>{const r=await fetch(u.startsWith('http')?u:API+u,{method:m,headers:{authorization:'Bearer '+T,'content-type':'application/json'},body:b&&JSON.stringify(b)});const t=await r.text();if(!r.ok)throw Error(`${m} ${r.status}: ${t.slice(0,400)}`);return t?JSON.parse(t):{}};
const ver=(await call('POST',`sites/${SITE}/versions`,{config:{headers:[{glob:'**',headers:{'Cache-Control':'no-cache'}},...['photos','thumbs'].map(d=>({glob:`/${d}/**`,headers:{'Cache-Control':'public,max-age=31536000,immutable'}}))]}})).name;
const gz={},map={};for(const[k,b]of Object.entries(files)){const z=zlib.gzipSync(b,{level:9});gz[sha(z)]=z;map[k]=sha(z)}
const K=Object.keys(map);for(let i=0;i<K.length;i+=1000){const r=await call('POST',ver+':populateFiles',{files:Object.fromEntries(K.slice(i,i+1000).map(k=>[k,map[k]]))});
 for(const h of r.uploadRequiredHashes||[]){const u=await fetch(r.uploadUrl+'/'+h,{method:'POST',headers:{authorization:'Bearer '+T,'content-type':'application/octet-stream'},body:gz[h]});if(!u.ok)throw Error('Загрузка файла: '+u.status)}}
await call('PATCH',ver+'?update_mask=status',{status:'FINALIZED'});await call('POST',`sites/${SITE}/releases?versionName=${ver}`);
console.log(`Выложено файлов: ${K.length}, ${LIVE}`);
