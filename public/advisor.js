// Советник: подбор по нотам, описанию, бюджету и объёму. Работает на устройстве, бесплатно и без лимитов.
// [как называем, что может написать клиент, что ищем в нотах и описании]
const C=[
['цитрусы',/цитрус|лимон|апельсин|бергамот|грейпфрут|мандарин|лайм/,/цитрус|лимон|апельсин|бергамот|грейпфрут|мандарин|лайм|юдзу|citrus|lemon|bergamot|orange|grapefruit|mandarin/],
['свежие',/свеж|л[её]гк|лет[оа]м?(?![а-яё])|летн|жар[аук]|офис|на работу|каждый день|на день|дневн|чист/,/свеж|цитрус|лимон|бергамот|грейпфрут|мандарин|мят|морск|соль|вод[ан]|зел[её]н|чай|мускус|lemon|bergamot|mint|marine|sea|tea/],
['тёплые',/т[её]пл|зим|осен|уют|холодн|согрев/,/ванил|амбр|янтар|уд(?![а-яё])|корица|пряност|сандал|тонка|табак|мёд|мед(?![а-яё])|vanilla|amber|oud|cinnamon|sandal|tonka|tobacco/],
['сладкие',/сладк|десерт|гурман|вкусн/,/ванил|карамел|мёд|мед(?![а-яё])|шоколад|пралине|тонка|кокос|сахар|миндал|vanilla|caramel|honey|chocolate|praline|tonka|coconut/],
['вечерние',/вечер|свидан|клуб|вечерин|соблазн|сексуал|страст/,/уд(?![а-яё])|амбр|кож|пачул|ванил|шафран|ладан|табак|тубероз|жасмин|oud|amber|leather|patchouli|vanilla|saffron|incense|jasmine/],
['цветочные',/цвет[оыук]|цвет[а-яё]*чн|роз|жасмин|пион|весн|романт/,/роз|жасмин|пион|ирис|чампак|тубероз|фл[её]рдоранж|нероли|ландыш|фиалк|магноли|цвет|rose|jasmin|peony|iris|tuberose|neroli|violet|magnolia/],
['древесные',/древес|дерев|лес|кедр|сандал|ветивер/,/древес|кедр|сандал|ветивер|iso e super|пачул|сосн|кипарис|дуб|cedar|sandal|vetiver|wood|patchouli|pine/],
['фруктовые',/фрукт|ягод|персик|яблок|малин|вишн|груш/,/персик|яблок|малин|вишн|груш|слив|смородин|ягод|фиг|инжир|личи|манго|peach|apple|raspberry|cherry|pear|plum|currant|berry|fig|lychee/],
['пряные',/прян|остр|перец|перч|специ/,/перец|перц|шафран|корица|кардамон|имбир|гвоздик|пряност|pepper|saffron|cinnamon|cardamom|ginger|clove/],
['морские',/мор[еяс]|океан|пляж|солён|солен/,/морск|мор[ея](?![а-яё])|соль|океан|водоросл|marine|sea|salt/],
['кожаные и дымные',/кож[аеиу]|дым|табак|ладан/,/кож[аи]|дым|табак|ладан|бер[её]з|leather|smoke|tobacco|incense/],
['мускусные',/мускус|втор[аяо][а-яё]* кож|нежн|деликат|интимн/,/мускус|iso e super|амброксан|пудр|musk|ambroxan/]];
for(const c of C)c[1]=new RegExp('(?<![а-яё])(?:'+c[1].source+')');
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const num=s=>+s.replace(',','.');
// основа слова, чтобы «ванилью» совпало с «ваниль»
const stem=w=>w.length>3?w.replace(/(ями|ами|ого|ему|ой|ей|ью|ом|ем|ах|ях|ые|ий|ый|ая|а|я|ы|и|у|ю|е|о|ь)$/,''):w;
export const advise=(q,P,mine)=>{
 let t=' '+q.toLowerCase()+' ';const why=[];
 const cap=t.match(/(?:до|не дороже|максимум|бюджет)\s*(\d+(?:[.,]\d+)?)(?!\s*(?:мл|ml))/)||t.match(/(\d+(?:[.,]\d+)?)\s*(?:€|евро|eur)/),max=cap?num(cap[1]):0;
 const mm=t.match(/(\d+(?:[.,]\d+)?)\s*(?:мл|ml)/),ml=mm?num(mm[1]):0;
 // чего не хочет
 const no=[...t.matchAll(/(?:без|кроме|не люблю|не нравится|не нравятся|ненавижу|только не|не хочу)\s+((?:(?!\s(?:но|а|и хочу|хочу)\s)[^.,;!?])+)/g)].map(m=>m[1]);for(const n of no)t=t.replace(n,' ');
 const notes=[...new Set(P.flatMap(p=>p.notes))].filter(Boolean),has=(s,n)=>{const k=stem(n.toLowerCase());return k.length>1&&new RegExp(`(?<![a-zа-яё])${esc(k)}${k.length>4?'':'[а-яё]{0,2}(?![a-zа-яё])'}`,'i').test(s)};
 const ban=no.join(' '),banN=notes.filter(n=>has(ban,n)),banC=banN.length?[]:C.filter(c=>c[1].test(ban)),wantN=notes.filter(n=>has(t,n)&&!banN.includes(n)),want=C.filter(c=>c[1].test(t)&&!banC.includes(c));
 const girl=/женщин|женск|жен[аеуы](?![а-яё])|мам[аеуы]|девушк|подруг|сестр|для не[её]|(?<![а-яё])ей /.test(t),boy=/мужчин|мужск|муж[уа]?(?![а-яё])|пап[аеу]|парн|брат|друг[уа](?![а-яё])|для него|(?<![а-яё])ему /.test(t);
 const brand=[...new Set(P.map(p=>p.brand))].find(b=>b&&t.includes(b.toLowerCase()));
 const like=/похож|вроде|как у|аналог|замен|вместо/.test(t),ref=P.find(p=>p.name.length>2&&t.includes(p.name.toLowerCase()));
 const own=/коллекци|у меня|любим|избранн|закончил/.test(t)?mine:[];
 const isNew=/новин|нов(ое|ый|ые|енькое)/.test(t);
 const base=[...(ref?ref.notes:[]),...own.flatMap(p=>p.notes)].map(n=>n.toLowerCase());
 const any=wantN.length||want.length||girl||boy||brand||base.length||isNew;
 if(!any&&!max&&!ml)return{text:own.length||!/коллекци|у меня|любим|закончил/.test(t)?'Расскажите чуть подробнее: какие запахи нравятся, для кого аромат, на какой случай или на какую сумму.':'В «Моей коллекции» пока пусто. Отметьте любимые ароматы, и я подберу похожие.',list:[]};
 const res=[];
 for(const p of P){if(!p.stock||p===ref||own.includes(p))continue;const N=p.notes.join(', ').toLowerCase(),D=(p.desc||'').toLowerCase(),A=N+' '+D+' '+p.name.toLowerCase();
  if(p.notes.some(n=>banN.includes(n))||banC.some(c=>c[2].test(N)))continue;
  let z=p.sizes.filter(s=>(!ml||s.ml===ml)&&(!max||s.eur<=max));if(!z.length)continue;
  if(brand&&p.brand!==brand)continue;if(isNew&&!p.isNew)continue;
  const f=/женск|женщин|девушк/.test(D),m=/мужск|мужчин/.test(D),uni=/унисекс|unisex/.test(D);
  if(girl&&!boy&&m&&!f&&!uni||boy&&!girl&&f&&!m&&!uni)continue;
  let s=0;const r=[];
  for(const n of wantN)if(p.notes.includes(n)){s+=4;r.push(n)}
  for(const c of want){const hit=p.notes.filter(n=>c[2].test(n.toLowerCase()));if(hit.length){s+=2+Math.min(hit.length,3)*.5;r.push(...hit)}else if(c[2].test(D)||c[1].test(D)){s+=1;r.push('описание: '+c[0])}}
  const com=p.notes.filter(n=>base.includes(n.toLowerCase()));s+=com.length*2;r.push(...com);
  if(girl&&f||boy&&m)s+=1.5;
  if((wantN.length||want.length||base.length)&&!s)continue;
  res.push({p,s,r:[...new Set(r)].slice(0,3),size:z.at(-1).ml===ml||max?z.at(-1):z[0]})}
 res.sort((a,b)=>b.s-a.s||b.p.date-a.p.date);const list=res.slice(0,3);
 const crit=[...wantN,...want.map(c=>c[0]).filter(()=>!wantN.length),brand,isNew&&'новинки',ref&&'похоже на '+ref.name,own.length&&'по вашей коллекции',girl&&!boy&&'для неё',boy&&!girl&&'для него',max&&'до '+String(max).replace('.',',')+' €',ml&&String(ml).replace('.',',')+' мл',no.length&&'без: '+no.join(', ').trim()].filter(Boolean).join(', ');
 return{list,text:list.length?`Вот что подходит: ${crit}.`:`По запросу «${crit}» сейчас ничего нет в наличии. Попробуйте смягчить условия или напишите менеджеру.`}};
