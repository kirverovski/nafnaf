"""Separate Cloud Functions intake + timed outbox worker. No dependency on leads/Metrika."""
import base64, datetime as dt, functools, hashlib, hmac, ipaddress, json, os, re, time, urllib.error, urllib.request, uuid
from pathlib import Path

ORIGINS = {'https://nafnafiki.ru','https://www.nafnafiki.ru'}
CHANNELS = {'phone':'Клик «Позвонить»','telegram':'Клик Telegram','whatsapp':'Клик WhatsApp','max':'Клик MAX','instagram':'Клик Instagram','sms':'Клик SMS','email':'Клик Email','vk':'Клик VK','viber':'Клик Viber'}
SOURCES = {'yandex_ad':'Яндекс Директ (есть yclid)','paid':'Платная реклама (метка)','internal':'Внутренний переход','search':'Поисковая система','social':'Социальная сеть','referral':'Другой сайт','direct_or_unknown':'Прямой / неизвестно'}
EVENT_ID = re.compile(r'[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\Z')
TTL_SECONDS = 7*86400
MAX_BODY = 768
MSK = dt.timezone(dt.timedelta(hours=3))

@functools.lru_cache(maxsize=1)
def pages():
    p = Path(__file__).with_name('pages.json')
    return frozenset(json.loads(p.read_text(encoding='utf-8')))

def validate(data, allowed):
    if not isinstance(data,dict) or set(data)!= {'event_id','channel','page','source'} or any(type(v) is not str for v in data.values()): return False
    return (bool(EVENT_ID.fullmatch(data['event_id'])) and data['channel'] in CHANNELS and data['source'] in SOURCES and data['page'] in allowed)

def response(code,origin=None,message=''):
    headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'}
    if origin in ORIGINS:
        headers.update({'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'300'})
    return {'statusCode':code,'headers':headers,'body':json.dumps({'status':message}) if code!=204 else ''}

def quota_keys(now, ip, salt):
    day = dt.datetime.fromtimestamp(now,MSK).strftime('%Y%m%d')
    # No raw address stored; rotate HMAC by day. Only gateway-provided identity is accepted.
    raw=ipaddress.ip_address(ip).compressed
    key=hmac.new(salt.encode(),f'{day}|{raw}'.encode(),hashlib.sha256).hexdigest()
    return [(f'client:{now//60}:{key}',8),(f'global-minute:{now//60}',25),(f'global-day:{day}',200)]

def receive(event, store, allowed, now, salt, enabled=True):
    if not isinstance(event,dict): return response(400,message='invalid')
    headers={str(k).lower():str(v) for k,v in (event.get('headers') or {}).items()}
    origin=headers.get('origin')
    if origin not in ORIGINS: return response(403,message='origin')
    http=(event.get('requestContext') or {}).get('http') or {}
    method=http.get('method') if event.get('version')=='2.0' else event.get('httpMethod')
    if method=='OPTIONS': return response(204,origin)
    if method!='POST': return response(405,origin,'method')
    if not enabled: return response(503,origin,'disabled')
    if not headers.get('content-type','').lower().startswith('text/plain'): return response(415,origin,'type')
    body=event.get('body')
    if not isinstance(body,str) or len(body)>MAX_BODY*2: return response(413,origin,'size')
    try:
        raw=base64.b64decode(body,validate=True) if event.get('isBase64Encoded') else body.encode('utf-8')
        if len(raw)>MAX_BODY: return response(413,origin,'size')
        data=json.loads(raw)
        ip=http['sourceIp'] if event.get('version')=='2.0' else event['requestContext']['identity']['sourceIp']
        if not salt or len(salt)<32: return response(503,origin,'disabled')
        limits=quota_keys(now,ip,salt)
        if not validate(data,allowed): return response(400,origin,'invalid')
    except (ValueError,TypeError,KeyError,UnicodeError): return response(400,origin,'invalid')
    # Client-provided values are never logged. Timestamp is server receipt, not user-provided clock.
    try: result=store.accept(data,now,limits)
    except Exception:
        print('contact_store_failed')
        return response(503,origin,'retry')
    if result=='rate': return response(429,origin,'rate')
    return response(202,origin,'accepted' if result=='new' else 'duplicate')

@functools.lru_cache(maxsize=1)
def pool():
    import ydb
    d=ydb.Driver(endpoint=os.environ['YDB_ENDPOINT'],database=os.environ['YDB_DATABASE'],credentials=ydb.iam.MetadataUrlCredentials())
    d.wait(timeout=5,fail_fast=True)
    return ydb.QuerySessionPool(d,size=4)

def rows(tx,q,params=None,commit=False):
    import ydb
    params={k:ydb.TypedValue(v,ydb.PrimitiveType.Timestamp if k=='$expiry' else ydb.PrimitiveType.Uint64) if type(v) is int else v for k,v in (params or {}).items()}
    return [row for result in tx.execute(q,params,commit_tx=commit) for row in result.rows]

ID='DECLARE $id AS Utf8; '
class Store:
    def accept(self,data,now,limits):
        eid=data['event_id']
        def op(session):
            tx=session.transaction()
            existing=rows(tx,ID+'DECLARE $now AS Uint64; SELECT event_id FROM contact_events_v1 WHERE event_id=$id AND received_at > $now - 604800;',{'$id':eid,'$now':now})
            if existing: tx.commit(); return 'duplicate'
            counts=[]
            for key,limit in limits:
                current=rows(tx,'DECLARE $key AS Utf8; SELECT used FROM contact_quota_v1 WHERE bucket=$key;',{'$key':key})
                count=int(current[0].used) if current else 0
                if count>=limit: tx.commit(); return 'rate'
                counts.append((key,count+1))
            for key,count in counts:
                rows(tx,'DECLARE $key AS Utf8; DECLARE $used AS Uint64; DECLARE $expiry AS Timestamp; UPSERT INTO contact_quota_v1 (bucket,used,expires_at) VALUES ($key,$used,$expiry);',{'$key':key,'$used':count,'$expiry':(now+172800)*1000000})
            rows(tx,ID+'''DECLARE $channel AS Utf8; DECLARE $page AS Utf8; DECLARE $source AS Utf8; DECLARE $now AS Uint64; DECLARE $expiry AS Timestamp;
              UPSERT INTO contact_events_v1 (event_id,channel,page,source,received_at,state,attempt,due_at,lease_until,expires_at) VALUES ($id,$channel,$page,$source,$now,"pending"u,0,$now,0,$expiry);''',{'$id':eid,'$channel':data['channel'],'$page':data['page'],'$source':data['source'],'$now':now,'$expiry':(now+TTL_SECONDS)*1000000},commit=True)
            return 'new'
        return pool().retry_operation_sync(op)
    def due(self,now,n=10):
        def op(session):
            tx=session.transaction()
            return [r.event_id for r in rows(tx,'''DECLARE $now AS Uint64; DECLARE $n AS Uint64;
                SELECT event_id FROM contact_events_v1 WHERE state="pending"u AND due_at <= $now AND received_at > $now - 604800 ORDER BY due_at LIMIT $n;''',{'$now':now,'$n':n},commit=True)]
        return pool().retry_operation_sync(op)
    def claim(self,eid,now):
        def op(session):
            tx=session.transaction()
            existing=rows(tx,ID+'''DECLARE $now AS Uint64;
                SELECT channel,page,source,received_at,attempt FROM contact_events_v1 WHERE event_id=$id AND state="pending"u AND due_at <= $now AND received_at > $now - 604800;''',{'$id':eid,'$now':now})
            if not existing: tx.commit(); return None
            r=existing[0]; attempt=int(r.attempt)+1
            rows(tx,ID+'''DECLARE $attempt AS Uint64; DECLARE $lease AS Uint64;
              UPDATE contact_events_v1 SET state="sending"u,attempt=$attempt,lease_until=$lease WHERE event_id=$id;''',{'$id':eid,'$attempt':attempt,'$lease':now+120},commit=True)
            return {'event_id':eid,'channel':r.channel,'page':r.page,'source':r.source,'received_at':int(r.received_at),'attempt':attempt}
        return pool().retry_operation_sync(op)
    def finish(self,eid,state,now):
        def op(session):
            tx=session.transaction()
            rows(tx,ID+'''DECLARE $state AS Utf8; DECLARE $due AS Uint64;
              UPDATE contact_events_v1 SET state=$state,due_at=$due,lease_until=0 WHERE event_id=$id AND state="sending"u;''',{'$id':eid,'$state':state,'$due':now+120},commit=True)
        return pool().retry_operation_sync(op)
    def expire_leases(self,now):
        def op(session):
            tx=session.transaction()
            # Never blindly resend after a possibly delivered external side effect.
            rows(tx,'''DECLARE $now AS Uint64; UPDATE contact_events_v1 SET state="uncertain"u WHERE state="sending"u AND lease_until <= $now;''',{'$now':now},commit=True)
        return pool().retry_operation_sync(op)

def make_mail(row):
    t=dt.datetime.fromtimestamp(row['received_at'],MSK).strftime('%d.%m.%Y %H:%M:%S МСК')
    subject='Нафнафики · '+CHANNELS[row['channel']]
    body='Действие: '+CHANNELS[row['channel']]+'\nВремя получения события: '+t+'\nСтраница: https://nafnafiki.ru'+row['page']+'\nИсточник на странице: '+SOURCES[row['source']]+'\n\nЭто клик по контакту на сайте, а не подтверждение звонка/сообщения. Источник ориентировочный; отдельное событие сайта, не запись Метрики.'
    return subject,body

def postbox(row,token, sender,recipient):
    if not token or not sender or not recipient: return 'failed'
    subject,body=make_mail(row)
    data={'FromEmailAddress':sender,'Destination':{'ToAddresses':[recipient]},'Content':{'Simple':{'Subject':{'Data':subject,'Charset':'UTF-8'},'Body':{'Text':{'Data':body,'Charset':'UTF-8'}}}}}
    req=urllib.request.Request('https://postbox.cloud.yandex.net/v2/email/outbound-emails',data=json.dumps(data,ensure_ascii=False).encode(),headers={'Content-Type':'application/json','X-YaCloud-SubjectToken':token},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=8) as r:
            if r.status in (200,201,202): return 'sent'
            return 'uncertain'
    except urllib.error.HTTPError as e:
        if e.code==429: return 'retry'
        if 400<=e.code<500: return 'failed'
        return 'uncertain'
    except Exception: return 'uncertain'

def drain(store,send,clock=time.time):
    now=int(clock()); store.expire_leases(now)
    count=0
    for eid in store.due(now,10):
        row=store.claim(eid,int(clock()))
        if not row: continue
        try: state=send(row)
        except Exception: state='uncertain'
        if state=='retry': state='pending' if row['attempt']<3 else 'failed'
        if state not in {'sent','pending','failed','uncertain','dry_run'}: state='uncertain'
        store.finish(eid,state,int(clock())); count+=1
    return count

def handler(event,context):
    try:
        return receive(event,Store(),pages(),int(time.time()),os.getenv('RATE_SALT',''),os.getenv('CONTACT_ENABLED')=='1')
    except Exception:
        print('contact_handler_failed')
        return response(503,message='unavailable')

def worker(event,context):
    mode=os.getenv('MAIL_MODE','off')
    if mode=='off': return {'processed':0,'mode':'off'}
    if mode not in {'dry_run','postbox'}: raise RuntimeError('invalid mail mode')
    if mode=='dry_run': send=lambda row:'dry_run'
    else:
        token=(getattr(context,'token',None) or {}).get('access_token')
        sender=os.environ.get('MAIL_SENDER'); recipient=os.environ.get('MAIL_RECIPIENT')
        if not token or not sender or not recipient: raise RuntimeError('mail configuration missing')
        send=lambda row:postbox(row,token,sender,recipient)
    try: return {'processed':drain(Store(),send),'mode':mode}
    except Exception:
        print('contact_worker_failed')
        raise RuntimeError('contact worker failed') from None
