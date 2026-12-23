// Общее для приложения и админки: база Firestore, правки администратора, анонимная статистика
export const FS='https://firestore.googleapis.com/v1/projects/shpritz-app/databases/(default)/documents';
// в приложении из App Store страницы лежат внутри, а каталог и фото приходят с сервера
export const NAT=typeof window!=='undefined'&&!!window.Capacitor?.isNativePlatform?.(),BASE=NAT?'https://shpritz-app.web.app/':'',Plug=n=>window.Capacitor?.Plugins?.[n];
export const loadJson=async(f,d)=>{for(const b of NAT?[BASE,'']:[''])try{const r=await fetch(b+'data/'+f+'.json',NAT?{signal:AbortSignal.timeout(6000)}:{});if(r.ok)return await r.json()}catch{}return d};
export const fbConf=async()=>(await fetch(NAT?'data/fb.json':'/__/firebase/init.json')).json();
const DB='projects/shpritz-app/databases/(default)/documents';
export const key=id=>'i'+String(id).replace('.','_');
const J=s=>{try{return JSON.parse(s)}catch{return null}};
export const readEdits=d=>{const out={p:{},s:{}};for(const[k,v]of Object.entries(d?.fields?.p?.mapValue?.fields||{})){const o=J(v.stringValue);if(o)out.p[k]=o}out.s=J(d?.fields?.s?.stringValue)||{};return out};
// правки: из базы, а без связи последние сохранённые
export const loadEdits=async()=>{try{const r=await fetch(FS+'/pub/edits',{signal:AbortSignal.timeout(3000)});if(r.status===404)return{p:{},s:{}};if(!r.ok)throw 0;const e=readEdits(await r.json());try{localStorage.shpritzEdits=JSON.stringify(e)}catch{}return e}catch{let c=null;try{c=J(localStorage.shpritzEdits)}catch{}return c?.p?c:{p:{},s:{}}}};
const split=s=>[...new Set(s.split(/[,;]/).map(x=>x.trim()).filter(Boolean).map(x=>/[а-яё]/i.test(x)?x.toLowerCase():x))];
export const LV=['Верхние ноты','Средние ноты','Базовые ноты'];
export const applyEdit=(p,e)=>{if(!e)return p;const x={...p};
 for(const k of['name','brand','perfumer','isNew','stock','desc'])if(e[k]!==undefined)x[k]=e[k];
 if(e.sizes?.length)x.sizes=e.sizes;
 if(e.notes){x.byLevel=e.notes.map(split);x.levels=e.notes.map((n,i)=>[LV[i],n]).filter(l=>l[1].trim())}
 if(e.desc!==undefined||e.lv!==undefined||e.en!==undefined)x.tr={...(e.desc!==undefined?{}:p.tr),...(e.lv?{lv:e.lv}:{}),...(e.en?{en:e.en}:{})};
 if(e.ph)x.ph=e.ph;return x};
export const loadPhoto=async(id)=>{const r=await fetch(FS+'/photos/'+key(id));if(!r.ok)throw 0;const s=(await r.json()).fields?.d?.stringValue||'';if(!/^data:image\/(jpeg|webp|png);base64,/.test(s))throw 0;return s};
// Статистика: только счётчики «сколько раз», без данных о человеке. Каждое действие считается раз за посещение
let q=[],tm;const seen=new Set();
const send=()=>{clearTimeout(tm);tm=0;if(!q.length)return;const w=q.splice(0,20);fetch(FS+':commit',{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({writes:w})}).catch(()=>{})};
export const hit=(t,id)=>{try{if(localStorage.shpritzAdmin)return}catch{}const p=id==null?'':key(id),d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Riga'}).format(new Date()),n=`${d}_${t}_${p}`;if(seen.has(n))return;
 try{if(sessionStorage['h'+n])return;sessionStorage['h'+n]=1}catch{}seen.add(n);
 q.push({update:{name:`${DB}/stats/${n}`,fields:{d:{stringValue:d},t:{stringValue:t},p:{stringValue:p}}},updateMask:{fieldPaths:['d','t','p']},updateTransforms:[{fieldPath:'n',increment:{integerValue:'1'}}]});if(!tm)tm=setTimeout(send,2500)};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)send()});
