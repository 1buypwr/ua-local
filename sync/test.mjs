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
  const src=readFileSync('../sync.js','utf8');
  const only=vm.runInNewContext(src.slice(src.indexOf('  function seasons('),src.indexOf('  function summary('))+
    src.slice(src.indexOf('  function onlySeason('),src.indexOf('  function mark('))+'onlySeason',{point:()=>({})});
  const card={status:'Returning Series',seasons:[{season_number:0},{season_number:1,episode_count:8}]};
  assert(only(card,{s:1}));
  assert(!only({...card,number_of_seasons:2},{s:1}));
  assert(!only({...card,seasons:[...card.seasons,{season_number:2}]},{s:1}));
  const sakamoto={number_of_seasons:2,number_of_episodes:23,seasons:[
    {season_number:1,episode_count:22},{season_number:2,episode_count:1,air_date:'2099-01-18'}]};
  assert(only(sakamoto,{s:1}));
  sakamoto.seasons[1].air_date='2020-01-18';
  assert(!only(sakamoto,{s:1}));
  assert(only({...sakamoto,last_episode_to_air:{season_number:1,episode_number:22}},{s:1}));
  const DB=await mf.getD1Database('DB');
  await DB.exec(readFileSync('schema.sql','utf8').trim());
  const env={DB,OWNER_ID:'100',WEBHOOK_SECRET:'secret',BOT_TOKEN:'mock'};
  let message,markup;
  global.fetch=async (url,opts)=>{
    assert(url.endsWith('/sendMessage'));
    ({text:message,reply_markup:markup}=JSON.parse(opts.body));
    return Response.json({ok:true});
  };
  const post=(route,body,headers={})=>worker.fetch(new Request('https://sync.test/'+route,
    {method:'POST',headers,body:JSON.stringify(body)}),env);
  async function tg(text,id=100,extra={}){
    message='';markup=undefined;
    const r=await post('telegram',{message:{chat:{id,type:'private'},from:{id},text,...extra}},{'X-Telegram-Bot-Api-Secret-Token':'secret'});
    assert.equal(r.status,200);return message;
  }
  assert.equal((await post('telegram',{})).status,403);
  assert.equal((await (await post('health',{})).json()).workerRelease,'1.7.5');
  assert.equal(await tg('/backups'),'Копій немає');
  assert.equal(await tg('/pair',99),'');
  async function device(){
    const code=(await tg('/pair')).match(/\d{12}/)[0],store={},actions={},events={},times={},marks=[];
    let menu;
    const full={card:[],book:[],history:[],like:[],viewed:[],look:[]};
    const listener={follow:(key,fn)=>events[key]=fn};
    class XHR{
      open(method,url){this.route=url.split('/').pop();this.headers={};}
      setRequestHeader(k,v){this.headers[k]=v;}
      async send(body){
        const r=await post(this.route,JSON.parse(body),this.headers);
        this.status=r.status;this.responseText=await r.text();this.onload();
      }
    }
    const win={addEventListener(){}},prefs={};
    const Lampa={Utils:{hash:t=>String(t.length)},SettingsApi:{addComponent(){},addParam:p=>actions[p.param.name]=p.onChange},
      Storage:{set:(k,v)=>prefs[k]=v,get:(k,v)=>k==='sync_server'?'https://sync.test':prefs[k]??v},Controller:{enabled:()=>({}),toggle(){}},
      Select:{show:m=>menu=m},Input:{edit:(opts,fn)=>fn(opts.layout?code:'Кіно')},Player:{listener},PlayerVideo:{listener},
      Favorite:{listener,full:()=>full,read(){},check:c=>Object.fromEntries(['book','history','like','viewed','look'].map(t=>[t,full[t].includes(c.id)])),
        toggle(tag,c){const on=!this.check(c)[tag];if(on)this.add(tag,c);else this.remove(tag,c);return on;},
        add(tag,c){marks.push([tag,c.id]);(full[tag]||=[]).unshift(c.id);full.card.push(c);events.add({where:tag,card:c});},
        remove(tag,c){full[tag]=full[tag].filter(id=>id!==c.id);events.remove({where:tag,card:c,method:'id'});}},
      Timeline:{listener,view:h=>times[h],update(r){times[r.hash]=r;events.update({data:{hash:r.hash,road:r}});}},Noty:{show(){}}};
    vm.runInNewContext(readFileSync('../sync.js','utf8'),{Lampa,window:win,
      localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setInterval(){},setTimeout(){},XMLHttpRequest:XHR});
    const state=()=>JSON.parse(store.sync_d1_0||'{}');
    async function wait(predicate){
      for(let i=0;i<150;i++){if(predicate())return;await new Promise(r=>setTimeout(r,10));}
      throw Error('timeout '+state().error);
    }
    actions.sync_pair();await wait(()=>state().last);
    assert.equal((await post('pair',{code})).status,403);
    return {favorite:Lampa.Favorite,timeline:win.SyncEpisodes.timeline,state,events,times,marks,actions,wait,full,choose:i=>menu.onSelect(menu.items[i]),refresh:()=>actions.sync_restore()};
  }
  const a=await device();
  a.events.add({where:'book',card:{id:12,title:'Demo',url:'private'}});
  // Android can hand off playback without ever sending a timeupdate.
  a.events.external({card:{id:13,title:'External'},url:'https://private.invalid/movie'});
  a.events.external({movie:{id:13,title:'External'}});
  assert.deepEqual(a.full.history,[13]);
  assert.equal(a.state().pending['f:history:tmdb:movie:13'].card.title,'External');
  a.events.update({data:{hash:'987',road:{time:0,duration:0,percent:100,season:2,episode:3,card:'tv_12'}}});
  a.events.start({timeline:{hash:'123',time:5077,duration:11000,percent:46,season:3,episode:7,card:'tv:12'}});
  a.events.timeupdate({current:5077,duration:11000});
  a.events.pause();
  await a.wait(()=>!Object.keys(a.state().pending).length);
  const b=await device();
  assert.equal(b.times[123].time,5077);
  assert.equal(b.times[123].episode,7);
  assert.equal(b.times[987].percent,100);
  a.events.update({data:{hash:'987',road:{time:0,duration:0,percent:0,season:2,episode:3,card:'tv_12'}}});
  await a.refresh();await b.refresh();
  assert.equal(b.times[987].percent,0);
  assert.deepEqual(b.marks,[['book',12],['history',13]]);
  const call=(d,items)=>post('sync',{version:'1.1',cursor:0,items},{Authorization:'Bearer '+d.state().token});
  const mapping={key:'m:7012345678901234',updated:Date.now(),to:2,tmdb:123,offset:0,lengths:[12,13]};
  assert.equal((await call(a,[mapping])).status,200);
  const stored=await DB.prepare("SELECT body FROM records WHERE k=?").bind(mapping.key).first();
  assert.deepEqual(JSON.parse(stored.body),mapping);
  assert.equal((await call(b,[{...mapping,offset:-1}])).status,400);
  assert.equal((await call(b,[{...mapping,lengths:[0]}])).status,400);
  await b.refresh();
  assert(!b.state().error,b.state().error);assert.equal(b.state().meta[mapping.key].tmdb,123);
  assert.equal((await call(a,[{key:mapping.key,updated:mapping.updated+100,deleted:true}])).status,200);
  await b.refresh();assert.equal(b.state().meta[mapping.key].deleted,true);
  const anime={source:'tmdb',id:985,name:'Series',original_name:'Series',number_of_seasons:2};
  const rel={source:'hikka_ua',id:'hua_two',name:'Інша назва',mal_id:12345,number_of_seasons:1};
  const track=a.timeline(anime,2,1,{syncVerified:true,mal:12345,malEpisode:1});
  a.events.update({data:{hash:track.hash,road:{time:650,duration:1000,percent:65,season:2,episode:1}}});
  await a.refresh();await b.refresh();
  assert.equal(b.timeline(rel,1,1).time,650);
  assert.equal(b.timeline({...rel,mal_id:23456},1,1).time,0);
  const page=await (await call(a,[{key:'t:123',time:4,duration:20,percent:20,updated:1}])).json();
  assert.equal(page.items.find(r=>r.key==='t:123').time,5077);
  assert(!JSON.stringify(page).includes('private'));
  b.actions.sync_categories();b.choose(0);b.choose(1);b.choose(0);b.choose(0);
  await b.refresh();await a.refresh();
  assert(Object.values(a.state().meta).some(m=>m.name==='Кіно'));
  assert(Object.keys(a.state().meta).some(k=>k.startsWith('u:')));
  a.events.add({where:'book',card:{id:55}});
  await a.refresh();await b.refresh();
  assert.deepEqual(b.full.book,[55,12]);
  b.full.book.reverse();
  await b.actions.sync_order();await a.refresh();
  assert.deepEqual(a.full.book,[12,55]);
  const copy=(await tg('/backup')).match(/\d{13}/)[0];
  assert((await tg('/backups')).includes(copy));
  a.events.remove({where:'book',method:'id',card:{id:12}});
  a.events.add({where:'like',card:{id:12}});
  await a.refresh();await b.refresh();
  assert.deepEqual(b.full.book,[55]);assert.deepEqual(b.full.like,[12]);
  assert(!Object.keys(b.state().pending).length);
  assert((await tg('/restore '+copy)).includes('Відновлено'));
  await b.refresh();
  assert.deepEqual(b.full.book,[12,55]);assert.deepEqual(b.full.like,[12]);
  // The old schema has no pending-delete table. Upgrade in place, without
  // modifying live records, another owner's snapshot or the pairing code.
  const other=(await tg('/backup')).match(/\d{13}/)[0];
  assert.notEqual(other,copy);
  await DB.prepare("INSERT INTO snapshots VALUES ('101',?,'test','{}')").bind(+other).run();
  const rows=async()=> (await DB.prepare('SELECT * FROM snapshots ORDER BY owner,created,k').all()).results;
  const active=async()=> (await DB.prepare('SELECT * FROM records ORDER BY seq').all()).results;
  const beforeDelete=await rows(),live=await active();
  const pairing=(await tg('/pair')).match(/\d{12}/)[0];
  assert.match(await tg('/backups'),/час Києва.*(?:КіБ| Б) · записів/s);
  const button=markup.keyboard.find(([x])=>x.text.endsWith(other))[0].text;
  assert.match(await tg(button),/2 хвилин/);
  const cancelled=markup.keyboard[0][0].text;
  assert.match(await tg(markup.keyboard[1][0].text),/скасовано/);
  assert.match(await tg(cancelled),/недійсне/);
  const picked=await tg('/delete_backup '+other);
  const typed=picked.match(/\/confirm_delete \d{13} [a-f0-9]{12}/)[0];
  await tg('/backups');
  assert.match(await tg(typed),/недійсне/);
  await tg(button);
  assert.match(await tg('/cancel'),/скасовано/);
  assert.match(await tg('/delete_backup '+other),/2 хвилин/);
  const expired=markup.keyboard[0][0].text;
  await DB.exec("UPDATE snapshot_delete_requests SET expires=0 WHERE owner='100'");
  assert.match(await tg(expired),/прострочене/);
  assert.match(await tg('/delete_backup 1111111111111'),/не знайдено/);
  await tg('/delete_backup '+copy);
  const superseded=markup.keyboard[0][0].text;
  await tg(button);
  const confirmed=markup.keyboard[0][0].text;
  assert.match(await tg(superseded),/недійсне/);
  assert.match(await tg(confirmed.replace(other,copy)),/недійсне/);
  assert.equal(await tg(confirmed,101),'');
  for(const extra of [{from:{id:101}},{from:{id:100,is_bot:true}},{forward_origin:{}},{chat:{type:'group',id:100}}]){
    assert.equal(await tg(confirmed,100,extra),'');
  }
  assert.deepEqual(await rows(),beforeDelete);
  assert.match(await tg(confirmed),/видалено/);
  assert.equal(markup.remove_keyboard,true);
  assert.match(await tg(confirmed),/недійсне/);
  assert.deepEqual(await rows(),beforeDelete.filter(r=>r.owner!=='100'||r.created!==+other));
  assert.deepEqual(await active(),live);
  assert.match(await tg('/restore '+other),/не знайдено/);
  assert((await tg('/backups')).includes(copy));
  const typedTarget=(await tg('/backup')).match(/\d{13}/)[0];
  const prompt=await tg('/delete_backup '+typedTarget);
  assert.match(await tg(prompt.match(/\/confirm_delete \d{13} [a-f0-9]{12}/)[0]),/видалено/);
  assert.equal((await post('pair',{code:pairing})).status,200);
  console.log('OK Telegram snapshot deletion: owner, ID, cancellation, expiry, replay and isolation');
  assert((await tg('/source tmdb')).includes('TMDB_TOKEN'));
  env.TMDB_TOKEN='fake';
  assert((await tg('/source both')).includes('Кінобаза + TMDB'));
  await tg('/quiet off');await tg('/alerts_on');
  const record={key:'f:look:tmdb:tv:100',updated:Date.now(),card:{id:100,name:'Demo',slug:'demo'}};
  assert.equal((await call(b,[record])).status,200);
  const telegram=global.fetch;
  let tm=0,kb=0,episode=1;
  global.fetch=async (url,opts)=>{
    if(url.includes('api.telegram.org'))return telegram(url,opts);
    if(url.includes('api.themoviedb.org')){
      tm++;
      return Response.json({name:'Demo',last_episode_to_air:{season_number:1,episode_number:episode,air_date:new Date().toISOString().slice(0,10)}});
    }
    assert(url.includes('kinobaza.com.ua'));kb++;
    return Response.json(url.includes('episodes?')?{data:[{episode,season:1,title:'Назва',release_date:Math.floor(Date.now()/86400000)*86400}]}:
      {id:10,name_uk:'Тест',themoviedb_id:100,number_of_seasons:1,number_of_episodes:12,slug:'demo'});
  };
  message='';await worker.scheduled({},env);assert.equal(message,'');
  episode++;await worker.scheduled({},env);assert(message.includes('S01E02')&&message.includes('Кінобаза + TMDB'));
  message='';await worker.scheduled({},env);assert.equal(message,'');
  await tg('/source kb');tm=0;episode++;await worker.scheduled({},env);assert.equal(tm,0);assert(message.includes('S01E03'));
  await tg('/source tmdb');kb=0;episode++;await worker.scheduled({},env);assert.equal(kb,0);assert(message.includes('S01E04'));
  await tg('/alerts_off');tm=0;await worker.scheduled({},env);assert.equal(tm,0);
  global.fetch=telegram;
  await tg('/quiet 23 08');await tg('/ua 1080');
  const push=()=>post('sync',{version:'1.1',items:[],cursor:0,audio:[
    {key:'movie:222',title:'HD',height:720,language:'uk'},
    {key:'movie:223',title:'FullHD',height:1080,language:'uk'}
  ]},{Authorization:'Bearer '+b.state().token});
  assert.equal((await push()).status,200);
  const day=Date.now()+8*86400000;
  const midnight=day-day%86400000;
  message='';await worker.scheduled({scheduledTime:midnight},env);assert.equal(message,'');
  const before=(await tg('/backups'));
  assert(before.includes(String(midnight)));
  message='';await worker.scheduled({scheduledTime:midnight+36000000},env);
  assert(message.includes('FullHD'));assert.equal(await tg('/backups'),before);
  await push();message='';await worker.scheduled({scheduledTime:midnight+40000000},env);assert.equal(message,'');
  const movie={key:'f:book:tmdb:movie:912',updated:Date.now(),card:{id:912,title:'Тест',original_title:'Test',release_date:'2025-07-01'}};
  assert.equal((await call(b,[movie])).status,200);
  let quality='CAM 1080p',voice='Дубляж',requests=0;
  global.fetch=async (url,opts)=>{
    if(url.includes('api.telegram.org'))return telegram(url,opts);
    requests++;
    assert(url.startsWith('https://kinotron.tv/'));
    if(url.includes('index.php'))return new Response('<a class="th-in" href="https://kinotron.tv/1-test.html"><span>2025 • </span></a>');
    return new Response(`<div class="foriginal">Test</div><div class="fsubtitle fx-1">Фільм українською</div>
      <li><span>Рік:</span> 2025</li><li><span>Озвучення:</span> ${voice}</li><div class="fquality">${quality}</div>`);
  };
  await tg('/quiet off');
  const run=async h=>{message='';await worker.scheduled({scheduledTime:midnight+h*3600000},env);return message;};
  assert.equal(await run(13),'');
  quality='1080p';voice='Українські субтитри';assert.equal(await run(14),'');
  voice='Дубляж';assert.match(await run(15),/1080p.*KinoTron/s);
  assert.match(await tg('/status'),/збігів 1/);
  assert.equal(await run(16),'');
  quality='2160p';assert.match(await run(17),/2160p/);
  assert.equal(await run(18),'');
  global.fetch=async(url,opts)=>{
    if(url.includes('api.telegram.org'))return telegram(url,opts);
    if(!url.includes('eneyida.tv'))throw Error('offline');
    return new Response(url.includes('index.php')?
      '<a class="short_title" href="https://eneyida.tv/12-test.html">Тест</a><div>2025 &bull; Test</div>':
      '<title>Тест українською</title><div class="full_header-subtitle">Test</div><div class="meta label_quel-hd">FullHD</div>/xfsearch/year/2025/ Жанр:</span> <a href="#">фільм</a> Звук:</span> дубляж</li>');
  };
  await call(b,[{...movie,key:'f:book:tmdb:movie:913',card:{...movie.card,id:913}}]);
  assert.match(await run(19),/1080p.*Eneyida/s);
  const done={...record,key:'f:viewed:tmdb:tv:100',updated:Date.now()};
  await call(b,[done,{...done,key:'f:book:tmdb:tv:100',updated:done.updated+1}]);
  await DB.exec("INSERT INTO notify_queue(owner,k,message) VALUES('100','hd:tv:100:1:1','stale')");
  await DB.exec("DELETE FROM audio_monitor WHERE k='tv:100'");
  await run(21);
  assert.equal(await DB.prepare("SELECT k FROM audio_monitor WHERE k='tv:100'").first(),null);
  assert.equal(await DB.prepare("SELECT k FROM notify_queue WHERE k='hd:tv:100:1:1'").first(),null);
  const manual={key:'a:tv:888',card:{id:888,name:'Season test'},s:2,n:3,updated:Date.now()};
  assert.equal((await call(b,[manual,{key:'a:tags',tags:[],updated:Date.now()}])).status,200);
  assert.match(await tg('/watchlist'),/Season test · S2E3/);
  assert.doesNotMatch(await tg('/watchlist'),/Тест/);
  assert.match(await tg('/scan'),/перевірено 0/);
  await post('sync',{version:'1.1',cursor:0,items:[],audio:[2,3].map(n=>({key:'tv:888:2:'+n,title:'Ep '+n,language:'uk',height:1080}))},{Authorization:'Bearer '+b.state().token});
  const matched=await DB.prepare("SELECT k FROM notify_queue WHERE k LIKE 'hd:tv:888:%'").all();
  assert.deepEqual(matched.results.map(r=>r.k),['hd:tv:888:2:3']);
  await call(b,[{...manual,s:0,n:0,updated:manual.updated+1}]);
  assert.match(await tg('/scan'),/перевірено 1/);
  await call(b,[{...manual,off:true,updated:manual.updated+2}]);
  assert.doesNotMatch(await tg('/watchlist'),/Season test/);
  await tg('/ua off');const n=requests;await run(20);assert.equal(requests,n);
  const stat={key:'s:abcd1234abcd1234:20261221',seconds:160,updated:Date.now()};
  await call(a,[stat]);await call(a,[stat]);
  await call(b,[{...stat,key:'s:aaaa1234aaaa1234:20261221',seconds:40}]);
  const stats=await (await call(b,[])).json();
  assert.equal(stats.items.reduce((total,r)=>total+(r.seconds||0),0),200);
  assert((await tg('/status')).includes('1.7.5'));
  await b.refresh();assert(!b.state().error,b.state().error);
  const hua=q=>post('hikka',q,{Authorization:'Bearer '+a.state().token});
  assert.equal((await post('hikka',{action:'me'})).status,401);
  assert.equal((await hua({action:'me'})).status,403);
  assert.equal((await hua({action:'details',slug:'../invalid'})).status,400);
  env.HIKKA_TOKEN='mock-only';
  let saved;
  global.fetch=async (url,opts)=>{
    assert(url.startsWith('https://api.hikka.io/'));
    if(url.includes('/anime?')){assert(!opts.headers.auth);return Response.json({list:[]});}
    if(url.endsWith('/related/anime/test/franchise')){
      assert(!opts.headers.auth);
      return Response.json({anime:[{slug:'test'}],relations:[],manga:[{}]});
    }
    assert.equal(opts.headers.auth,'mock-only');
    if(opts.method==='PUT')saved=JSON.parse(opts.body);
    return Response.json({score:8,note:'test',episodes:7,rewatches:1});
  };
  assert.equal((await hua({action:'catalog'})).status,200);
  const franchise=await hua({action:'franchise',slug:'test',relations:true});
  assert.deepEqual(await franchise.json(),{list:[{slug:'test'}],relations:[]});
  assert.equal((await hua({action:'save',slug:'test',status:'watching',episodes:3})).status,200);
  assert.deepEqual(saved,{score:8,episodes:7,note:'test',rewatches:1,status:'watching'});
  global.fetch=telegram;
  // The stock Lampa action must send episode marks as well as the status.
  const show={source:'tmdb',id:98765,name:'Status test',original_name:'Status test',number_of_seasons:1,
    number_of_episodes:12,next_episode_to_air:{season_number:1,episode_number:11,air_date:'2099-01-01'}};
  a.timeline(show,1,2).handler(25,300,1200);
  assert.equal(a.favorite.toggle('viewed',show),true);
  await a.refresh();await b.refresh();
  assert.ok(b.favorite.check(show).viewed);
  for(let n=1;n<=10;n++)assert.equal(b.timeline(show,1,n).percent,100);
  assert.equal(b.timeline(show,1,11).percent,0);
  assert.equal(Object.keys(b.state().pending).length,0);
  a.actions.sync_undo();
  await a.refresh();await b.refresh();
  assert.equal(b.favorite.check(show).viewed,false);
  assert.equal(b.timeline(show,1,1).percent,0);
  assert.equal(b.timeline(show,1,2).time,300);
  console.log('OK Sync: native watched action, 10/10 released episodes and undo on two devices');
  await tg('/revoke '+a.state().id);
  assert.equal((await call(a,[])).status,401);
  assert.equal((await call(b,[])).status,200);
  console.log('OK: D1, Telegram checks, two devices, 5077s, bookmarks, history, stale write, categories, order, deletion, backup, restore, revoke');
}finally{global.fetch=original;await mf.dispose();}
