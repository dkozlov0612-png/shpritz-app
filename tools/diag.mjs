// Диагностика доступа к постам. Личные номера в журнал не пишем
const T=process.env.BOT_TOKEN,C='@shpritzlv';
const api=async(m,b)=>{for(let i=0;i<4;i++){try{return await(await fetch(`https://api.telegram.org/bot${T}/${m}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)})).json()}catch{await new Promise(r=>setTimeout(r,2000))}}return{description:'нет связи'}};
const c=(await api('getChat',{chat_id:C})).result||{};
console.log('DIAG канал:',c.type,'| запрет копирования:',!!c.has_protected_content,'| скрытая история:',c.has_hidden_members,'| закреп:',c.pinned_message?.message_id,!!(c.pinned_message?.text||c.pinned_message?.caption),'| закреп защищён:',c.pinned_message?.has_protected_content);
const me=(await api('getMe',{})).result,a=(await api('getChatAdministrators',{chat_id:C})).result||[];
const b=a.find(x=>x.user.id===me.id);console.log('DIAG права бота:',Object.entries(b||{}).filter(([k,v])=>k.startsWith('can_')&&v).map(x=>x[0]).join(', '));
const to=a.find(x=>!x.user.is_bot)?.user.id;
for(const id of[70,500,790,800,801,802,803]){for(const m of['forwardMessage','copyMessage']){const r=await api(m,{chat_id:to,from_chat_id:C,message_id:id,disable_notification:true});console.log('DIAG',id,m,r.ok?'OK':r.description);if(r.ok)await api('deleteMessage',{chat_id:to,message_id:r.result.message_id})}}
