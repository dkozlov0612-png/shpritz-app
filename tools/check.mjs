// Есть ли у нашего канала открытая веб-страница с постами
const r=await fetch('https://t.me/s/shpritzlv');const h=await r.text();
const ids=[...h.matchAll(/data-post="shpritzlv\/(\d+)"/g)].map(m=>+m[1]);
console.log('CHECK',r.status,r.url,h.length,'постов на странице:',ids.length,ids[0],ids.at(-1));
const i=h.indexOf('tgme_widget_message_wrap');if(i>0)console.log('CHECK HTML',h.slice(i,i+6000).replace(/\s+/g,' '));
