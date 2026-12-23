# Вход клиента, перенос на другой телефон, ИИ-чат; Firebase и сервер ИИ имитируются
import json,re
from playwright.sync_api import sync_playwright as S
O='/home/claude/tmp/';H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};db={};users={};ai=[];mode=['ok']
def fs(r):
    q=r.request;J=lambda o,s=200:r.fulfill(status=s,json=o,headers=H)
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=H)
    if '/users/' not in q.url:return J({},404)
    u=q.url.split('/users/')[1];assert q.headers['authorization']=='Bearer T'+u
    if q.method=='GET':return J(db[u]) if u in db else J({},404)
    if q.method=='DELETE':db.pop(u,None);return J({})
    db[u]=json.loads(q.post_data);J({})
def idp(r):
    q=r.request
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=H)
    b=json.loads(q.post_data);J=lambda o,s=200:r.fulfill(status=s,json=o,headers=H);m=re.search(r'accounts:(\w+)',q.url)[1]
    if m=='delete':users.clear();return J({})
    e=b['email']
    if m=='signUp':
        if e in users:return J({'error':{'message':'EMAIL_EXISTS'}},400)
        users[e]=(b['password'],f'U{len(users)+1}')
    if e not in users or users[e][0]!=b['password']:return J({'error':{'message':'INVALID_LOGIN_CREDENTIALS'}},400)
    J({'idToken':'T'+users[e][1],'refreshToken':'R','localId':users[e][1],'email':e,'expiresIn':'3600'})
def bot(r):
    if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=H)
    d=json.loads(r.request.post_data);ai.append(d)
    r.fulfill(json={'text':'Попробуйте <b>этот</b> аромат.','ids':['i798'],'left':9} if mode[0]=='ok' else {'off':mode[0]},headers=H)
with S() as p:
    b=p.chromium.launch()
    def ph(l='ru',on=True,skip=True):
        c=b.new_context(viewport={'width':390,'height':844},locale=l);c.route('**/firestore.googleapis.com/**',fs);c.route('**/identitytoolkit.googleapis.com/**',idp);c.route('**/__/firebase/init.json',lambda r:r.fulfill(json={'apiKey':'k'}));c.route('**/fonts.*/**',lambda r:r.abort());c.route('**/www.gstatic.com/**',lambda r:r.abort());c.route('https://ai.test/**',bot)
        if on:c.route('**/data/settings.json',lambda r:r.fulfill(json={**json.load(open('public/data/settings.json')),'ai':'https://ai.test/','login':True,'google':True}))
        g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8151/');g.wait_for_selector('.card');skip and on and g.click('[data-a=skip]');return g
    off=ph(on=False);off.click('#openMy');print('выключено: вход',off.locator('.acc').count());off.click('[data-a=close]');off.click('[data-a=adv]');print(off.inner_text('.bar h2'))
    g=ph();g.click('.own >> nth=0');g.click('.card >> nth=1');g.click('[data-a=add]');g.click('[data-a=close]');g.click('#openMy');g.screenshot(path=O+'c1.png');g.fill('#me-first','Anna');g.click('[data-a=mailUi]');g.fill('#ac-mail','anna@example.com');g.fill('#ac-pw','longenough1');g.click('[name=in]');g.wait_for_selector('#acErr:not([hidden])');print(g.inner_text('#acErr'));g.fill('#ac-pw','longenough1');g.screenshot(path=O+'c2.png');g.click('[name=up]');g.wait_for_selector('text=Вы вошли');g.wait_for_timeout(300);d=json.loads(db['U1']['fields']['j']['stringValue']);print('в аккаунте:',len(d['my']['col']),d['me']['first'],len(d['cart']))
    h=ph('lv');h.click('.hrt:not(.own) >> nth=3');h.click('#openMy');h.click('[data-a=mailUi]');h.fill('#ac-mail','anna@example.com');h.fill('#ac-pw','longenough1');h.click('[name=in]');h.wait_for_selector('text=Jūs esat pieslēdzies');h.wait_for_timeout(300);print('второй телефон:',h.locator('.four .tab').all_inner_texts(),h.input_value('#me-first'),h.inner_text('#cn'));print('кириллица LV:',re.findall('[^\n]*[а-яё][^\n]*',h.inner_text('#box')));h.screenshot(path=O+'c3.png')
    h.fill('#me-last','Kalna');h.wait_for_timeout(1900);g.reload();g.wait_for_selector('.card');g.wait_for_timeout(500);g.click('#openMy');print('первый обновился:',g.input_value('#me-last'),g.locator('.four .tab').all_inner_texts())
    g.click('[data-a=priv]');print(len(g.inner_text('#box')));g.click('[data-a=close]')
    g.click('[data-a=adv]');g.screenshot(path=O+'c4.png');g.click('[data-a=aiGo]');g.fill('#aiq','дорогой отель <i>');g.keyboard.press('Enter');g.wait_for_selector('.mine');g.wait_for_timeout(400);g.screenshot(path=O+'c5.png');mode[0]='you';g.fill('#aiq','свежий до 15 €');g.click('[data-a=aiSend]');g.wait_for_timeout(500);print(g.locator('.bot').last.inner_text(),'| отправлено реплик',len(ai[-1]['msgs']));n=len(ai);g.fill('#aiq','роза');g.click('[data-a=aiSend]');g.wait_for_timeout(300);print('лимит держит:',len(ai)==n)
    n=ph('en',skip=False);n.screenshot(path=O+'c6.png');print('EN старт:',re.findall('[^\n]*[а-яё][^\n]*',n.inner_text('#box')));n.click('[data-a=priv]');n.click('[data-a=close]');n.wait_for_selector('#ac-mail');n.fill('#ac-mail','anna@example.com');n.fill('#ac-pw','longenough1');n.keyboard.press('Enter');n.wait_for_function('!document.querySelector("dialog[open]")');print('вошла с первого экрана, коллекция',n.inner_text('#mn'));n.reload();n.wait_for_selector('.card');n.wait_for_timeout(300);print('повторный запуск, окон:',n.locator('dialog[open]').count())
    g.click('[data-a=close]');g.click('#openMy');g.click('[data-a=signOut]');g.wait_for_timeout(300);print('после выхода:',g.locator('.four .tab').all_inner_texts(),repr(g.input_value('#me-first')),'в базе',len(json.loads(db['U1']['fields']['j']['stringValue'])['my']['col']))
    h.click('[data-a=acDel]');h.click('[data-a=acDel]');h.wait_for_selector('[data-a=mailUi]');print('удалён:',db,users)
