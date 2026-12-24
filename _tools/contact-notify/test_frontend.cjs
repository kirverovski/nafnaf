/* VM smoke with real public HTML href examples. No actual network. */
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const ROOT=path.join(__dirname,'../..'), SOURCE=fs.readFileSync(path.join(ROOT,'assets/naf-contact/notify.js'),'utf8');
function fixture(file,hostname='nafnafiki.ru',endpoint='https://example.apigw.yandexcloud.net/contact-events') {
  const html=fs.readFileSync(path.join(ROOT,file),'utf8'), handlers={}, sent=[], location=new URL('https://'+hostname+'/'+(file==='index.html'?'':file)+'?yclid=fake&email=hidden@example.invalid');
  let tick=10000;
  const context={window:{},document:{currentScript:{dataset:{endpoint}},referrer:'',addEventListener:(name,fn)=>{handlers[name]=fn}},location,URL,Set,Map,Date:{now:()=>tick},crypto:{randomUUID:()=>require('node:crypto').randomUUID()},fetch:(url,opts)=>{sent.push({url,opts});return Promise.resolve()}};
  vm.runInNewContext(SOURCE,context);
  return {html,sent,handlers,context,click:(href,type='click',trusted=true,button=0)=>{tick+=1000;let prevented=false;handlers[type]?.({target:{closest:()=>({getAttribute:()=>href,hasAttribute:()=>false})},type,isTrusted:trusted,button,preventDefault:()=>{prevented=true}});assert.equal(prevented,false)}};
}
for(const file of ['index.html','newyear.html','animatory/adler.html','shou/mylnye-puzyri/adler.html']) test('real links '+file,()=>{
  const f=fixture(file);
  for(const [rx,channel] of [[/href="(tel:[^"]+)"/,'phone'],[/href="(https:\/\/t\.me\/[^"]+)"/,'telegram'],[/href="(https:\/\/wa\.me\/[^"]+)"/,'whatsapp'],[/href="(https:\/\/max\.ru\/[^"]+)"/,'max']]){
    const link=f.html.match(rx);assert.ok(link,channel);f.click(link[1]);const send=f.sent.at(-1),p=JSON.parse(send.opts.body);
    assert.equal(p.channel,channel);assert.deepEqual(Object.keys(p).sort(),['channel','event_id','page','source']);assert.equal(p.source,'yandex_ad');assert.equal(p.page,file==='index.html'?'/':'/'+file);assert.equal(send.opts.keepalive,true);assert.equal(send.opts.credentials,'omit');assert.equal(send.opts.referrerPolicy,'no-referrer');assert.equal(send.opts.body.includes('hidden'),false);
  }
  assert.equal(new Set(f.sent.map(x=>JSON.parse(x.opts.body).event_id)).size,4);
});
test('no tracking synthetic, unrelated, shares, preview or bad gateway',()=>{
 const f=fixture('index.html');f.click('https://evil.example/');f.click('https://t.me/share/url');f.click('tel:+10000000000','click',false);f.click('tel:+10000000000','auxclick',true,2);assert.equal(f.sent.length,0);
 const preview=fixture('index.html','preview.example');preview.click('tel:+10000000000');assert.equal(preview.sent.length,0);
 const invalid=fixture('index.html','nafnafiki.ru','https://bad.example/contact-events');invalid.click('tel:+10000000000');assert.equal(invalid.sent.length,0);
 assert.equal(/reachGoal|\/leads|preventDefault/.test(SOURCE),false);
});
test('one listener even with repeated loading',()=>{const f=fixture('index.html');const first=f.handlers.click;vm.runInNewContext(SOURCE,f.context);assert.equal(f.handlers.click,first);f.click('tel:+10000000000');assert.equal(f.sent.length,1)});
