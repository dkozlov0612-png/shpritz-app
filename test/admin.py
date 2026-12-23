# Сквозная проверка админки и приложения на имитации Firebase
import json,re,urllib.parse
from playwright.sync_api import sync_playwright as S
O='/home/claude/tmp/';db={};hdr={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};hits=[]
def h(r):
    q=r.request;u=urllib.parse.unquote(q.url);m=q.method
    J=lambda o,s=200:r.fulfill(status=s,json=o,headers=hdr)
    if m=='OPTIONS':return r.fulfill(status=204,headers=hdr)
    adm=q.headers.get('authorization')=='Bearer TOK'
    path=u.split('/documents',1)[1]
    if path.startswith(':commit'):
        for w in json.loads(q.post_data)['writes']:
            n=w['update']['name'].split('/documents')[1];f=w['update']['fields'];d=db.setdefault(n,{'name':w['update']['name'],'fields':{**f,'n':{'integerValue':'0'}}});d['fields']['n']['integerValue']=str(int(d['fields']['n']['integerValue'])+1);hits.append(n)
        return J({})
    if path.startswith(':runQuery'):return J([{'document':d} for k,d in db.items() if k.startswith('/stats/')] or [{'readTime':'x'}]) if adm else J({},403)
    p,_,qs=path.partition('?')
    if m=='GET':
        if p=='/wishes':return J({'documents':[{'fields':{'name':{'stringValue':x}}} for x in ['Chanel No 5','chanel no. 5','Baccarat <b>']]}) if adm else J({},403)
        if p.startswith('/admins/'):return J({'name':p})
        return J(db[p]) if p in db else J({},404)
    assert adm,path
    if m=='DELETE':db.pop(p,None);return J({})
    b=json.loads(q.post_data);d=db.setdefault(p,{'name':p,'fields':{}})
    mask=re.findall(r'fieldPaths=([\w.]+)',qs)
    if not mask:d['fields']=b['fields'];return J(d)
    for k in mask:
        if k.startswith('p.'):
            f=d['fields'].setdefault('p',{'mapValue':{'fields':{}}})['mapValue'].setdefault('fields',{});v=b['fields'].get('p',{}).get('mapValue',{}).get('fields',{}).get(k[2:])
            f.__setitem__(k[2:],v) if v else f.pop(k[2:],None)
        else:d['fields'][k]=b['fields'][k]
    J(d)
def idp(r):
    if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=hdr)
    ok=json.loads(r.request.post_data).get('password')=='right-password'
    r.fulfill(status=200 if ok else 400,json={'idToken':'TOK','refreshToken':'R','localId':'U1','email':'a@example.com','expiresIn':'3600'} if ok else {'error':{'message':'INVALID_LOGIN_CREDENTIALS'}},headers=hdr)
with S() as p:
    b=p.chromium.launch()
    def ctx():
        c=b.new_context(viewport={'width':390,'height':844},locale='ru');c.route('**/firestore.googleapis.com/**',h);c.route('**/identitytoolkit.googleapis.com/**',idp);c.route('**/__/firebase/init.json',lambda r:r.fulfill(json={'apiKey':'k'}));c.route('**/fonts.*/**',lambda r:r.abort());g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));return g
    g=ctx();B='http://localhost:8150/'
    g.goto(B);g.wait_for_selector('.card');n0=g.inner_text('#n');g.click('.card >> nth=0');g.click('[data-a=add]');g.click('[data-a=close]');g.click('#openMy');print(g.inner_text('a[href="admin.html"]'));g.wait_for_timeout(2800);print('счётчики',hits)
    a=ctx();a.goto(B+'admin.html');a.fill('#mail','a@example.com');a.fill('#pw','wrong');a.click('.go');a.wait_for_selector('#msg:not([hidden])');print(a.inner_text('#msg'))
    a.fill('#pw','right-password');a.click('.go');a.wait_for_selector('.it');a.wait_for_timeout(600);a.screenshot(path=O+'a1.png')
    k1,k2,k3=[a.locator('.it .pic').nth(i).get_attribute('data-v') for i in range(3)]
    a.click(f'[data-a=hide][data-v={k1}]');a.wait_for_selector('.it.hid');a.click(f'[data-a=stock][data-v={k3}]');a.wait_for_timeout(200)
    a.click(f'.row [data-a=edit][data-v={k2}]');a.fill('#f-name','Тест <i>имя');a.fill('.eu >> nth=0','6,50');a.set_input_files('#file',O+'new.jpg');a.wait_for_selector('#pv img[src^=data]');a.wait_for_timeout(300);a.screenshot(path=O+'a2.png');a.click('.save .go');a.wait_for_selector('.it');a.wait_for_timeout(400)
    print({k:v['stringValue'] for k,v in db['/pub/edits']['fields']['p']['mapValue']['fields'].items()},'фото КБ',len(db['/photos/'+k2]['fields']['d']['stringValue'])//1024);a.screenshot(path=O+'a3.png')
    a.click('[data-a=tab][data-v=stats]');a.wait_for_selector('.kp');a.wait_for_timeout(300);a.screenshot(path=O+'a4.png')
    a.click('[data-a=tab][data-v=wish]');a.wait_for_selector('.li');print(a.locator('.li').all_inner_texts())
    a.click('[data-a=tab][data-v=set]');a.fill('#s-EE','4,90');a.click('.go');a.wait_for_timeout(300);print(db['/pub/edits']['fields']['s'])
    g.reload();g.wait_for_selector('.card');g.wait_for_timeout(1200);print(n0,'->',g.inner_text('#n'));c=g.locator('.card',has_text='Тест');print(c.inner_text().split('\n'),c.locator('img').get_attribute('src')[:22]);c.scroll_into_view_if_needed();g.wait_for_timeout(500);print('фото подставилось',c.locator('img').get_attribute('src')[:22]);g.screenshot(path=O+'a5.png')
    a.click('[data-a=tab][data-v=items]');a.click(f'.row [data-a=edit][data-v={k2}]');a.click('[data-a=undo]');a.click('[data-a=undo]');a.wait_for_selector('.it');print('после отмены',list(db['/pub/edits']['fields']['p']['mapValue']['fields']));a.reload();a.wait_for_selector('.it');print('вход сохранился',a.evaluate('document.documentElement.scrollWidth'))
