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
// то же на латышском и английском
const X=["citr|lemon|orange|bergamot|grapefruit|lime|apelsīn|greipfr|laim|mandar", "fresh|light|summer|hot weather|office|work|everyday|daily|clean|svaig|viegl|vasar|karst|biroj|darb|ikdien|tīr", "warm|winter|autumn|cozy|cosy|cold|silt|ziem|ruden|mājīg|auks", "sweet|dessert|gourmand|sald|desert", "evening|date|night|party|sexy|seduc|vakar|randi|ballīt|seksīg", "floral|flower|rose|jasmin|peony|romantic|spring|zied|roz|jasmīn|peonij|romantis|pavasar", "wood|cedar|sandal|vetiver|kok(?!os)|ciedr|mež", "fruit|berr|peach|apple|cherry|augļ|augl|ogu|persik|ābol|ķirš", "spic|pepper|garšviel|pikant|pipar", "sea(?!\\p{L})|ocean|marine|beach|aquatic|jūr|okeān|pludmal", "leather|smok|tobacco|incense|āda|ādas|dūm|tabak|vīrak", "musk|skin|soft|delicate|maig"];
C.forEach((c,i)=>c[1]=new RegExp('(?<!\\p{L})(?:'+c[1].source+'|'+X[i]+')','u'));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const num=s=>+s.replace(',','.');
// основа слова, чтобы «ванилью» совпало с «ваниль»
const stem=w=>/[а-яё]/i.test(w)?(w.length>3?w.replace(/(ями|ами|ого|ему|ой|ей|ью|ом|ем|ах|ях|ые|ий|ый|ая|а|я|ы|и|у|ю|е|о|ь)$/,''):w):w.length>4?w.replace(/(iem|ām|ēm|īm|as|es|is|us|ai|ei|am|im|um|u|a|e|i|s|š)$/,''):w.length>2?w.replace(/[saeš]$/,''):w;
export const advise=(q,P,mine,{lang='ru',names=n=>[n]}={})=>{
 let t=' '+q.toLowerCase()+' ';
 const cap=t.match(/(?:до|не дороже|максимум|бюджет|līdz|lidz|ne vairāk kā|budžets|up to|under|below|less than|max|budget)\s*(\d+(?:[.,]\d+)?)(?!\s*(?:мл|ml))/)||t.match(/(\d+(?:[.,]\d+)?)\s*(?:€|евро|eur|eiro)/),max=cap?num(cap[1]):0;
 const mm=t.match(/(\d+(?:[.,]\d+)?)\s*(?:мл|ml)/),ml=mm?num(mm[1]):0;
 // чего не хочет
 const ref=P.find(p=>p.name.length>2&&t.includes(p.name.toLowerCase())),brand=[...new Set(P.map(p=>p.brand))].find(b=>b&&t.includes(b.toLowerCase()));for(const x of[ref?.name,brand])if(x)t=t.replace(x.toLowerCase(),' ');
 const no=[...t.matchAll(new RegExp('(?<!\\p{L})(?:без|кроме|не люблю|не нравится|не нравятся|ненавижу|только не|не хочу|bez|izņemot|nepatīk|negribu|without|except|hate|not|don.?t like'+(lang==='en'?'|no':'')+')\\s+((?:(?!\\s(?:но|а|и хочу|хочу|bet|un gribu|gribu|but|and want|i want|want)\\s)[^.,;!?])+)','gu'))].map(m=>m[1]);for(const n of no)t=t.replace(n,' ');
 const notes=[...new Set(P.flatMap(p=>p.notes))].filter(Boolean),has=(s,n)=>names(n).some(m=>{const k=stem(m.toLowerCase());return k.length>1&&new RegExp(`(?<!\\p{L})${esc(k)}${k.length>4?'':'\\p{L}{0,2}(?!\\p{L})'}`,'iu').test(s)});
 const ban=no.join(' '),banN=notes.filter(n=>has(ban,n)),banC=banN.length?[]:C.filter(c=>c[1].test(ban)),wantN=notes.filter(n=>has(t,n)&&!banN.includes(n)),want=C.filter(c=>c[1].test(t)&&!banC.includes(c));
 const girl=/(?<!\p{L})(?:woman|women|her|mom|mum|mother|wife|girl\p{L}*|sister|feminine|female)(?!\p{L})|sieviet|viņai|mamm|mātei|sievai|meiten|draudzen|māsai|женщин|женск|жен[аеуы](?![а-яё])|мам[аеуы]|девушк|подруг|сестр|для не[её]|(?<![а-яё])ей /u.test(t),boy=/(?<!\p{L})(?:man|men|him|dad|father|husband|boyfriend|brother|masculine|male)(?!\p{L})|vīriet|viņam|tētim|tēvam|vīram|puis|brālim|draugam|мужчин|мужск|муж[уа]?(?![а-яё])|пап[аеу]|парн|брат|друг[уа](?![а-яё])|для него|(?<![а-яё])ему /u.test(t);
 const own=/коллекци|у меня|любим|избранн|закончил|kolekcij|man ir|mīļāk|beidz|collection|i have|favou?rite|ran out/.test(t)?mine:[];
 const isNew=/новин|нов(ое|ый|ые|енькое)|jaunum|jaunāk|(?<!\p{L})new(?!\p{L})/u.test(t);
 const base=[...(ref?ref.notes:[]),...own.flatMap(p=>p.notes)].map(n=>n.toLowerCase());
 const any=wantN.length||want.length||girl||boy||brand||base.length||isNew;
 if(!any&&!max&&!ml)return{kind:'ask',text:own.length||!/коллекци|у меня|любим|закончил|kolekcij|collection/.test(t)?'Расскажите чуть подробнее: какие запахи нравятся, для кого аромат, на какой случай или на какую сумму.':'В «Моей коллекции» пока пусто. Отметьте любимые ароматы, и я подберу похожие.',list:[]};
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
 const crit=[...wantN,...want.map(c=>c[0]).filter(()=>!wantN.length),brand,isNew&&'новинки',ref&&'похоже на '+ref.name,own.length&&'по вашей коллекции',girl&&!boy&&'для неё',boy&&!girl&&'для него',max&&'до '+String(max).replace('.',',')+' €',ml&&String(ml).replace('.',',')+' мл',no.length&&'без: '+no.join(', ').trim()].filter(Boolean);
 return{list,crit,kind:list.length?'ok':'none',text:(list.length?'Вот что подходит: ':'Сейчас ничего нет в наличии по запросу: ')+crit.join(', ')+'.'}};
