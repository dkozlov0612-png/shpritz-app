// Разово: по 8 кадров из видео-постов, чтобы выбрать лучший
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import ff from 'ffmpeg-static';
const T=process.env.BOT_TOKEN,C='@shpritzlv',A='https://api.telegram.org';
const api=async(m,b)=>{for(let i=0;i<5;i++){let r;try{r=await(await fetch(`${A}/bot${T}/${m}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)})).json()}catch{await new Promise(z=>setTimeout(z,3000));continue}if(r.ok)return r.result;if(r.parameters?.retry_after){await new Promise(z=>setTimeout(z,(r.parameters.retry_after+1)*1000));continue}throw Error(m+': '+r.description)}throw Error(m+': нет связи')};
let to;for(const a of await api('getChatAdministrators',{chat_id:C})){if(a.user.is_bot)continue;try{await api('sendChatAction',{chat_id:a.user.id,action:'typing'});to=a.user.id;break}catch{}}
fs.mkdirSync('data/frames',{recursive:true});
for(const id of[741,181,121,116,96,42,33,30]){const tmp=[];try{
 const c=await api('copyMessage',{chat_id:to,from_chat_id:C,message_id:id,disable_notification:true});tmp.push(c.message_id);
 const m=await api('forwardMessage',{chat_id:to,from_chat_id:to,message_id:c.message_id,disable_notification:true});tmp.push(m.message_id);
 const f=await api('getFile',{file_id:m.video.file_id});let r;try{r=await fetch(`${A}/file/bot${T}/${f.file_path}`)}catch{throw Error('видео не скачалось')}
 fs.writeFileSync('/tmp/v.mp4',Buffer.from(await r.arrayBuffer()));const d=m.video.duration||10;
 for(let k=0;k<8;k++)execFileSync(ff,['-y','-loglevel','error','-ss',String(d*(k+.4)/8),'-i','/tmp/v.mp4','-frames:v','1','-q:v','3',`data/frames/${id}-${k}.jpg`]);
 console.log('КАДРЫ',id,'длина',d)}catch(e){console.log('КАДРЫ',id,e.message)}
 if(tmp.length)await api('deleteMessages',{chat_id:to,message_ids:tmp}).catch(()=>{})}
