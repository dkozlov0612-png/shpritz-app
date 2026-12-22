import {advise} from '../public/advisor.js';import assert from 'node:assert';
const m=(id,name,brand,n,desc,z,o={})=>({id,name,brand,notes:n,desc,sizes:z.map(([ml,eur])=>({ml,eur})),stock:true,date:id,isNew:'',...o});
const P=[m(1,'Molecule 01 + Champaca','Escentric Molecules',['флёрдоранж','чампака','Iso E Super'],'очень женственный, весной',[[1,4],[5,13],[10,25]],{isNew:'New 2026'}),
m(2,'Rose Fumée','Verra',['шафран','роза','уд','ваниль'],'дымный шлейф',[[1,5],[5,19]]),m(3,'Limone','Lumo',['лимон','бергамот','мускус'],'',[[1,3],[5,12]]),
m(4,'Cedar','Nord',['бергамот','кедр','ваниль'],'для мужчин',[[2,7],[5,15]]),m(5,'Off','Nord',['ваниль'],'',[[1,1]],{stock:false})];
const t=(q,ids,mine=[])=>{const r=advise(q,P,mine);console.log(q,'->',r.text,r.list.map(x=>x.p.id+':'+x.size.ml+' ['+x.r+']').join(' '));assert.deepEqual(r.list.map(x=>x.p.id).sort(),ids,q)};
t('хочу что-то с ванилью',[2,4]);t('тёплый с ванилью, без уда',[4]);t('Свежий на лето',[3,4]);t('подарок маме до 10 €',[1,2,3]);
t('цитрусовый до 12 евро 5 мл',[3]);t('похоже на Rose Fumée',[4]);t('что-то из Escentric Molecules',[1]);t('Похоже на мою коллекцию',[4],[P[2]]);t('привет',[]);t('не люблю розу, хочу древесный',[1,4]);t('новинки',[1]);assert.ok(!advise('хочу древесный',P,[]).text.includes('цветочные'));t('с кокосом до 1 €',[]);
