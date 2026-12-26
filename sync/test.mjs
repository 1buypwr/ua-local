// Run with Node 24 from the sync directory. Telegram and Lampa are local doubles.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import vm from 'node:vm';
import worker from './worker.mjs';
const {Miniflare}=createRequire(import.meta.url)('miniflare');
const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response()}}',d1Databases:['DB']});
const original=global.fetch;
try{
  const DB=await mf.getD1Database('DB');
  await DB.exec(readFileSync('schema.sql','utf8').trim());
  const env={DB,OWNER_ID:'100',WEBHOOK_SECRET:'secret',BOT_TOKEN:'mock'};
  let message;
  global.fetch=async (url,opts)=>{assert(url.endsWith('/sendMessage'));message=JSON.parse(opts.body).text;return Response.json({ok:true});};
  const post=(route,body,headers={})=>worker.fetch(new Request('https://sync.test/'+route,
    {method:'POST',headers,body:JSON.stringify(body)}),env);
  async function tg(text,id=100){
    message='';
    const r=await post('telegram',{message:{chat:{id,type:'private'},text}},{'X-Telegram-Bot-Api-Secret-Token':'secret'});
    assert.equal(r.status,200);return message;
  }
  assert.equal((await post('telegram',{})).status,403);
  assert.equal(await tg('/pair',99),'');
  async function device(){
    const code=(await tg('/pair')).match(/\d{12}/)[0],store={},actions={},events={},times={},marks=[];
    const listener={follow:(key,fn)=>events[key]=fn};
    class XHR{
      open(method,url){this.route=url.split('/').pop();this.headers={};}
      setRequestHeader(k,v){this.headers[k]=v;}
      async send(body){
        const r=await post(this.route,JSON.parse(body),this.headers);
        this.status=r.status;this.responseText=await r.text();this.onload();
      }
    }
    const Lampa={SettingsApi:{addComponent(){},addParam:p=>actions[p.param.name]=p.onChange},
      Storage:{get:(k,v)=>k==='sync_server'?'https://sync.test':v},Controller:{enabled:()=>({}),toggle(){}},
      Input:{edit:(_,fn)=>fn(code)},Player:{listener},PlayerVideo:{listener},
      Favorite:{listener,full:()=>({card:[]}),check:()=>({}),add:(tag,c)=>marks.push([tag,c.id])},
      Timeline:{listener,view:h=>times[h],update:r=>times[r.hash]=r},Noty:{show(){}}};
    vm.runInNewContext(readFileSync('../sync.js','utf8'),{Lampa,window:{addEventListener(){}},
      localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setInterval(){},setTimeout(){},XMLHttpRequest:XHR});
    const state=()=>JSON.parse(store.sync_d1_0||'{}');
    async function wait(predicate){
      for(let i=0;i<150;i++){if(predicate())return;await new Promise(r=>setTimeout(r,10));}
      throw Error('timeout '+state().error);
    }
    actions.sync_pair();await wait(()=>state().last);
    assert.equal((await post('pair',{code})).status,403);
    return {state,events,times,marks,actions,wait};
  }
  const a=await device();
  a.events.add({where:'book',card:{id:12,title:'Demo',url:'private'}});
  a.events.add({where:'history',card:{id:13}});
  a.events.start({timeline:{hash:'123',time:5077,duration:11000,percent:46,season:3,episode:7,card:'tv:12'}});
  a.events.timeupdate({current:5077,duration:11000});
  a.events.pause();
  await a.wait(()=>!Object.keys(a.state().pending).length);
  const b=await device();
  assert.equal(b.times[123].time,5077);
  assert.equal(b.times[123].episode,7);
  assert.deepEqual(b.marks,[['book',12],['history',13]]);
  const call=(d,items)=>post('sync',{cursor:0,items},{Authorization:'Bearer '+d.state().token});
  const page=await (await call(a,[{key:'t:123',time:4,duration:20,percent:20,updated:1}])).json();
  assert.equal(page.items.find(r=>r.key==='t:123').time,5077);
  assert(!JSON.stringify(page).includes('private'));
  await tg('/revoke '+a.state().id);
  assert.equal((await call(a,[])).status,401);
  assert.equal((await call(b,[])).status,200);
  console.log('OK: D1, Telegram checks, two devices, 5077s, bookmarks, history, stale write, revoke');
}finally{global.fetch=original;await mf.dispose();}
