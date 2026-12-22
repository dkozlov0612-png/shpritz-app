// Разбор поста канала Shpritz. Используется на сервере.
const ALIAS={'абсолют чампаки':'чампака','абсолют жасмина':'жасмин','абсолют розы':'роза'};
// варианты написания брендов в постах
const BR={'Louis Vuitton':['LV'],'Haute Fragrance Company':['Haute Fragrance Company HFC','HFC Paris','HFC'],'Parfums BDK Paris':['BDK Parfums','BDK'],'Parfums de Marly':['Parfums de Marley','PDM'],'Matière Première':['Matiere Premiere'],'Initio':['Initio Parfums Prives','Initio Parfums Privés'],'Christian Provenzano':['Christian Provenzano Parfums'],'Chloé':['Chloe','CH L O E','C H L O E'],'Creed':['C R E E D'],'Celine':['C E L I N E'],'Kilian':['Kilian Paris','by Kilian'],'Kayali':['Kayali Fragrances'],'Goldfield & Banks':['Goldfield & Banks Australia'],'Sospiro':['Sospiro Perfumes'],'27 87 Perfumes':['27 87','2787'],'Fueguia 1833':['Fueguia'],'Maison Francis Kurkdjian':['MFK'],'Brunello Cucinelli':['di Brunello Cucinelli'],'The Gate':['The Gate Fragrances Paris'],'Samarkand Spirit':[],'Diptyque':[],'Hermès':['Hermes','Hermessence'],'Zielinski & Rozen':[],'Mes Bisous':[],'Christian Louboutin':[],'Obvious':[],'Grammatik Drammatik':[],'Etat Libre d’Orange':['Etat Libre d Orange'],'Osmassino':[],'Dr. Vranjes':['Dr Vranjes'],'Frédéric Malle':['Frederic Malle'],'Bois 1920':[],'Mancera':[],'Montale':[],'Jo Malone':[],'Penhaligon’s':["Penhaligon's"],'Acqua di Parma':[],'Juliette Has a Gun':[],'Valentino':[],'Burberry':[],'Loewe':[],'Balenciaga':[],'Tiziana Terenzi':[],'Maison Margiela':['Replica'],'Ormonde Jayne':[]};
const flat=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’`´‘]/g,"'").replace(/\s+/g,' ').trim();
const num=s=>+s.replace(',','.');
const EM='\\p{Extended_Pictographic}\\u200d\\ufe0f\\u{1f3fb}-\\u{1f3ff}\\u{1f1e6}-\\u{1f1ff}✦🤍';
const noEm=s=>s.replace(new RegExp(`[${EM}]+`,'gu'),' ').replace(/\s+/g,' ').trim();
const clean=s=>noEm(s).replace(/^[^\p{L}\p{N}«№]+/u,'').replace(/[^\p{L}\p{N})»!?™]+$/u,'').trim();
const GENERIC=/^(new(\s*20\d\d)?|(s a l e|sale)([\s\d]*(day)?)|available|bestseller|labr[iī]t|последн.*|доступ.*|осталось.*|можем распить.*|limited edition|редкий.*|travel size.*|эксклюзив.*|вновь.*)$/iu;
let cacheKey,cache;
const table=brands=>{if(cacheKey===brands)return cache;const m=new Map();for(const b of[...Object.keys(BR),...brands])m.set(flat(b),b);
 for(const[b,a]of Object.entries(BR)){const c=brands.find(x=>flat(x)===flat(b))||b;m.set(flat(b),c);for(const x of a)m.set(flat(x),c)}
 cacheKey=brands;return cache=[...m].filter(([k])=>k).sort((a,b)=>b[0].length-a[0].length)};
// где в строке бренд: позиция в исходной строке
const find=(s,T)=>{const chars=[...s],f=[],pos=[];let o=0;for(const c of chars){for(const x of flat(c)||(/\s/.test(c)?' ':'')){f.push(x);pos.push(o)}o+=c.length}const h=f.join('');
 for(const[k,b]of T){let i=-1;while((i=h.indexOf(k,i+1))>=0){const l=h[i-1],r=h[i+k.length];if((!l||!/[\p{L}\p{N}]/u.test(l))&&(!r||!/[\p{L}\p{N}]/u.test(r)))return{b,from:pos[i],to:pos[i+k.length]??s.length}}}return null};
const tidy=s=>clean(s).replace(/^(by|от|di|de chez)\s+/i,'').replace(/[\s,:]+(by|от|из коллекции|di)?$/i,'').replace(/\s*(extrait de parfum|eau de parfum)$/i,m=>m).trim();
const SEP=/\s+[—–-]\s*|\s*[—–]\s+|…|\.{2,}|\s*:\s+/;
export const parsePost=(text,brands=[])=>{
 const T=table(brands),src=text.replace(/[™®©]/g,'').normalize('NFKC').replace(/\u00a0/g,' '),L=src.split('\n').map(s=>s.replace(/\s+/g,' ').trim());
 const p={name:'',brand:'',byLevel:[[],[],[]],levels:[],sizes:[],desc:'',perfumer:'',isNew:'',stock:!/нет в наличии|sold ?out ?[❌❗❣]|распродано|\bsold\s*[❌❗❣‼]|[❌❗]\s*sold\b|^\W*sold\W*$/imu.test(src),decant:false};
 let i=L.findIndex(s=>clean(s)&&!GENERIC.test(clean(s))&&!/^\W*\d+\s*(ml|мл)/i.test(s));if(i<0)return p;
 if(/^\W*sample/iu.test(L[i]))return p;
 let head=clean(L[i]),end=i;
 if(head.includes('|')){[p.name,p.brand]=head.split('|').map(clean)}
 else{const sg=head.split(SEP).map(clean).filter(Boolean),f=find(sg[0]||'',T);
  if(f){p.brand=f.b;p.name=tidy(sg[0].slice(0,f.from))||tidy(sg[0].slice(f.to));
   const af=tidy(sg[0].slice(f.to));if(p.name&&sg[0].slice(0,f.from).trim()&&af&&/^(extrait|eau de|parfum|elixir|absolu|edp|limited)/i.test(af))p.name+=' '+af;
   if((!p.name||GENERIC.test(p.name))&&sg[1]&&sg[1].length<=45&&!GENERIC.test(sg[1]))p.name=tidy(sg[1]);
   if(!p.name||GENERIC.test(p.name)){p.name='';const j=L.findIndex((s,k)=>k>i&&clean(s)&&!GENERIC.test(clean(s)));if(j>0&&j<=i+3){p.name=tidy(L[j].split(/\s*:\s|\s+[—–-]\s/)[0]);if(p.name.length>45)p.name='';else end=/:\s/.test(L[j])?j-1:j}}}
  else{const g=sg[1]&&find(sg[1],T);p.name=tidy(sg[0]||head);if(g&&g.from===0)p.brand=g.b;
   else for(let k=i+1,n=0;k<L.length&&n<2;k++)if(clean(L[k])){n++;const h=find(L[k],T);if(h&&h.from<25){p.brand=h.b;break}}}}
 const oneDay=/1 day|один день|только сегодня/i.test(src),d=[];let tail=false;
 for(const s of L.slice(end+1)){let m;
  if(m=s.match(/(\d+(?:[.,]\d+)?)\s*(?:ml|мл)\.?\s*[-–—:=]?\s*((?:€\s*)?\d+(?:[.,]\d+)?.*)$/i)){
   const e=[...m[2].matchAll(/€\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*(?:€|eur|евро|🍋)/giu)].map(x=>num(x[1]||x[2])),ml=num(m[1]);
   if(e.length&&!/[❌]|sold/i.test(s)&&!p.sizes.some(z=>z.ml===ml))p.sizes.push({ml,eur:oneDay?e[0]:e.at(-1)});if(e.length)continue}
  if(/^\W*samples?\b/iu.test(s)){p.decant=true;tail=true;continue}
  if(m=s.match(/^[^\p{L}]*парфюм[её]ры?\s*[:—–-]\s*(.+)/iu)){p.perfumer=clean(m[1].split(/[.(]\s|,\s*(?=а |чьи|кто)/)[0]);continue}
  if((m=s.match(/^[^\p{L}]*([\p{L} ]{3,24}?)\s*[:：]\s*(.+)/u))){const t=m[1].trim().replace(/^c/i,'с'),k=/^(верх|начальн|старт)/i.test(t)?0:/^баз/i.test(t)?2:/^(сердц|средн|нот|ключевые нот)/i.test(t)?1:-1;
   const named=k<0&&!p.levels.length&&flat(t)===flat(p.name);
   if(k>=0||named){const v=noEm(m[2]).replace(/[.\s]+$/,'');p.levels.push([named?'Ноты':t[0].toUpperCase()+t.slice(1),v]);
    p.byLevel[named?1:k].push(...v.split(/[,;•]|\.\s| и (?!super)/).map(x=>clean(x)).filter(x=>x&&x.length<40).map(x=>ALIAS[x.toLowerCase()]||(/[а-яё]/i.test(x)?x.toLowerCase():x)));continue}}
  if(m=s.match(/^[^\p{L}]*(?:new|новинка)(?![\p{L}])\s*(20\d\d)?/iu)){if(!p.isNew)p.isNew=m[1]?'New '+m[1]:'New';if(clean(s).length<20)continue}
  if(tail||/^[\s—–_-]*$/.test(s)&&s||/для заказа|@iuliia|t\.me\/|https?:|нет в наличии|^\W*(sold|sale|available)\W*$/iu.test(s))continue;
  d.push(s)}
 const hn=L.slice(0,i+2).join(' ').match(/new\s*(20\d\d)/i);if(hn&&!p.isNew)p.isNew='New '+hn[1];
 p.name=p.name.replace(/\s*[—–-]?\s*new\s*20\d\d$/i,'').trim();p.byLevel=p.byLevel.map(a=>[...new Set(a)]);
 p.sizes.sort((a,b)=>a.ml-b.ml);if(p.sizes.length>=3)p.decant=true;p.desc=d.join('\n').replace(/\n{3,}/g,'\n\n').trim();return p};
