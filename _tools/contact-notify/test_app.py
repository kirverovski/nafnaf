import json,unittest,uuid,base64,types,urllib.error
from pathlib import Path
from unittest.mock import patch
import app
NOW=1798131600
SALT='s'*40
ALLOWED={'/','/shou/mafiya/adler.html'}

def data(**kw): return dict(event_id=str(uuid.uuid4()),channel='telegram',page='/',source='yandex_ad',**kw) if not kw else {**data(),**kw}
def req(payload=None, origin='https://nafnafiki.ru', method='POST', **kw):
    return {'httpMethod':method,'headers':{'Origin':origin,'Content-Type':'text/plain;charset=UTF-8'},'body':json.dumps(payload or data()),'requestContext':{'identity':{'sourceIp':'203.0.113.1'}},**kw}
class FakeStore:
    def __init__(self): self.events={};self.counts={}
    def accept(self,p,now,limits):
        x=self.events.get(p['event_id'])
        if x and x['received_at']>now-app.TTL_SECONDS:return 'duplicate'
        if any(self.counts.get(k,0)>=n for k,n in limits):return 'rate'
        for k,n in limits:self.counts[k]=self.counts.get(k,0)+1
        self.events[p['event_id']]={**p,'received_at':now,'attempt':0,'state':'pending','due':now};return 'new'
    def due(self,now,n): return [k for k,x in self.events.items() if x['state']=='pending' and x['due']<=now and x['received_at']>now-app.TTL_SECONDS][:n]
    def claim(self,eid,now):
        if eid not in self.due(now,100):return None
        x=self.events[eid];x['state']='sending';x['attempt']+=1;x['lease']=now+120;return x.copy()
    def finish(self,eid,state,now):
        self.events[eid].update(state=state,due=now+120)
    def expire_leases(self,now):
        for x in self.events.values():
            if x['state']=='sending' and x['lease']<=now:x['state']='uncertain'

class Tests(unittest.TestCase):
    def setUp(self):self.store=FakeStore()
    def receive(self,event,now=NOW,enabled=True):return app.receive(event,self.store,ALLOWED,now,SALT,enabled)
    def test_validate_enum_and_no_pii(self):
        for payload in [data(page='/?email=person@example.com'),data(channel='invalid'),data(event_id='abc'),data(source='https://x'),{**data(),'recipient':'x@example.com'}]:
            self.assertEqual(self.receive(req(payload))['statusCode'],400)
        self.assertFalse(self.store.events)
    def test_dedup_and_mail_once(self):
        p=data(); self.assertEqual(self.receive(req(p))['statusCode'],202);self.assertEqual(json.loads(self.receive(req(p))['body'])['status'],'duplicate')
        delivered=[];app.drain(self.store,lambda r:delivered.append(r) or 'sent',lambda:NOW);app.drain(self.store,lambda r:delivered.append(r) or 'sent',lambda:NOW)
        self.assertEqual(len(delivered),1);self.assertEqual(delivered[0]['event_id'],p['event_id'])
        self.assertEqual(self.store.events[p['event_id']]['state'],'sent')
    def test_rate(self):
        for _ in range(8):self.assertEqual(self.receive(req())['statusCode'],202)
        self.assertEqual(self.receive(req())['statusCode'],429)
        self.assertEqual(self.receive(req(),now=NOW+61)['statusCode'],202)
    def test_global_rate(self):
        for i in range(25):
            r=req();r['requestContext']['identity']['sourceIp']=f'203.0.113.{i+1}'; self.assertEqual(self.receive(r)['statusCode'],202)
        r=req();r['requestContext']['identity']['sourceIp']='203.0.113.250';self.assertEqual(self.receive(r)['statusCode'],429)
    def test_global_daily_limit(self):
        for minute in range(7):
            for i in range(8 if minute < 6 else 2):
                self.assertEqual(self.receive(req(),now=NOW+minute*61)['statusCode'],202)
        self.assertEqual(self.receive(req(),now=NOW+8*61)['statusCode'],429)
        self.assertEqual(self.receive(req(),now=NOW+86400)['statusCode'],202)
    def test_cors_size_and_methods(self):
        self.assertEqual(self.receive(req(origin='https://evil.example'))['statusCode'],403)
        self.assertEqual(self.receive(req(method='OPTIONS'))['statusCode'],204)
        self.assertEqual(self.receive(req(method='GET'))['statusCode'],405)
        self.assertEqual(self.receive(req(),enabled=False)['statusCode'],503)
        self.assertEqual(self.receive(req(body='x'*3000))['statusCode'],413)
        self.assertEqual(self.receive(req(headers={'Origin':'https://nafnafiki.ru','Content-Type':'application/json'}))['statusCode'],415)
        self.assertEqual(self.receive(req(requestContext={}))['statusCode'],400)
    def test_format_2(self):
        r=req(version='2.0',requestContext={'http':{'method':'POST','sourceIp':'203.0.113.1'}}); self.assertEqual(self.receive(r)['statusCode'],202)
    def test_base64(self):
        p=data();r=req(p,body=base64.b64encode(json.dumps(p).encode()).decode(),isBase64Encoded=True);self.assertEqual(self.receive(r)['statusCode'],202)
    def test_retry_explicit_and_never_ambiguous(self):
        p=data();self.receive(req(p));app.drain(self.store,lambda row:'retry',lambda:NOW);self.assertEqual(self.store.events[p['event_id']]['state'],'pending')
        app.drain(self.store,lambda row:'uncertain',lambda:NOW+121);self.assertEqual(self.store.events[p['event_id']]['state'],'uncertain')
        self.assertEqual(app.drain(self.store,lambda row: self.fail('unexpected resend'),lambda:NOW+500),0)
    def test_crash_and_ttl(self):
        p=data();self.receive(req(p));self.store.claim(p['event_id'],NOW);self.store.expire_leases(NOW+121)
        self.assertEqual(self.store.events[p['event_id']]['state'],'uncertain')
        p2=data();self.receive(req(p2));self.assertNotIn(p2['event_id'],self.store.due(NOW+app.TTL_SECONDS,10))
        self.assertEqual(json.loads(self.receive(req(p2),now=NOW+app.TTL_SECONDS+1)['body'])['status'],'accepted')
        self.assertIn('TTL = Interval("PT0S") ON expires_at',Path('schema.yql').read_text())
    def test_mail_content_no_query_ip_recipient(self):
        r={**data(),'received_at':NOW};sub,body=app.make_mail(r);self.assertIn('МСК',body);self.assertIn('клик',body.lower());self.assertNotIn('203.0.113.1',body);self.assertNotIn(r['event_id'],body)
        self.assertTrue(sub.startswith('Нафнафики'))
    def test_postbox_mock_only(self):
        r={**data(),'received_at':NOW}
        with patch('app.urllib.request.urlopen') as mock:
            mock.return_value.__enter__.return_value.status=200
            self.assertEqual(app.postbox(r,'fake-token','sender@example.invalid','recipient@example.invalid'),'sent')
            payload=json.loads(mock.call_args.args[0].data);self.assertEqual(payload['Destination']['ToAddresses'],['recipient@example.invalid']);self.assertNotIn('203.0.113.1',str(payload))
        with patch('app.urllib.request.urlopen',side_effect=TimeoutError):self.assertEqual(app.postbox(r,'fake-token','sender@example.invalid','recipient@example.invalid'),'uncertain')
    def test_worker_dry_never_postbox(self):
        with patch.dict('os.environ',{'MAIL_MODE':'dry_run'}),patch('app.Store',return_value=self.store),patch('app.postbox') as send:
            self.assertEqual(app.worker({},None)['mode'],'dry_run');send.assert_not_called()
if __name__=='__main__':unittest.main()
