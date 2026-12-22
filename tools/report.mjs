// Сводка: какие ароматы клиенты вписали сами. В журнал ничего не пишем, он открытый.
const nk=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const summary=(names,catalog)=>{const g=new Map();
 for(const n of names){const k=nk(n).split(' ').sort().join(' ');if(!k)continue;const o=g.get(k)||{c:0,n,k:nk(n)};o.c++;g.set(k,o)}
 const have=catalog.map(p=>nk(p.name)).filter(x=>x.length>2),a=[...g.values()].sort((x,y)=>y.c-x.c||x.n.localeCompare(y.n));
 if(!a.length)return'Клиенты пока ничего не вписали.';
 return`Что клиенты вписали в «Мою коллекцию»\nВсего записей: ${names.length}, разных ароматов: ${a.length}\n\n`+a.slice(0,40).map((o,i)=>`${i+1}. ${o.n}: ${o.c}${have.some(h=>(' '+o.k+' ').includes(' '+h+' '))?' (есть у вас)':''}`).join('\n')+(a.length>40?`\n\nи ещё ${a.length-40}`:'')};
export const wishes=async token=>{const out=[];let p='';do{const r=await fetch(`${process.env.FS_API||'https://firestore.googleapis.com'}/v1/projects/shpritz-app/databases/(default)/documents/wishes?pageSize=300${p&&'&pageToken='+encodeURIComponent(p)}`,{headers:{authorization:'Bearer '+token}});if(!r.ok)throw Error('База ответила '+r.status);const j=await r.json();for(const d of j.documents||[])if(d.fields?.name?.stringValue)out.push(d.fields.name.stringValue);p=j.nextPageToken||''}while(p);return out};
