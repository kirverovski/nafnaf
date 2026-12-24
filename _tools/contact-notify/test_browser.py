"""Chromium smoke against local repository pages; all external network intercepted."""
import json,mimetypes,pathlib,urllib.parse,time,os
from playwright.sync_api import sync_playwright
from integrate import patch, TAG
ROOT=pathlib.Path(__file__).resolve().parents[2]
ENDPOINT='https://example.apigw.yandexcloud.net/contact-events'
payloads=[]; outgoing=[];unexpected=[]

def route(r):
    url=urllib.parse.urlsplit(r.request.url)
    if r.request.url==ENDPOINT:
        payloads.append(json.loads(r.request.post_data));r.fulfill(status=202,headers={'Access-Control-Allow-Origin':'https://nafnafiki.ru'},body='{}');return
    if url.hostname!='nafnafiki.ru':
        if r.request.is_navigation_request():outgoing.append(url.hostname)
        r.abort();return
    if r.request.method!='GET':unexpected.append(r.request.url);r.abort();return
    p=url.path.lstrip('/');p=p+'index.html' if not p or p.endswith('/') else p;f=ROOT/p
    if f.is_file() and f.resolve().is_relative_to(ROOT):
        mt=mimetypes.guess_type(str(f))[0] or 'application/octet-stream'
        if f.suffix=='.html':
            html=f.read_bytes().decode()
            existing=TAG.findall(html)
            if existing:
                assert len(existing)==1
                html=html.replace(existing[0],ENDPOINT)
            r.fulfill(status=200,content_type=mt,body=patch(html,ENDPOINT))
        else:r.fulfill(status=200,content_type=mt,body=f.read_bytes())
    else:r.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},java_script_enabled=True)
    ctx.route('**/*',route)
    page=ctx.new_page()
    for path in ['/','/newyear.html','/animatory/adler.html','/shou/mylnye-puzyri/adler.html']:
        page.goto('https://nafnafiki.ru'+path+'?yclid=fake-test-no-real-ad&email=hidden@example.invalid',wait_until='domcontentloaded')
        page.wait_for_function('window.__nafContactNotifyV1===true')
        a=page.locator('a[href^="https://t.me"]:visible').first
        a.scroll_into_view_if_needed(); count=len(payloads)
        # Clicking actual link in original live HTML. Popup request is caught and aborted locally.
        try: a.click(timeout=5000)
        except Exception: a.click(force=True,timeout=5000)
        page.wait_for_timeout(400)
        assert len(payloads)==count+1,(path,len(payloads),count)
        event=payloads[-1];assert event['page']==path and event['channel']=='telegram' and event['source']=='yandex_ad',event
        assert set(event)=={'event_id','channel','page','source'}
        assert 'hidden' not in json.dumps(event)
        for p in ctx.pages[1:]:p.close()
        print(path,'Telegram click OK')
    assert len(set(e['event_id'] for e in payloads))==4
    assert 't.me' in outgoing,'Navigation launch did not occur'
    assert not unexpected,unexpected
    # One contact event emitted, no app code emits Metrika or lead requests.
    script=(ROOT/'assets/naf-contact/notify.js').read_text();assert 'reachGoal' not in script and '/leads' not in script and 'preventDefault' not in script
    browser.close()
print('Browser smoke complete; no requests were forwarded to production or mail.')
