// Разбор поста канала. Используется и на сервере, и в приложении.
const ALIAS={'абсолют чампаки':'чампака','абсолют жасмина':'жасмин','абсолют розы':'роза'};
const norm=s=>s.toLowerCase().replace(/[’`´]/g,"'").replace(/\s+/g,' ').trim();
const num=s=>+s.replace(',','.');
const clean=s=>s.replace(/^[^\p{L}\p{N}]+/u,'').replace(/[^\p{L}\p{N})!?.'"»]+$/u,'').trim();
const findBrand=(head,brands)=>{const h=norm(head);
 for(const b of [...brands].sort((a,b)=>b.length-a.length)){const n=norm(b);if(!n)continue;
  if(h===n)return{brand:b,name:''};
  if(h.endsWith(' '+n))return{brand:b,name:head.slice(0,head.length-n.length)};
  if(h.startsWith(n+' '))return{brand:b,name:head.slice(n.length)}}
 return null};
export const parsePost=(text,brands=[])=>{
 const L=text.split('\n').map(s=>s.replace(/\s+/g,' ').trim()),i0=L.findIndex(s=>clean(s));
 const p={name:'',brand:'',byLevel:[[],[],[]],levels:[],sizes:[],desc:'',perfumer:'',isNew:'',stock:!/нет в наличии|sold ?out|распродано/i.test(text)};
 if(i0<0)return p;
 const head=clean(L[i0]);
 if(head.includes('|'))[p.name,p.brand]=head.split('|').map(clean);
 else{const f=findBrand(head,brands);if(f){p.brand=f.brand;p.name=clean(f.name).replace(/\s*(?:by|от|[-–—])$/i,'')||f.brand}else p.name=head}
 const d=[];
 for(const s of L.slice(i0+1)){let m;
  if(m=s.match(/(\d+(?:[.,]\d+)?)\s*(?:ml|мл)\.?\s*[-–—:=]?\s*(?:€\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*(?:€|eur|евро))/i))p.sizes.push({ml:num(m[1]),eur:num(m[2]||m[3])});
  else if(m=s.match(/^[^\p{L}]*парфюм[её]р\s*:\s*(.+)/iu))p.perfumer=m[1].trim();
  else if((m=s.match(/^[^\p{L}]*([\p{L} ]{3,24})\s*:\s*(.+)/u))&&/^(верх|начальн|сердц|средн|ноты сердца|нота сердца|баз)/i.test(m[1])){
   const i=/^(верх|начальн)/i.test(m[1])?0:/^баз/i.test(m[1])?2:1;
   p.levels.push([m[1].trim(),m[2].trim()]);
   p.byLevel[i].push(...m[2].split(/[,;•]| и /).map(x=>x.replace(/[.\s]+$/,'').trim()).filter(Boolean).map(x=>ALIAS[x.toLowerCase()]||x))}
  else if(m=s.match(/^[^\p{L}]*(?:new|новинка)\b\s*(\d{4})?/iu))p.isNew=m[1]?'New '+m[1]:'New';
  else if(!/^[^\p{L}]*sample/iu.test(s)&&!/^[^\p{L}]*нет в наличии\W*$/iu.test(s))d.push(s);
 }
 p.sizes.sort((a,b)=>a.ml-b.ml);p.desc=d.join('\n').replace(/\n{3,}/g,'\n\n').trim();return p};
