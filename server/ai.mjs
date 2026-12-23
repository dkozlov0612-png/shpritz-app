// ИИ-консультант: держит ключ Gemini, лимиты и каталог. Тексты клиентов нигде не сохраняет и в журнал не пишет
import http from 'node:http';import crypto from 'node:crypto';
const env=process.env,SITE=env.SITE_URL||'https://shpritz-app.web.app',FS=(env.FS_API||'https://firestore.googleapis.com')+'/v1/projects/shpritz-app/databases/(default)/documents',GM=env.GM_API||'https://generativelanguage.googleapis.com';
const OK=new Set(['https://shpritz-app.web.app','https://shpritz-app.firebaseapp.com','capacitor://localhost']),key=id=>'i'+String(id).replace('.','_');
const J=async(u,o)=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000),...o});if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{code:r.status});return r.json()};
let mt={exp:0};const token=async()=>{if(mt.exp>Date.now())return mt.t;const j=await J((env.MD_API||'http://metadata.google.internal')+'/computeMetadata/v1/instance/service-accounts/default/token',{headers:{'Metadata-Flavor':'Google'}});mt={t:j.access_token,exp:Date.now()+(j.expires_in-120)*1e3};return mt.t};
let ctx={exp:0};const load=async()=>{if(ctx.exp>Date.now())return ctx;
 const[cfg,cat,ed]=await Promise.all([J(SITE+'/data/ai.json'),J(SITE+'/data/catalog.json'),J(FS+'/pub/edits').catch(e=>e.code===404?{}:Promise.reject(e))]);
 const E={};for(const[k,v]of Object.entries(ed.fields?.p?.mapValue?.fields||{}))try{E[k]=JSON.parse(v.stringValue)}catch{}let off=false;try{off=!!JSON.parse(ed.fields.s.stringValue).aiOff}catch{}
 const ids=new Set(),L=[];for(const p of cat){const k=key(p.id),e=E[k]||{},x={...p,...e};if(e.hide||!x.stock)continue;ids.add(k);const n=(e.notes?e.notes.join(', '):p.byLevel.flat().slice(0,9).join(', '));L.push(`${k}|${x.brand} ${x.name}|${n}|от ${Math.min(...x.sizes.map(s=>s.eur))}€${x.isNew?'|новинка':''}`)}
 return ctx={cfg,ids,off,sys:cfg.prompt+'\n\nКАТАЛОГ (код|бренд и название|ноты|цена):\n'+L.join('\n'),exp:Date.now()+6e5}};
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Riga'}).format(new Date()),h=s=>'x'+crypto.createHash('sha256').update(day()+env.GEMINI_KEY+s).digest('hex').slice(0,16);
// счётчики на день: всего, на устройство, на адрес. Адрес хранится только как необратимый отпечаток, меняется каждый день
const count=async(cid,ip)=>{const f=['n','c.'+h(cid),'i.'+h(ip)],j=await J(FS+':commit',{method:'POST',headers:{authorization:'Bearer '+await token(),'content-type':'application/json'},body:JSON.stringify({writes:[{transform:{document:`projects/shpritz-app/databases/(default)/documents/ai/${day()}`,fieldTransforms:f.map(p=>({fieldPath:p,increment:{integerValue:'1'}}))}}]})});return j.writeResults[0].transformResults.map(x=>+x.integerValue)};
const ask=async(c,msgs,lang)=>{const j=await J(`${GM}/v1beta/models/${c.cfg.model}:generateContent`,{method:'POST',headers:{'x-goog-api-key':env.GEMINI_KEY,'content-type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:c.sys}]},contents:msgs.map((m,i)=>({role:m.r==='a'?'model':'user',parts:[{text:m.t+(i===msgs.length-1?`\n\n[Язык ответа: ${{lv:'латышский',en:'английский'}[lang]||'русский'}]`:'')}]})),generationConfig:{temperature:.7,maxOutputTokens:900,responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{text:{type:'STRING'},ids:{type:'ARRAY',items:{type:'STRING'}}},required:['text','ids']},thinkingConfig:{thinkingLevel:'MINIMAL'}}})});
 const o=JSON.parse(j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'');if(!o.text)throw Error('пусто');return{text:String(o.text).slice(0,1500),ids:[...new Set(o.ids||[])].filter(k=>c.ids.has(k)).slice(0,3)}};
export const server=http.createServer(async(q,r)=>{const o=q.headers.origin,out=(s,b)=>{r.writeHead(s,{'content-type':'application/json',vary:'origin',...(OK.has(o)||env.ANY?{'access-control-allow-origin':o||'*','access-control-allow-headers':'content-type','access-control-max-age':'3600'}:{})});r.end(b?JSON.stringify(b):'')};
 if(q.method==='OPTIONS')return out(204);if(q.method!=='POST'||!(OK.has(o)||env.ANY))return out(403,{off:'ai'});
 try{let b='';for await(const c of q){b+=c;if(b.length>12000)return out(413,{off:'ai'})}
  let d;try{d=JSON.parse(b)}catch{return out(400,{off:'ai'})}
  const msgs=(Array.isArray(d.msgs)?d.msgs:[]).slice(-7).map(m=>({r:m?.r==='a'?'a':'u',t:String(m?.t||'').slice(0,m?.r==='a'?1500:400)})).filter(m=>m.t.trim());while(msgs[0]?.r==='a')msgs.shift();
  if(!msgs.length||msgs.at(-1).r!=='u'||!/^[\w-]{8,64}$/.test(d.cid||''))return out(400,{off:'ai'});
  const c=await load();if(c.off)return out(200,{off:'ai'});
  const[n,me,ip]=await count(d.cid,(q.headers['x-forwarded-for']||'').split(',').pop().trim());
  if(n>c.cfg.perDay)return out(200,{off:'ai'});if(me>c.cfg.perClient||ip>c.cfg.perClient*3)return out(200,{off:'you'});
  out(200,{...await ask(c,msgs,d.lang),left:Math.max(0,c.cfg.perClient-me)})}
 catch(e){console.log('Ошибка:',e.code||'',e.message.slice(0,80));out(200,{off:'ai'})}});
if(env.PORT)server.listen(env.PORT);
