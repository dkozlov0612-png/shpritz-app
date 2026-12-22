// Забирает новые посты у Telegram-бота, список пакоматов Omniva и бренды с сайта.
import fs from 'node:fs';import {build} from './catalog.mjs';import {summary,wishes} from './report.mjs';
const TOKEN=process.env.BOT_TOKEN,TG=process.env.TG_API||'https://api.telegram.org',CHANNEL=(process.env.CHANNEL||'shpritzlv').toLowerCase();
const OMNIVA=process.env.OMNIVA_URL||'https://www.omniva.ee/locations.json',SITE=process.env.SITE_URL||'https://shpritz.lv';
const J=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}};
const W=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,1)+'\n');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);return r};
const state=J('data/state.json',{offset:0,posts:{},daily:0,groups:{}}),old=J('data/brands.json',[]);
state.groups??={};
let brands=old;
// раз в сутки: бренды и пакоматы; при ошибке остаются прежние
const LANDS=['LV','EE','LT'];
if(Date.now()-state.daily>864e5||LANDS.some(c=>!fs.existsSync(`public/data/lockers-${c.toLowerCase()}.json`))){let ok=true;
 try{const b=[];for(let i=1;i<12;i++){const a=await(await get(`${SITE}/wp-json/wc/store/v1/products/brands?per_page=100&page=${i}`)).json();b.push(...a.map(x=>x.name.replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)).replace(/&amp;/g,'&')));if(a.length<100)break}
  if(b.length){brands=[...new Set([...old,...b])].sort();W('data/brands.json',brands)}}catch(e){ok=false;console.log('Бренды не обновлены:',e.message)}
 try{const a=await(await get(OMNIVA)).json();for(const c of LANDS){const l=a.filter(x=>x.A0_NAME===c&&String(x.TYPE)==='0').map(x=>({z:x.ZIP,n:x.NAME,a:[x.A5_NAME,x.A7_NAME].filter(s=>s&&s!=='NULL').join(' ')||x.A2_NAME||'',c:[x.A1_NAME,x.A2_NAME,x.A3_NAME].filter(s=>s&&s!=='NULL').join(', '),x:+x.X_COORDINATE,y:+x.Y_COORDINATE}));
  if(l.length<20)throw Error(c+': получено всего '+l.length);fs.writeFileSync(`public/data/lockers-${c.toLowerCase()}.json`,JSON.stringify(l).replaceAll('},{','},\n{')+'\n');console.log('Пакоматов',c+':',l.length)}}catch(e){ok=false;console.log('Пакоматы не обновлены:',e.message)}
 if(ok)state.daily=Date.now()}
if(TOKEN){
 const api=async(m,b)=>{let r;try{r=await(await fetch(`${TG}/bot${TOKEN}/${m}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...b,_try:undefined,_net:undefined}),signal:AbortSignal.timeout(20000)})).json()}catch{if((b._net||0)<4){await new Promise(z=>setTimeout(z,3000*((b._net||0)+1)));return api(m,{...b,_net:(b._net||0)+1})}throw Error('Telegram не ответил на '+m)}
  if(!r.ok&&r.parameters?.retry_after&&(b._try||0)<4){await new Promise(z=>setTimeout(z,(r.parameters.retry_after+1)*1000));return api(m,{...b,_try:(b._try||0)+1})}
  if(!r.ok)throw Error(`Telegram ${m}: ${r.description}`);return r.result};
 const photo=async(m,id)=>{const s=(m.photo||[]).filter(p=>p.width<=1000).at(-1)||m.photo?.[0];if(!s)return null;
  const f=await api('getFile',{file_id:s.file_id});let r;try{r=await get(`${TG}/file/bot${TOKEN}/${f.file_path}`)}catch{throw Error('Фото не скачалось')}
  const n=`${id}-${s.file_unique_id}.jpg`;fs.mkdirSync('public/photos',{recursive:true});fs.writeFileSync('public/photos/'+n,Buffer.from(await r.arrayBuffer()));return n};
 // видео-пост: чёткий кадр из видео, а если не вышло, заставка
 const frame=async(v,id)=>{if(v.file_size<19e6)try{const ff=(await import('ffmpeg-static')).default,{execFileSync}=await import('node:child_process'),f=await api('getFile',{file_id:v.file_id}),r=await get(`${TG}/file/bot${TOKEN}/${f.file_path}`),n=`${id}-video.jpg`;
   fs.mkdirSync('public/photos',{recursive:true});fs.writeFileSync('/tmp/v.mp4',Buffer.from(await r.arrayBuffer()));execFileSync(ff,['-y','-loglevel','error','-ss',String((v.duration||6)*.3),'-i','/tmp/v.mp4','-frames:v','1','-q:v','3','public/photos/'+n]);if(fs.existsSync('public/photos/'+n))return n}catch{console.log('Кадр из видео не получился, пост',id)}
  const ph=v.cover||(v.thumbnail&&[v.thumbnail]);return ph?photo({photo:ph},id):null};
 const take=async(m,id,date,edit,group)=>{const text=m.caption??m.text??'';
  // альбом: подпись только у одного фото
  if(group&&!text){const g=state.groups[group]??={};g.wait??=m;if(g.id&&state.posts[g.id]&&!state.posts[g.id].photo)state.posts[g.id].photo=await photo(m,g.id);return}
  if(!text)return;
  if(edit&&edit<(state.posts[id]?.edit||0))return;
  const prev=state.posts[id],p={text,date,edit:edit||date,photo:prev?.photo||null,uid:prev?.uid||null};
  const u=m.photo?.at(-1)?.file_unique_id;if(u&&u!==p.uid){const n=await photo(m,id);if(p.photo&&p.photo!==n)fs.rmSync('public/photos/'+p.photo,{force:true});p.photo=n;p.uid=u}
  if(!p.photo&&m.video)p.photo=await frame(m.video,id).catch(()=>null);
  if(group){const g=state.groups[group]??={};g.id=id;if(!p.photo&&g.wait)p.photo=await photo(g.wait,id)}
  state.posts[id]=p};
 let n=0;for(;;){const ups=await api('getUpdates',{offset:state.offset,limit:100,timeout:0,allowed_updates:['message','channel_post','edited_channel_post']});if(!ups.length)break;
  for(const u of ups){const c=u.channel_post||u.edited_channel_post,m=u.message;
   if(c&&c.chat.username?.toLowerCase()===CHANNEL){await take(c,c.message_id,c.date,c.edit_date,c.media_group_id);n++}
   // старые посты: пересланы боту в личку, принимаются только из нашего канала
   else if(m?.forward_origin?.type==='channel'&&m.forward_origin.chat.username?.toLowerCase()===CHANNEL){const o=m.forward_origin;await take(m,o.message_id,o.date,m.date,m.media_group_id);n++}
   // сводка: только администраторам канала
   else if(m?.chat?.type==='private'&&/^\/?(отч[её]т|report|сводка)/i.test((m.text||'').trim())){try{
     const a=await api('getChatMember',{chat_id:'@'+CHANNEL,user_id:m.from.id});
     if(['creator','administrator'].includes(a.status)){let t;try{t=summary(await wishes(process.env.TOKEN),J('public/data/catalog.json',[]))}catch{t='Сводка пока недоступна: база ещё не подключена.'}
      await api('sendMessage',{chat_id:m.chat.id,text:t.slice(0,4000)})}}catch{console.log('Сводку отправить не удалось')}}
   state.offset=u.update_id+1}}
 // Разовый импорт старых постов: с согласия владельца бот-администратор копирует пост в личный чат владельца, читает и сразу удаляет копию
 if(process.env.IMPORT==='1'||!state.imported){
  let to=null;const adm=await api('getChatAdministrators',{chat_id:'@'+CHANNEL}),me=await api('getMe',{});
  console.log(`ИМПОРТ: бот @${me.username}, администраторов-людей: ${adm.filter(a=>!a.user.is_bot).length}, бот среди администраторов: ${adm.some(a=>a.user.id===me.id)}`);
  for(const a of adm){if(a.user.is_bot)continue;try{await api('sendChatAction',{chat_id:a.user.id,action:'typing'});to=a.user.id;break}catch(e){console.log('ИМПОРТ: администратор недоступен:',e.message)}}
  if(!to)console.log('ИМПОРТ: никто из администраторов не нажал Start в чате с ботом');
  else{const end=Date.now()+45*6e4,pause=+(process.env.PAUSE??2000);let id=state.importAt||1,miss=0,got=0,why='';
   const lim=()=>got||state.importAt?600:+(process.env.SCAN||1500);
   const pin=(await api('getChat',{chat_id:'@'+CHANNEL}).catch(()=>({}))).pinned_message;if(pin)console.log('ИМПОРТ: закреплён пост номер',pin.message_id);
   while(miss<lim()&&Date.now()<end){let m=null;const tmp=[];try{const c=await api('copyMessage',{chat_id:to,from_chat_id:'@'+CHANNEL,message_id:id,disable_notification:true});tmp.push(c.message_id);
     m=await api('forwardMessage',{chat_id:to,from_chat_id:to,message_id:c.message_id,disable_notification:true});tmp.push(m.message_id)}catch(e){miss++;why=e.message;if(/chat not found|bot was blocked|kicked|not a member|rights/i.test(why))break}
    if(m){if(!got)console.log('ИМПОРТ: первый пост номер',id);miss=0;got++;try{await take({...m,media_group_id:undefined},id,m.forward_origin?.date||m.date,m.date)}catch(e){console.log('Пост',id,'пропущен:',e.message)}
     }
    if(tmp.length){await api('deleteMessages',{chat_id:to,message_ids:tmp}).catch(()=>console.log('ИМПОРТ: копия поста',id,'не удалилась'));await new Promise(r=>setTimeout(r,pause))}
    id++}
   const done=miss>=lim(),was=state.importAt;state.importAt=done?0:id;if(done&&(got||was))state.imported=true;console.log(`ИМПОРТ: прочитано постов ${got}, дошли до номера ${id-1}${done?', закончено':', нужно продолжить'}. Последний ответ: ${why}`)}}
 // Товары без фото: смотрим сам пост (видео) и соседние сообщения без подписи. Каждый пост проверяем один раз
 {const pre=build(state.posts,brands,J('data/overrides.json',{})).cat.filter(x=>!x.photo&&!state.posts[Math.floor(x.id)].looked).map(x=>Math.floor(x.id)).slice(0,20);
  if(pre.length){let to=null;for(const a of await api('getChatAdministrators',{chat_id:'@'+CHANNEL})){if(a.user.is_bot)continue;try{await api('sendChatAction',{chat_id:a.user.id,action:'typing'});to=a.user.id;break}catch{}}
   if(to)for(const id of pre){let got='';for(const n of[id,id+1,id-1,id+2,id-2]){const tmp=[];let m=null;
      if(n!==id&&state.posts[n])continue;
      try{const c=await api('copyMessage',{chat_id:to,from_chat_id:'@'+CHANNEL,message_id:n,disable_notification:true});tmp.push(c.message_id);m=await api('forwardMessage',{chat_id:to,from_chat_id:to,message_id:c.message_id,disable_notification:true});tmp.push(m.message_id)}catch{}
      if(tmp.length)await api('deleteMessages',{chat_id:to,message_ids:tmp}).catch(()=>{});await new Promise(r=>setTimeout(r,+(process.env.PAUSE??1500)));
      if(!m||n!==id&&(m.caption||m.text))continue;
      const v=m.video||m.animation||m.document,ph=m.photo||v?.cover||(v?.thumbnail&&[v.thumbnail]);
      console.log('ФОТО',id,'сообщение',n,Object.keys(m).filter(k=>['photo','video','animation','document','text'].includes(k)).join(),v?`${v.width}x${v.height} ${Math.round((v.file_size||0)/1e5)/10}МБ, обложка ${v.cover?.length||0}, миниатюра ${v.thumbnail?.width||0}`:'');
      if(ph){try{state.posts[id].photo=m.photo?await photo(m,id):await frame(v,id);got=n}catch{}if(got)break}}
     state.posts[id].looked=true;if(!got)console.log('ФОТО',id,'не найдено')}}}
 for(const k of Object.keys(state.groups).slice(0,-50))delete state.groups[k];
 console.log('Обновлений от бота:',n)}
else console.log('BOT_TOKEN не задан, посты пропущены');
// Перевод описаний и нот на латышский и английский. Не вышло: остаётся русский, повторим в следующий раз
const translate=async cat=>{const URL_=process.env.TR_API||'https://translate.googleapis.com',notes=J('public/data/notes.json',{}),fixed=J('data/notes-fixed.json',{});let left=700,err=0;
 const one=async(t,to)=>{if(left<=0||err>2)return null;left--;try{const r=await fetch(`${URL_}/translate_a/single?client=gtx&sl=ru&tl=${to}&dt=t`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({q:t}),signal:AbortSignal.timeout(20000)});if(!r.ok)throw 0;await new Promise(r=>setTimeout(r,process.env.TR_API?0:300));return(await r.json())[0].map(x=>x[0]).join('').trim()||null}catch{err++;return null}};
 for(const[k,v]of Object.entries(fixed))notes[k]=v;
 state.trc??={};for(const p of Object.values(state.posts)){delete p.tr;delete p.trOf}
 for(const x of cat){const s=state.trc[x.id]??={};if(s.trOf!==x.desc){s.tr={};s.trOf=x.desc}
  for(const to of['lv','en']){if(x.desc&&!s.tr[to]){const v=/[а-яё]/i.test(x.desc)?await one(x.desc,to):x.desc;if(v)s.tr[to]=v}
   for(const n of x.byLevel.flat()){const k=n.toLowerCase();if(!/[а-яё]/.test(k))continue;if(!notes[k]?.[to]){const v=await one(n,to);if(v)(notes[k]??={})[to]=v.toLowerCase()}}}
  x.tr=s.tr}
 W('public/data/notes.json',notes);if(err)console.log('Переводы: часть не удалась, повторим позже')};
const {cat,review}=build(state.posts,brands,J('data/overrides.json',{}));
await translate(cat);W('public/data/catalog.json',cat);W('data/review.json',review);W('data/state.json',state);
console.log(`Товаров: ${cat.length}, на проверку: ${review.length}, с переводом: ${cat.filter(x=>x.tr?.lv&&x.tr?.en).length}`);
