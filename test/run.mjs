import http from 'node:http';import fs from 'node:fs';import {execFileSync,spawn} from 'node:child_process';import assert from 'node:assert';
const dir=fs.mkdtempSync('/tmp/shp-');fs.cpSync('.',dir,{recursive:true,filter:f=>!f.includes('.git/')});process.chdir(dir);fs.rmSync('data/state.json',{force:true});
const post=fs.readFileSync('test/post.txt','utf8'),ch={username:'shpritzlv',type:'channel'},ph=u=>[{file_id:u,file_unique_id:u,width:800,height:800}];
let q=[{update_id:1,channel_post:{message_id:10,date:100,chat:ch,caption:post,photo:ph('a')}},
{update_id:2,message:{message_id:5,date:300,chat:{type:'private'},forward_origin:{type:'channel',chat:ch,message_id:7,date:50},caption:'Rose Test | Maison X\nВерхние ноты: лимон, мята\nНоты сердца: роза\nБазовые ноты: уд и ваниль.\n2 мл – 7,50 €',photo:ph('b')}},
{update_id:3,message:{message_id:6,date:300,chat:{type:'private'},forward_origin:{type:'channel',chat:{username:'evil'},message_id:8,date:50},text:'Fake | X\n1ml - 1€'}},
{update_id:4,channel_post:{message_id:11,date:110,chat:ch,text:'Всем доброе утро!'}},
{update_id:5,edited_channel_post:{message_id:10,date:100,edit_date:200,chat:ch,caption:post+'\nНет в наличии',photo:ph('a')}},
{update_id:6,channel_post:{message_id:12,date:120,chat:ch,media_group_id:'g',photo:ph('c')}},
{update_id:7,channel_post:{message_id:13,date:120,chat:ch,media_group_id:'g',caption:'Неизвестный Аромат\n1ml - 4€',photo:ph('d')}},
{update_id:8,message:{message_id:9,from:{id:1},chat:{id:1,type:'private'},text:'Отчёт'}},{update_id:9,message:{message_id:10,from:{id:2},chat:{id:2,type:'private'},text:'отчет'}}];const sent=[];
const om=Array.from({length:30},(_,i)=>({ZIP:'9'+i,NAME:'Rīgas pakomāts '+i,TYPE:'0',A0_NAME:'LV',A1_NAME:'Rīga',A5_NAME:'Brīvības iela',A7_NAME:''+i,X_COORDINATE:''+(24.1+i/100),Y_COORDINATE:'56.95'})).flatMap(x=>['LV','EE','LT'].map(c=>({...x,A0_NAME:c})));
const up={};let released=0;
const s=http.createServer(async(r,w)=>{let b=[];for await(const c of r)b.push(c);b=Buffer.concat(b);const j=o=>w.end(JSON.stringify(o)),u=r.url;
 if(u.endsWith('/getUpdates'))return j({ok:true,result:q.filter(x=>x.update_id>=JSON.parse(b).offset)});
 if(u.endsWith('/getChatMember'))return j({ok:true,result:{status:JSON.parse(b).user_id===1?'creator':'member'}});if(u.endsWith('/sendMessage')){sent.push(JSON.parse(b));return j({ok:true,result:{}})}
 if(u.includes('/documents/wishes'))return j({documents:['Chanel No 5','chanel no.5','Baccarat Rouge'].map(n=>({fields:{name:{stringValue:n}}}))});
 if(u.startsWith('/translate_a/'))return j([[['T:'+new URLSearchParams(b.toString()).get('q')]]]);
 if(u.endsWith('/getFile'))return j({ok:true,result:{file_path:'p/'+JSON.parse(b).file_id}});
 if(u.startsWith('/file/'))return w.end('jpg');if(u==='/om')return j(om);if(u.includes('/brands'))return j([{name:'Escentric Molecules'},{name:'D&#038;G'}]);
 if(u.startsWith('/v1beta1/')){if(u.includes(':populate')){const f=JSON.parse(b).files;return j({uploadRequiredHashes:Object.values(f),uploadUrl:B+'/up'})}if(u.includes('releases'))released++;return j({name:'sites/shpritz-app/versions/1'})}
 if(u.startsWith('/up/')){up[u]=b;return w.end()}
 w.statusCode=404;w.end()});
await new Promise(r=>s.listen(0,r));const B='http://localhost:'+s.address().port;
const run=f=>new Promise((ok,no)=>{const p=spawn('node',[f],{env:{...process.env,BOT_TOKEN:'T',TG_API:B,OMNIVA_URL:B+'/om',SITE_URL:B,FH_API:B,FS_API:B,TR_API:B,LIVE_URL:B,TOKEN:'x'},stdio:'inherit'});p.on('exit',c=>c?no(Error(f+' '+c)):ok())});
await run('tools/sync.mjs');let c=JSON.parse(fs.readFileSync('public/data/catalog.json'));
const by=i=>c.find(x=>x.id===i);assert.equal(c.length,3);
assert.equal(by(10).brand,'Escentric Molecules');assert.equal(by(10).name,'Molecule 01 + Champaca');assert.equal(by(10).stock,false);assert.equal(by(10).sizes.length,5);assert.equal(by(10).photo,'10-a.jpg');
assert.deepEqual(by(7).byLevel,[['лимон','мята'],['роза'],['уд','ваниль']]);assert.equal(by(7).sizes[0].eur,7.5);assert.ok(by(13).photo);assert.ok(by(10).tr.lv.startsWith('T:'));assert.ok(!by(13).tr.lv);assert.equal(JSON.parse(fs.readFileSync('public/data/notes.json'))['уд'].en,'oud');
assert.equal(JSON.parse(fs.readFileSync('public/data/lockers-ee.json')).length,30);assert.equal(JSON.parse(fs.readFileSync('data/review.json')).length,1);assert.ok(!fs.readFileSync('data/state.json','utf8').includes('Fake'));
await run('tools/sync.mjs');assert.equal(JSON.parse(fs.readFileSync('public/data/catalog.json')).length,3);
assert.equal(sent.length,1);assert.equal(sent[0].chat_id,1);assert.ok(sent[0].text.includes('1. Chanel No 5: 2'));await run('tools/deploy.mjs');assert.equal(released,1);s.close();console.log('ВСЕ ПРОВЕРКИ ПРОШЛИ',dir);
