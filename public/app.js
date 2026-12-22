// Shpritz Perfume: каталог, фильтры, корзина, картинка заказа
const load=async(f,d)=>{try{const r=await fetch('data/'+f+'.json');if(!r.ok)throw 0;return await r.json()}catch{return d}};
const[CFG,LOCKERS,RAW]=await Promise.all([load('settings',{}),load('lockers',[]),load('catalog',null)]);
const $=id=>document.getElementById(id),E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),eur=n=>n.toFixed(2).replace('.',',')+' €';
const SH=[[92,120,18],[104,104,6],[84,136,30],[112,96,4],[88,128,10],[98,112,40]];
const flacon=p=>{const[w,h,q]=SH[p.id%6],x=150-w/2,y=266-h,d='#bdbdbd',l='#ededed',k=p.id+'x'+(art.n=(art.n||0)+1),dark=p.id%2;
 return`<svg viewBox="0 0 300 300" aria-hidden="true"><defs><linearGradient id="g${k}" x2="0" y2="1"><stop stop-color="${l}"/><stop offset="1" stop-color="${d}"/></linearGradient><linearGradient id="m${k}"><stop stop-color="${dark?'#111':'#8b8b8b'}"/><stop offset=".25" stop-color="${dark?'#666':'#fafafa'}"/><stop offset=".5" stop-color="${dark?'#1c1c1c':'#b5b5b5'}"/><stop offset=".8" stop-color="${dark?'#3a3a3a':'#ededed'}"/><stop offset="1" stop-color="${dark?'#000':'#777'}"/></linearGradient><linearGradient id="s${k}"><stop stop-color="#000" stop-opacity=".28"/><stop offset=".14" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".84" stop-color="#fff" stop-opacity="0"/><stop offset=".92" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><radialGradient id="h${k}"><stop stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="150" cy="268" rx="${w*.75}" ry="8" fill="url(#h${k})"/><rect x="130" y="${y-60}" width="40" height="52" rx="2" fill="url(#m${k})"/><rect x="137" y="${y-9}" width="26" height="11" fill="url(#m${k})"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="#eef0f1"/><rect x="${x+5}" y="${y+12}" width="${w-10}" height="${h-25}" rx="${Math.max(q-5,2)}" fill="url(#g${k})" opacity=".92"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="url(#s${k})" stroke="#0002"/><rect x="${x+16}" y="${y+h*.4}" width="${w-32}" height="${h*.3}" fill="#fff"/><path d="M${x+26} ${y+h*.52}H${x+w-26}M${x+34} ${y+h*.6}H${x+w-34}" stroke="#111" stroke-width="1.5"/></svg>`};
const art=p=>p.photo?`<img src="photos/${encodeURIComponent(p.photo)}" alt="" loading="lazy" decoding="async">`:flacon(p);
const P=(RAW||[]).map(p=>({...p,notes:p.byLevel.flat()})),byId=new Map(P.map(p=>[p.id,p])),TOP=Math.max(10,Math.ceil(Math.max(0,...P.map(p=>Math.min(...p.sizes.map(s=>s.eur))))/5)*5,...P.flatMap(p=>p.sizes.map(s=>Math.ceil(s.eur))));
let cart=[],loc=null,zip='';
try{const s=JSON.parse(localStorage.shpritz||'{}');cart=(s.cart||[]).filter(c=>byId.get(c.id)?.stock&&byId.get(c.id).sizes.some(z=>z.ml===c.ml));loc=LOCKERS.find(l=>l.z===s.loc)||null}catch{}
const save=()=>{try{localStorage.shpritz=JSON.stringify({cart,loc:loc?.z})}catch{}$('cn').textContent=cart.reduce((a,c)=>a+c.q,0)};
const F0=()=>({brand:'',notes:[[],[],[]],perf:'',ml:'',max:TOP,isNew:false,stock:false});let F=F0(),q='';
const uniq=a=>[...new Set(a.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
const priceOf=p=>F.ml?p.sizes.find(s=>s.ml==F.ml)?.eur:Math.min(...p.sizes.map(s=>s.eur));
const found=()=>P.filter(p=>(!F.brand||p.brand===F.brand)&&F.notes.every((a,i)=>a.every(n=>p.byLevel[i].includes(n)))&&(!F.perf||p.perfumer===F.perf)&&priceOf(p)<=F.max&&(!F.isNew||p.isNew)&&(!F.stock||p.stock)&&(p.name+p.brand+p.notes.join()+p.perfumer).toLowerCase().includes(q.toLowerCase().trim())).sort((a,b)=>({up:priceOf(a)-priceOf(b),down:priceOf(b)-priceOf(a),az:a.name.localeCompare(b.name)}[$('sort').value]??(!!b.isNew-!!a.isNew||b.date-a.date)));
const chip=(a,v,on,l=v)=>`<button class="${a==='brand'?'tab':'opt'}" data-a="${a}" data-v="${E(v)}" aria-pressed="${!!on}">${E(l)}</button>`;
const list=()=>{const r=found(),k=F.notes.flat().length+!!F.perf+!!F.ml+(F.max<TOP)+F.isNew+F.stock;
 $('fn').textContent=k?'('+k+')':'';$('n').textContent=r.length?'Найдено: '+r.length:'';
 $('brands').innerHTML=chip('brand','',!F.brand,'Все бренды')+uniq(P.map(p=>p.brand)).map(b=>chip('brand',b,F.brand===b)).join('');
 $('grid').innerHTML=r.map(p=>`<button class="card ${p.stock?'':'off'}" data-a="open" data-v="${p.id}"><span class="art">${art(p)}${!p.stock?'<span class="tag">Нет в наличии</span>':p.isNew?`<span class="tag">${E(p.isNew)}</span>`:''}</span><span class="cap">${E(p.brand)}</span><h3>${E(p.name)}</h3><span class="p">${F.ml?F.ml+' мл, ':'от '}${eur(priceOf(p))}</span></button>`).join('');if(!P.length)$('n').textContent=RAW?'Каталог скоро появится.':'Не получилось загрузить каталог. Проверьте интернет и откройте приложение ещё раз.';else if(!r.length)$('n').innerHTML='Ничего не нашлось. <button class="link" data-a="reset">Сбросить фильтры</button>'};
const show=(h,w)=>{$('dlg').className=w?'wide':'';$('box').innerHTML=h;if(!$('dlg').open)$('dlg').showModal()};
const X='<button data-a="close" aria-label="Закрыть"><svg class="i" viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19"/></svg></button>';
const bar=t=>`<div class="bar"><h2>${E(t)}</h2>${X}</div>`;
const details=p=>`<dl>${p.perfumer?`<dt>Парфюмер</dt><dd>${E(p.perfumer)}</dd>`:''}${p.levels.map(l=>`<dt>${E(l[0])}</dt><dd>${E(l[1])}</dd>`).join('')}</dl>`;
let cur,ml;
const product=()=>{const p=cur;show(`<div class="bar"><span class="cap">${E(p.brand)}</span>${X}</div><div class="two"><span class="art big">${art(p)}</span><div class="col"><div><h1>${E(p.name)}</h1>${p.isNew?`<span class="mute">${E(p.isNew)}</span>`:''}</div><div class="sizes">${p.sizes.map(s=>`<button class="size" data-a="ml" data-v="${s.ml}" aria-pressed="${s.ml===ml}"><span>${s.ml} мл</span><span class="mute">${eur(s.eur)}</span></button>`).join('')}</div><button class="go" data-a="add" ${p.stock?'':'disabled'}>${p.stock?'В корзину, '+eur(p.sizes.find(s=>s.ml===ml).eur):'Нет в наличии'}</button>${details(p)}<p class="desc">${E(p.desc)}</p></div></div>`,1)};
let opened=[0];
const filters=()=>show(bar('Фильтр')+['Верхние ноты','Средние ноты','Базовые ноты'].map((t,i)=>`<details data-i="${i}" ${opened.includes(i)?'open':''}><summary class="cap">${t}</summary><div>${uniq(P.flatMap(p=>p.byLevel[i])).map(n=>chip('note',i+'|'+n,F.notes[i].includes(n),n)).join('')}</div></details>`).join('')+`<div class="col after" style="margin-top:24px">
<label><span class="cap">Объём</span><select id="fml"><option value="">Любой</option>${[...new Set(P.flatMap(p=>p.sizes.map(s=>s.ml)))].sort((a,b)=>a-b).map(m=>`<option value="${m}" ${F.ml==m?'selected':''}>${m} мл</option>`).join('')}</select></label>
<label><span class="sum"><span class="cap">Цена до</span><span id="mx">${eur(F.max)}</span></span><input id="fmax" type="range" min="1" max="${TOP}" value="${F.max}"></label>
<label><span class="cap">Парфюмер</span><select id="fperf"><option value="">Любой</option>${uniq(P.map(p=>p.perfumer)).map(x=>`<option ${F.perf===x?'selected':''}>${E(x)}</option>`).join('')}</select></label>
<div>${chip('new','1',F.isNew,'Только новинки')}${chip('stock','1',F.stock,'Только в наличии')}</div><button class="go" data-a="close" id="fgo">Показать: ${found().length}</button><button class="link" data-a="reset">Сбросить</button></div>`);
$('box').addEventListener('toggle',e=>{if(e.target.dataset.i){const i=+e.target.dataset.i;opened=opened.filter(x=>x!==i);if(e.target.open)opened.push(i)}},true);
const lines=()=>cart.map(c=>{const p=byId.get(c.id),s=p.sizes.find(s=>s.ml===c.ml);return{...c,p,sum:s.eur*c.q}}),goods=()=>lines().reduce((a,l)=>a+l.sum,0);
// Пакомат: по индексу ищем ближайшие, по тексту ищем в названии и адресе
let hits=[],zt,zs='';
const findLock=()=>{clearTimeout(zt);zt=setTimeout(async()=>{const t=zip.trim(),d=t.match(/^(?:lv)?[\s-]*(\d{4})$/i)?.[1];zs='';
 if(d){try{const r=await(await fetch('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&maxLocations=1&countryCode=LVA&postal=LV-'+d,{signal:AbortSignal.timeout(8000)})).json(),g=r.candidates?.[0]?.location;if(!g)throw 0;
   const k=Math.cos(g.y*Math.PI/180);hits=LOCKERS.map(l=>({l,d:Math.hypot((l.x-g.x)*k,l.y-g.y)*111})).sort((a,b)=>a.d-b.d).slice(0,5).map(h=>({...h.l,km:h.d}))}catch{hits=[];zs='По индексу не нашли. Напишите город или улицу.'}}
 else if(t.length>2&&!/^(lv)?[\s-]*\d*$/i.test(t)){const w=t.toLowerCase().split(/[\s,]+/).filter(Boolean);hits=LOCKERS.filter(l=>w.every(x=>(l.n+' '+l.a+' '+l.c).toLowerCase().includes(x))).slice(0,8);if(!hits.length)zs='Ничего не нашли. Попробуйте индекс или латышское название.'}
 else hits=[];if(t===zip.trim()&&$('locks'))$('locks').innerHTML=lockHtml()},350)};
const lockHtml=()=>hits.map(l=>`<button class="lock" data-a="lock" data-v="${E(l.z)}" aria-pressed="${loc?.z===l.z}">${E(l.n)}<br><span class="mute">${E(l.a)}${l.km!=null?', '+l.km.toFixed(1).replace('.',',')+' км':''}</span></button>`).join('')+(zs?`<p class="mute">${zs}</p>`:'');
const ship=()=>CFG.omniva||0;
const totals=()=>`<div class="sum"><span>Ароматы</span><span>${eur(goods())}</span></div><div class="sum"><span>Omniva</span><span>${!loc?'выберите пакомат':CFG.omniva==null?'цену сообщит менеджер':eur(CFG.omniva)}</span></div><div class="sum tot"><span>Итого</span><span>${eur(goods()+(loc?ship():0))}</span></div><button class="go" data-a="pic" ${loc?'':'disabled'}>${loc?'Сделать картинку заказа':'Сначала выберите пакомат'}</button>`;
const cartView=()=>show(bar('Корзина')+(cart.length?`<div>${lines().map((l,i)=>`<div class="row"><div><span class="cap">${E(l.p.brand)}</span><br>${E(l.p.name)}<br><span class="mute">${l.ml} мл</span></div><span>${eur(l.sum)}</span><div class="qty"><button data-a="dec" data-v="${i}" aria-label="Меньше">−</button>${l.q}<button data-a="inc" data-v="${i}" aria-label="Больше">+</button></div></div>`).join('')}</div>
<div><label><span class="cap">Пакомат Omniva</span><span class="mute">Почтовый индекс, город или улица</span><input id="zip" autocomplete="postal-code" placeholder="LV-1010" maxlength="60" value="${E(zip)}"></label><div id="locks">${lockHtml()}</div>${loc&&!hits.some(h=>h.z===loc.z)?`<p id="chosen" style="margin:10px 0 0">Выбран: ${E(loc.n)}, ${E(loc.a)}</p>`:''}</div><div style="display:grid;gap:10px">${totals()}</div>`:'<p>Пока пусто. Выберите аромат в каталоге.</p>'));
let blob;
const draw=async()=>{try{await Promise.all([400,600].map(w=>document.fonts.load(w+' 40px Quicksand','A1')))}catch{}
 const W=1080,M=80,L=lines(),c=document.createElement('canvas'),x=c.getContext('2d');
 const f=(w,s,sp=0)=>{x.font=`${w} ${s}px Quicksand,-apple-system,"Helvetica Neue",Arial,sans-serif`;if('letterSpacing'in x)x.letterSpacing=sp+'px'};
 const wrapT=(t,w)=>{const o=[''];for(const s of t.split(' ')){const n=(o.at(-1)+' '+s).trim();if(x.measureText(n).width>w&&o.at(-1))o.push(s);else o[o.length-1]=n}return o};
 f(400,40);const rows=L.map(l=>({...l,n:wrapT(l.p.name,W-2*M-230)}));
 const H=440+rows.reduce((a,r)=>a+r.n.length*52+150,0)+500;c.width=W;c.height=H;
 const ink=()=>x.fillStyle='#0a0a0a',mute=()=>x.fillStyle='#666',rule=(y,h=2,k='#dedede')=>{x.fillStyle=k;x.fillRect(M,y,W-2*M,h);ink()};
 const right=(t,yy)=>{x.textAlign='right';x.fillText(t,W-M,yy);x.textAlign='left'};
 x.fillStyle='#fff';x.fillRect(0,0,W,H);ink();x.save();x.translate(W/2-431*.95,60-298*.95);x.scale(.95,.95);for(const p of document.querySelectorAll('.lg'))x.fill(new Path2D(p.getAttribute('d')));x.restore();
 f(400,32);mute();x.textAlign='center';x.fillText('Заказ от '+new Date().toLocaleDateString('ru-RU'),W/2,350);x.textAlign='left';rule(395);
 let y=460;for(const r of rows){f(600,28,3);x.fillText(r.p.brand.toUpperCase(),M,y);y+=52;f(400,40);right(eur(r.sum),y);for(const s of r.n){x.fillText(s,M,y);y+=52}
  f(400,32);mute();x.fillText(r.ml+' мл'+(r.q>1?' × '+r.q:''),M,y-4);rule(y+30);y+=98}
 f(600,28,3);x.fillText('OMNIVA',M,y);y+=52;f(400,36);right(CFG.omniva==null?'уточняется':eur(CFG.omniva),y);for(const s of wrapT(loc.n,W-2*M-230)){x.fillText(s,M,y);y+=48};f(400,32);mute();x.fillText(loc.a,M,y);
 y+=60;rule(y,3,'#0a0a0a');y+=90;f(400,54);x.fillText('Итого',M,y);right(eur(goods()+ship()),y);return c};
const picView=async()=>{const c=await draw();blob=await new Promise(r=>c.toBlob(r,'image/png'));
 show(bar('Картинка заказа')+`<img id="pic" alt="Заказ на ${eur(goods()+ship())}" src="${c.toDataURL()}"><button class="go" data-a="share">Поделиться</button><p id="msg" class="mute" style="margin:0" role="status">Отправьте картинку менеджеру в удобном приложении.</p><div class="pair">${[['Telegram',CFG.telegram],['Instagram',CFG.instagram]].map(([n,u])=>u?`<a href="${E(u)}" target="_blank" rel="noopener">${n}</a>`:`<button data-a="nolink" data-v="${n}">${n}</button>`).join('')}</div><button class="link" data-a="cart">Назад в корзину</button>`)};
const A={close:()=>$('dlg').close(),open:v=>{cur=byId.get(+v);ml=cur.sizes[0].ml;product();$('dlg').scrollTop=0},ml:v=>{ml=+v;product()},
 add:()=>{const h=cart.find(c=>c.id===cur.id&&c.ml===ml);h?h.q++:cart.push({id:cur.id,ml,q:1});save();cartView();$('dlg').scrollTop=0},
 brand:v=>{F.brand=v;list()},note:v=>{const[i,n]=v.split('|'),a=F.notes[i];F.notes[i]=a.includes(n)?a.filter(x=>x!==n):[...a,n];list();filters()},new:()=>{F.isNew=!F.isNew;list();filters()},stock:()=>{F.stock=!F.stock;list();filters()},
 reset:()=>{F=F0();q=$('q').value='';list();$('dlg').close()},inc:v=>{cart[v].q++;save();cartView()},dec:v=>{if(--cart[v].q<1)cart.splice(v,1);save();cartView()},
 lock:v=>{loc=LOCKERS.find(l=>l.z===v);save();cartView()},pic:picView,cart:cartView,
 nolink:v=>$('msg').textContent=`Ссылку на ваш ${v} добавим, когда вы её пришлёте.`,
 share:async()=>{const f=new File([blob],'shpritz-order.png',{type:'image/png'});try{if(!navigator.canShare?.({files:[f]}))throw 0;await navigator.share({files:[f]})}catch(e){if(e?.name!=='AbortError')$('msg').textContent='Этот браузер не умеет делиться картинкой. Удерживайте картинку, чтобы сохранить, или сделайте скриншот.'}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v);else if(e.target===$('dlg'))$('dlg').close()});
$('openCart').onclick=$('fab').onclick=cartView;$('sort').onchange=list;$('openQ').onclick=()=>{const h=$('find').hidden=!$('find').hidden;$('openQ').setAttribute('aria-expanded',!h);h?(q=$('q').value='',list()):$('q').focus()};$('openF').onclick=filters;
$('q').oninput=e=>{q=e.target.value;list()};
$('box').addEventListener('input',e=>{const t=e.target;if(t.id==='zip'){zip=t.value;findLock()}else if(t.id==='fmax'){F.max=+t.value;$('mx').textContent=eur(F.max)}else if(t.id==='fml')F.ml=t.value;else if(t.id==='fperf')F.perf=t.value;
 if(/^f(max|ml|perf)$/.test(t.id)){list();$('fgo').textContent='Показать: '+found().length}});
save();list();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
