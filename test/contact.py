# Анкета: место связи и ник. Перед запуском: python3 -m http.server 8150 из папки public
from playwright.sync_api import sync_playwright as S
import re
O='/home/claude/tmp/'
with S() as p:
    b=p.chromium.launch()
    for l in('ru','lv','en'):
        g=b.new_page(viewport={'width':390,'height':844},locale=l,device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e));g.route('**/fonts.*/**',lambda r:r.abort())
        g.goto('http://localhost:8150/');g.wait_for_selector('.card')
        g.click('.card');g.click('[data-a=add]');g.fill('#zip','brīvības');g.wait_for_selector('.lock');g.click('.lock')
        B=lambda:g.inner_text('#mk')
        t=[B()]
        for k,v in dict(first='Anna',last='Ozola',phone='+371 55501000').items():g.fill('#me-'+k,v)
        t.append(B());g.click('[data-a=via][data-v=tg]');t.append(B());g.locator('.via').scroll_into_view_if_needed();g.screenshot(path=O+f'v-{l}.png')
        assert g.locator('#mk').is_disabled()
        g.fill('#me-nick','https://t.me/anna_oz');t.append(B());assert g.locator('#mk').is_enabled()
        if l=='ru':
            g.fill('#me-nick','+371 55501000');assert g.locator('#mk').is_enabled();g.fill('#me-nick','a');assert g.locator('#mk').is_disabled()
            g.click('[data-a=via][data-v=ig]');assert g.input_value('#me-nick')=='';
        g.fill('#me-nick','@anna.oz' if l=='ru' else 'anna_oz');g.click('#mk');g.wait_for_selector('#pic');g.locator('#pic').screenshot(path=O+f'o-{l}.png')
        g.click('text=/Назад в корзину|Atpakaļ|Back to/');print(l,t,'|',g.locator('.pickd').last.inner_text().replace('\n',' / '))
        if l!='ru':assert not re.search('[а-яё]',g.inner_text('#box'),re.I),g.inner_text('#box')
        # профиль: та же анкета
        g.click('[data-a=close]');g.click('#openMy');g.wait_for_timeout(150);print('  профиль:',g.locator('#me-nick').count(),g.locator('[data-a=via]').count())
        if g.locator('[data-a=via]').count():
            g.click('[data-a=via][data-v=ig]');g.wait_for_timeout(100);print('  после выбора:',g.locator('#box').get_attribute('data-v'),'|',g.locator('#box h2').first.inner_text())
    # старое значение Instagram переносится
    g=b.new_page(locale='ru');g.route('**/fonts.*/**',lambda r:r.abort());g.add_init_script("""localStorage.shpritzMe=localStorage.shpritzMe||JSON.stringify({first:'A',last:'B',phone:'55501000',insta:'@old.nick'})""")
    g.goto('http://localhost:8150/');g.wait_for_selector('.card');g.click('#openMy');g.wait_for_timeout(150);print('перенос:',g.input_value('#me-nick'),g.get_attribute('[data-a=via][data-v=ig]','aria-pressed'))
