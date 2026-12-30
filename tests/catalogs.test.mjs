// Run offline with node tests/catalogs.test.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const storage=new Map();
function start(files,overrides={}){
  const settings=[], buttons={}, rows=[], events={}, queue=[], details=[];
  let menu;
  class Request {
    open(method,url){this.url=url;}
    setRequestHeader(){}
    send(){queue.push(this);}
    abort(){}
    timeout(){}
    clear(){}
    silent(url,ok){queue.push({url,ok});}
  }
  const sources={tmdb:{full(p,ok,fail){details.push({p,ok,fail});}}};
  const Lampa={
    Api:{sources,partNext(tasks,limit,ok){ok(tasks);}},
    TMDB:{api:url=>'https://tmdb.test/'+url,key:()=>''},Reguest:Request,
    Storage:{get:(k,d)=>structuredClone(storage.get(k)??d),set:(k,v)=>storage.set(k,structuredClone(v)),
      field:k=>k==='tmdb_lang'?'uk-UA':'kbua_channels'},
    Params:{values:{source:{tmdb:'TMDB'}},defaults:{},select(){}},
    SettingsApi:{addComponent(){},addParam(p){settings.push(p);buttons[p.param.name]=p.onChange;}},
    Menu:{render:()=>null}, Controller:{enabled:()=>({name:'settings'})},Select:{show:x=>menu=x},
    Listener:{follow:(k,f)=>(events[k]??=[]).push(f)},
    ContentRows:{add:r=>rows.push(r),call(screen,p,tasks){
      assert.equal(screen,'main');
      for(const r of rows){
        const task=r.call(p,screen);
        if(typeof task==='function')tasks.push(task);
      }
    }}
  };
  const ctx={Lampa,appready:true,XMLHttpRequest:Request,setTimeout,clearTimeout,console,...overrides};
  ctx.window=ctx;
  vm.createContext(ctx);
  for(const name of files)vm.runInContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'),ctx);
  function reply(data){
    const r=queue.shift();
    if(r.ok)return r.ok(data);
    r.responseText=JSON.stringify(data);r.status=200;r.onload();
  }
  return {Lampa,HikkaUA:ctx.HikkaUA,sources,rows,buttons,settings,events,queue,details,reply,menu:()=>menu};
}
{
  let enter,active,primary='kbua_channels',aborted=0;
  const sidebar={length:1,first(){return this;},append(){},on(_,fn){enter=fn;}};
  const {Lampa,HikkaUA,sources,events}=start(['hikka-ua','hikka-ua-menu'],{
    $:selector=>selector==='.hua-sidebar'?{length:0}:sidebar
  });
  Lampa.Storage.field=()=>primary;
  Lampa.Lang={translate:()=>'Головна'};
  Lampa.Activity={active:()=>active,push:p=>{active=p;}};
  const home=()=>events.menu.forEach(fn=>fn({type:'action',action:'main',abort(){aborted++;}}));
  for(const open of [HikkaUA.open,enter]){
    open();
    assert.equal(active.component,'category','Home refreshes the current provider on main');
    assert.equal(active.source,'hikka_ua');
    sources.hikka_ua.category(active,tasks=>assert.equal(tasks.length,5));
    home();
    assert.equal(aborted,0,'Leave normal navigation to Lampa');
  }
  for(const source of ['kbua_channels','tmdb','cub']){
    primary=source;
    active={component:'main',source:'hikka_ua'};
    home();
    assert.equal(active.component,'main');
    assert.equal(active.source,source,'Home must leave a restored legacy Hikka tab');
    home();
  }
  primary='hikka_ua';
  active={component:'main',source:'hikka_ua'};
  home();
  assert.equal(aborted,3,'Do not override an explicitly selected Hikka home');
}
console.log('OK Hikka sidebar, direct open, legacy Home and selected primary source');
const detail={id:301,slug:'example',type_tmdb:2,themoviedb_id:45,name_uk:'Приклад',number_of_episodes:9};
for(const files of [['kb'],['d'],['d','kb']]){
  storage.clear();
  const env=start(files);
  const src=env.sources.dorama_ua||env.sources.kbua_channels;
  let renders=0;
  function done({movie:m}){
    renders++;
    assert.equal(m.id,45);assert.equal(m.tmdb_id,45);assert.equal(m.themoviedb_id,45);
    assert.equal(m.kinobaza_id,301);assert.equal(m.source,'tmdb');
    for(const k of ['genres','production_countries','production_companies','seasons'])assert.ok(Array.isArray(m[k]),k);
  }
  const open={id:'kb_301',card:{id:'kb_301',slug:'example',kinobaza_id:301,name:'Приклад'}};
  src.full(open,done,assert.fail);src.full(open,done,assert.fail);
  assert.equal(env.queue.length,1);
  env.reply(detail);
  assert.equal(env.details.length,1);
  const req=env.details.shift();
  req.fail();req.ok({movie:{id:45}});assert.equal(renders,1);
  const saved={id:'kb_301',card:{id:'kb_301',name:'Приклад'}};
  src.full(saved,done,assert.fail);
  const late=env.details.shift();
  env.events.activity.forEach(f=>f({type:'destroy',object:saved}));
  late.ok({movie:{id:45}});assert.equal(renders,1);
  src.clear();
}
{
  const env=start(['d']);
  let titles;
  env.sources.dorama_ua.list({url:'hot'},r=>titles=Array.from(r.results,c=>c.name),assert.fail);
  const sample={origin_country:['CN'],original_language:'zh',genre_ids:[18]};
  env.reply({results:[{...sample,id:1,name:'雲'},{...sample,id:2,name:'Зірка'}]});
  assert.match(env.queue[0].url,/language=en-US/);
  env.reply({results:[{id:2,name:'Star'},{id:1,name:'Cloud'}]});
  assert.deepEqual(titles,['Cloud','Зірка']);
}
{
  const env=start(['hikka-ua']);
  env.buttons.hua_channels_edit();
  const choose=test=>env.menu().onSelect(env.menu().items.find(test));
  choose(i=>i.key==='ua');choose(i=>i.step===-1);
  assert.equal(env.menu().items[0].key,'ua');
  choose(i=>i.key==='ua');choose(i=>i.share);
  choose(i=>i.key==='top');choose(i=>i.title==='Вимкнути');
  const again=start(['hikka-ua']);
  const row=again.rows.find(r=>r.name==='hikka_ua_ua');
  assert.equal(typeof row.call({source:'kbua_channels'}),'function');
  assert.ok(Array.isArray(row.call({source:'hikka_ua'})));
  again.rows.push({call:()=>cb=>cb({results:[{id:14,source:'tmdb'},{id:'kb_8',source:'kbua_channels'}]})});
  let tasks;
  again.sources.hikka_ua.main({source:'hikka_ua'},t=>tasks=t);
  assert.equal(tasks.length,4,'Only Hikka rows with the selected visibility, no global rows');
  const data=await new Promise(resolve=>{
    tasks[0](resolve);
    setImmediate(()=>{
      assert.match(again.queue[0].url,/anime/);
      again.reply({list:[{slug:'series-season-2',title_en:'Series Season 2',image:'https://cdn.hikka.io/image.jpg',media_type:'tv',mal_id:12}]});
    });
  });
  assert.equal(data.title,'З українським перекладом');
  const c=data.results[0], p={card:c,id:c.id};
  assert.equal(c.background_image,c.poster);
  let count=0;
  const ok=({movie:m})=>{count++;assert.equal(m.id,'hua_series-season-2');assert.equal(m.mal_id,12);};
  again.sources.hikka_ua.full(p,ok,assert.fail);
  again.sources.hikka_ua.full(p,ok,assert.fail);
  assert.equal(again.queue.length,1);
  again.reply({slug:c.slug,mal_id:12,title_en:'Series Season 2',media_type:'tv'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(count,1);
}
console.log('OK · fallback metadata, IDs, request lifecycle, translation, channel order and routing');

// Only the integration plugins own their settings. KB places Dorama's rows.
for (const file of ['kb','hikka-ua','d']) {
  const owner={kb:'kbua_channels','hikka-ua':'hikka_ua',d:'dorama_ua'}[file];
  const params=start([file]).settings;
  assert.ok(params.every(p=>p.component===owner));
  assert.equal(params.some(p=>p.param.name==='kbua_channels_hikka'),file==='hikka-ua');
  assert.equal(params.some(p=>p.param.name==='dorama_ua_layout_home_edit'),file==='d');
}
for (const order of [['kb','d','hikka-ua'],['d','hikka-ua','kb'],['hikka-ua','kb','d']]){
  storage.clear();
  storage.set('dorama_ua_layout_home',{order:['KR','audio'],visible:['KR','audio']});
  storage.set('hua_channels_v1',{shared:['ua']});
  const env=start(order);
  for(const [key,owner] of Object.entries({kbua_channels_hikka:'hikka_ua',hua_channels_edit:'hikka_ua',dorama_ua_layout_home_edit:'dorama_ua'})){
    assert.deepEqual(env.settings.filter(p=>p.param.name===key).map(p=>p.component),[owner]);
  }
  assert.ok(!env.buttons.kbua_channels_anime);
  for(const target of ['hikka_ua','dorama_ua']){
    const params={source:target,component:'main'};
    for(const row of env.rows)assert.equal(row.call(params).length,0);
    let tasks;
    env.sources[target].main(params,t=>tasks=t);
    assert.equal(tasks.length,target==='hikka_ua'?5:14);
  }
  let dest;
  env.Lampa.Activity={push:p=>dest=p};
  env.buttons.dorama_ua_open();
  assert.equal(dest.component,'category');
  assert.equal(dest.source,'dorama_ua');
  let parts;
  env.sources.dorama_ua.category(dest,t=>parts=t);
  const sample={origin_country:['KR'],original_language:'ko',genre_ids:[18]};
  let hot,audio;
  parts[0](data=>hot=data);
  env.reply({results:[{...sample,id:71,name:'Дорама',poster_path:'/one.jpg'}]});
  assert.equal(hot.title,'Популярні дорами');
  assert.equal(hot.results[0].backdrop_path,'/one.jpg');
  parts[1](data=>audio=data);
  env.reply({total:1,data:[{slug:'drama',id:31,number_of_episodes:8,has_ukr_translation:1,
    name_original:'드라마',poster_kinobaza:'poster.jpg'}]});
  assert.equal(audio.title,'З українською озвучкою');
  assert.equal(audio.results[0].background_image,'https://i.kinobazaua.com/w300/poster.jpg');
  const rows=env.rows.filter(r=>r.name.startsWith('dorama_ua_'));
  assert.deepEqual(rows.map(r=>r.name),['dorama_ua_KR','dorama_ua_audio']);
  assert.equal(typeof rows[0].call({source:'kbua_channels'}),'function');
  assert.equal(rows[0].call({source:'tmdb'}).length,0);
  assert.equal(typeof env.buttons.dorama_ua_layout_home_edit,'function');
  assert.ok(!env.buttons.dorama_ua_layout_catalog_edit);
  env.buttons.dorama_ua_layout_home_edit();
  env.menu().onSelect(env.menu().items[0]);
  env.menu().onSelect(env.menu().items[0]);
  assert.deepEqual(storage.get('dorama_ua_layout_home').visible,['audio']);
  const share=env.rows.find(r=>r.name==='hikka_ua_ua');
  assert.equal(typeof share.call({source:'kbua_channels'}),'function');
  storage.set('kbua_channels_hikka',false);
  assert.equal(share.call({source:'kbua_channels'}).length,0);
  assert.equal(typeof share.call({source:'tmdb'}),'function');
}
assert.equal(start(['d']).rows.length,0);
console.log('OK Dorama handoff, load orders, channel preferences and Hikka toggle');

// Native Lampa uses source.toUpperCase() in headers and the card rating.
{
  const {Lampa,events,sources}=start(['kb']);
  const obj={component:'main',title:'Головна - KBUA_CHANNELS',source:'kbua_channels'};
  assert.equal(Lampa.Params.values.source[obj.source],'КіноБаза');
  assert.equal(sources[obj.source].discovery().title,'КіноБаза');
  let head;
  Lampa.Head={title:s=>head=s};
  for(const run of events.activity)run({type:'init',object:obj});
  assert.equal(obj.title,'Головна - КіноБаза');
  assert.equal(obj.source,'kbua_channels');
  assert.equal(head,undefined);
  obj.title='Фільми - KBUA_CHANNELS';
  for(const run of events.activity)run({type:'start',object:obj});
  assert.equal(head,'Фільми - КіноБаза');
  const labels=['KBUA_CHANNELS','TMDB','IMDB'].map(textContent=>({textContent,style:{}}));
  const root={querySelectorAll:sel=>sel==='.source--name'?labels:[]};
  for(const run of events.full)run({type:'build',body:[root]});
  assert.deepEqual(labels.map(el=>el.textContent),['КіноБаза','TMDB','IMDB']);
  labels[0].textContent='KBUA_CHANNELS';
  for(const run of events.full)run({type:'complite',object:{activity:{render:()=>[root]}}});
  assert.equal(labels[0].textContent,'КіноБаза');
}
console.log('OK КіноБаза: source, search, navigation, rating and stable ID');

// Artwork must survive the transition from the sparse KB feed to TMDB.
for(const result of ['empty','wide','error','gallery','poster']){
  storage.clear();
  const env=start(['kb']),kb=env.sources.kbua_channels;
  let item,m;
  kb.list({url:'kbua_channels_series'},row=>item=row.results[0],assert.fail);
  env.reply({data:[{id:301,slug:'example',name_uk:'Приклад',poster_tmdb:'/cover.jpg'}]});
  assert.match(item.background_image,/w500\/cover.jpg$/);
  assert.ok(!item.backdrop_path);
  assert.equal(env.queue.length,0);
  kb.full({id:item.id,card:item},data=>m=data.movie,assert.fail);
  const wide=!['gallery','poster'].includes(result);
  env.reply({...detail,backdrop_tmdb:wide?'/kb.jpg':'',images:result==='poster'?[]:['/extra.jpg']});
  const req=env.details.shift();
  if(result==='error')req.fail();
  else req.ok({movie:{id:45,backdrop_path:result==='wide'?'/tmdb.jpg':null,poster_path:null}});
  assert.equal(m.poster_path,'/cover.jpg');
  assert.equal(m.backdrop_path,({wide:'/tmdb.jpg',gallery:'/extra.jpg',poster:''})[result]??'/kb.jpg');
  if(result==='poster')assert.equal(m.background_image,item.background_image);
  if(result==='wide')assert.deepEqual(Array.from(m.kb_frames),['/kb.jpg','/extra.jpg']);
  if(result==='empty'){
    const img={src:m.background_image,style:{},addEventListener(){}};
    env.events.full.forEach(f=>f({type:'complite',data:{movie:m},body:[{querySelector:()=>img}]}));
    img.onerror();assert.match(img.src,/w1280\/extra.jpg$/);
    img.onerror();assert.match(img.src,/w500\/cover.jpg$/);
    img.onerror();assert.equal(img.onerror,null);
  }
}
console.log('OK KB list, TMDB merge, image fallback and bounded retries');

// The KB search response supplies only a poster and an English release date.
// The separate title endpoint may be unreadable from the TV WebView.
const sparseMovie={id:471449,slug:'danger-in-the-dorm',name_uk:'Хто вбив Беккі?',
  name_original:'Danger in the Dorm',year:2024,released_en:'2025-05-27',poster_tmdb:'/cover.jpg'};
const kbMovie={...sparseMovie,type_tmdb:1,themoviedb_id:1300104,imdb_id:31510901,
  backdrop_tmdb:'/wide.jpg',runtime:86,plot_uk:'Опис',genres:[{id:7,title:'драма'}],
  countries:[{title:'США'}],actors:[{name_uk:'Акторка'},{name_en:'Actor'}]};
function openMovie(android){
  storage.clear();
  const env=start(['kb'],android?{AndroidJS:{httpReq(){}}}:{});
  const kb=env.sources.kbua_channels,native=[],movies=[],queries=[];
  env.Lampa.Android={httpReq:(params,cb)=>native.push({params,cb})};
  env.sources.tmdb.get=(path,params,ok,fail)=>queries.push({path,params,ok,fail});
  let card;
  kb.list({url:'search',query:sparseMovie.name_uk},r=>card=r.results[0],assert.fail);
  env.reply({data:[sparseMovie]});
  const p={id:card.id,card};
  kb.full(p,r=>movies.push(r.movie),assert.fail);
  return {...env,kb,p,native,movies,queries};
}
for(const partial of [true,false]){
  const {kb,native,p,movies,queries,queue,details}=openMovie(true);
  let frame;
  kb.getBackdrop(p.card,path=>frame=path);
  assert.equal(native.length,1);
  const {params,cb}=native[0];
  assert.equal(params.url,'https://kinobazaua.com/api/v1/titles/danger-in-the-dorm');
  cb.complite(partial?JSON.stringify(kbMovie):kbMovie);
  cb.error();cb.complite(kbMovie);
  assert.equal(frame,'/wide.jpg');
  assert.equal(queue.length+queries.length,0);
  assert.equal(details.length,1);
  const req=details[0];
  assert.equal(req.p.id,1300104);
  if(partial)req.ok({movie:{id:1300104,genres:[],production_countries:[]}});
  req.fail();
  assert.equal(movies.length,1);
  const m=movies[0];
  assert.equal(m.imdb_id,'tt31510901');
  assert.equal(m.original_title,sparseMovie.name_original);
  assert.equal(m.release_date,sparseMovie.released_en);
  assert.equal(m.runtime,86);
  assert.equal(m.overview,'Опис');
  assert.equal(m.genres[0].name,'драма');
  assert.equal(m.production_countries[0].name,'США');
  assert.deepEqual(Array.from(m.kb_cast),['Акторка','Actor']);
  assert.equal(m.backdrop_path,'/wide.jpg');
}
{
  const {kb,native,queue,details,movies}=openMovie(true);
  const cb=native[0].cb;
  cb.complite('<html>error</html>');cb.error();
  assert.equal(queue.length,1,'Only one WebView retry');
  kb.clear();
  cb.complite(kbMovie);
  assert.equal(queue[0].onload,null);
  assert.equal(details.length+movies.length,0);
}
{
  const {native,kb,queue,movies,details}=openMovie(true);
  kb.clear();
  native[0].cb.complite(kbMovie);native[0].cb.error();
  assert.equal(queue.length+movies.length+details.length,0,'Cancelled native response must not reopen the card');
}
const tmMovie={id:1300104,original_title:'Danger in the Dorm',release_date:'2027-01-07',
  poster_path:'/cover.jpg',backdrop_path:'/wide.jpg'};
for(const [results,accept] of [
  [[tmMovie,{...tmMovie,id:21,poster_path:'/remake.jpg'}],true],
  [[tmMovie,{...tmMovie,id:42}],false],
  [[{...tmMovie,adult:true}],false],
  [[{...tmMovie,media_type:'tv'}],false],
  [[{...tmMovie,original_title:'Another film'}],false],
  [[{...tmMovie,poster_path:'/remake.jpg'}],false]
]){
  const {queue,queries,details,movies}=openMovie(false);
  queue.shift().onerror();
  assert.equal(queries[0].path,'search/movie');
  assert.equal(queries[0].params.langs,'uk-UA');
  queries[0].ok({results});queries[0].fail();
  assert.equal(details.length,Number(accept));
  if(accept)details[0].ok({movie:{...tmMovie,images:{logos:[{file_path:'/logo.png'}]}}});
  assert.equal(movies.length,1);
  assert.equal(movies[0].id,accept?1300104:'kb_471449');
  assert.equal(movies[0].kinobaza_id,471449);
  assert.equal(movies[0].title,sparseMovie.name_uk);
  assert.equal(movies[0].release_date,accept?tmMovie.release_date:sparseMovie.released_en);
  if(accept)assert.equal(movies[0].images.logos[0].file_path,'/logo.png');
}
{
  const {reply,queries,details,movies}=openMovie(false);
  reply({...kbMovie,themoviedb_id:null});
  assert.equal(queries[0].path,'find/tt31510901');
  queries[0].ok({movie_results:[tmMovie],tv_results:[{id:43}]});
  assert.equal(details[0].p.id,1300104);
  details[0].fail();
  assert.equal(movies[0].overview,'Опис');
}
console.log('OK KB native details, partial TMDB, blocked WebView, ID and poster verification, cancellation');

// Artwork lookups must be strict, shared between the banner and full view, and
// must not rewrite IDs that Sync uses for the actual Hikka release.
{
  storage.clear();
  const env=start(['kb','hikka-ua']);
  const kb=env.sources.kbua_channels,hua=env.sources.hikka_ua;
  const card={source:'kbua_channels',id:'kb_301',kinobaza_id:301,slug:'example'};
  let path;
  kb.getBackdrop(card,x=>path=x);
  env.reply({...detail,id:302,backdrop_tmdb:'/wrong.jpg'});
  assert.equal(path,'');
  kb.getBackdrop({...card,slug:'right'},x=>path=x);
  env.reply({...detail,slug:'right',backdrop_tmdb:'/wide.jpg'});
  assert.equal(path,'/wide.jpg');
  const requests=[],frames=[];
  env.sources.tmdb.get=(url,params,ok,error)=>requests.push({url,params,ok,error});
  kb.getBackdrop({...card,slug:'no-frame'},x=>path=x);
  env.reply({...detail,slug:'no-frame'});
  assert.equal(requests[0].url,'tv/45');
  requests.shift().ok({id:45,backdrop_path:'/tmdb.jpg'});
  assert.equal(path,'/tmdb.jpg');
  const anime=Object.freeze({source:'hikka_ua',id:'hua_solo2',slug:'solo2',method:'tv',mal_id:58567});
  hua.getBackdrop(anime,p=>frames.push(p));
  hua.getBackdrop(anime,p=>frames.push(p));
  assert.equal(requests.length,1);
  assert.equal(requests[0].url,'tv/127532');
  requests.shift().ok({id:127532,backdrop_path:'/solo.jpg'});
  hua.getBackdrop(anime,p=>frames.push(p));
  assert.deepEqual(frames,Array(3).fill('/solo.jpg'));
  assert.equal(requests.length,0);
  const match={genre_ids:[16],original_language:'ja',first_air_date:'2025-03-01',original_name:'作品',backdrop_path:'/art.jpg'};
  for(const [slug,results,expected] of [
    ['exact',[match],'/art.jpg'],['ambiguous',[match,match],''],['wrong',[{...match,original_name:'作品 2'}],''],
    ['year',[{...match,first_air_date:'2024-03-01'}],''],['missing',[],'']
  ]){
    hua.getBackdrop({...anime,id:'hua_'+slug,slug,mal_id:999999,hua_media:'tv',hua_native:'作品',year:2025},p=>path=p);
    assert.equal(requests[0].url,'search/tv');
    requests.shift().ok({results});
    assert.equal(path,expected);
  }
}
console.log('OK Hikka and KB art uses verified identities, rejects ambiguous matches and shares requests');

// Each catalog must also be installable without the other.
function sharedSource(name){
  return readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8')
    .match(/function tmdbArt\(\)\{[\s\S]*?return L\.Api\.uaBackdropV1=.+?\n  \}/)[0];
}
assert.equal(sharedSource('kb'),sharedSource('hikka-ua'));
const animeCard={source:'hikka_ua',id:'hua_test',slug:'test',method:'tv',mal_id:52211};
const kbCard={id:'kb_319653',kinobaza_id:319653,method:'tv',tmdb_id:204832};
const gallery=[
  {file_path:'/poster.jpg',width:600,height:900},
  {file_path:'/narrow.jpg',aspect_ratio:0.75},
  {file_path:'/caption.jpg',iso_639_1:'en',width:1920,height:1080},
  {file_path:'//invalid-host/x.jpg'},
  {file_path:'/large.jpg',iso_639_1:null,width:1920,height:1080},
  {file_path:'/large.jpg',width:1920,height:1080},
  {file_path:'/small.jpg',width:780,height:439}
];
for(const files of [['kb','hikka-ua'],['hikka-ua','kb'],['kb'],['hikka-ua']]){
  storage.clear();
  const {sources}=start(files),pending=[],received=[];
  sources.tmdb.get=(url,params,ok,fail)=>pending.push({url,params,ok,fail});
  function lookup(file){
    const kb=file==='kb';
    sources[kb?'kbua_channels':'hikka_ua'].getBackdrop(kb?kbCard:animeCard,(path,more)=>{
      received.push([path,...more]);more.length=0;
    });
  }
  files.forEach(lookup);
  assert.equal(pending.length,1);
  const req=pending.shift();
  assert.equal(req.url,'tv/204832');
  assert.equal(req.params.filter.append_to_response,'images');
  req.ok({id:204832,backdrop_path:'/poster.jpg',poster_path:'/poster.jpg',images:{backdrops:gallery}});
  req.fail();
  files.forEach(lookup);
  assert.equal(pending.length,0);
  assert.deepEqual(received,Array(files.length*2).fill(['/large.jpg','/small.jpg','/caption.jpg']));
}
console.log('OK both load orders, standalone providers, one TMDB request, gallery filtering and cache isolation');

{
  storage.clear();
  const {sources,reply,queue}=start(['kb']),calls=[],seen=[];
  const kb=sources.kbua_channels;
  const run=c=>kb.getBackdrop(c,p=>seen.push(p));
  sources.tmdb.get=(u,p,ok)=>calls.push({u,p,ok});
  run(kbCard);
  calls.shift().ok({id:204832});
  const galleryReq=calls.shift();
  assert.equal(galleryReq.u,'tv/204832/images');
  galleryReq.ok({id:204832,backdrops:gallery});
  run({...kbCard,method:'movie'});
  const film=calls.shift();assert.equal(film.u,'movie/204832');
  film.ok({id:204833,backdrop_path:'/unrelated.jpg'});
  run({...kbCard,tmdb_id:0,slug:'known'});
  reply({id:319653,type_tmdb:2,imdb_id:21209804});
  const find=calls.shift();
  assert.equal(find.u,'find/tt21209804');
  assert.equal(find.p.filter.external_source,'imdb_id');
  find.ok({movie_results:[{id:77,backdrop_path:'/wrong.jpg'}],tv_results:[{id:204832,backdrop_path:'/exact.jpg'}]});
  run({id:'kb_15',slug:'other'});
  kb.clear();assert.equal(queue[0].onload,null);
  run({id:'kb_17',method:'tv'});
  run({...kbCard,adult:true});
  assert.deepEqual(seen,['/large.jpg','','/exact.jpg','','','']);
  assert.equal(calls.length,0);
}
console.log('OK missing appended gallery, movie vs series, IMDb lookup, cancellation and adult guard');

{
  const {sources}=start(['hikka-ua']),hua=sources.hikka_ua,req=[],seen=[];
  sources.tmdb.get=(url,params,ok)=>req.push({url,params,ok});
  const card={...animeCard,hua_media:'tv',mal_id:999999,hua_native:'アニメ',original_title:'Test: Show',year:2025};
  const row={id:237,original_language:'ja',genre_ids:[16],name:'Test – Show',first_air_date:'2025-04-15'};
  hua.getBackdrop(card,p=>seen.push(p));
  assert.equal(decodeURIComponent(req[0].params.query),'アニメ');
  req.shift().ok({results:[]});
  assert.equal(decodeURIComponent(req[0].params.query),'Test: Show');
  req.shift().ok({results:[row]});
  assert.equal(req[0].url,'tv/237');
  req.shift().ok({id:237,images:{backdrops:gallery}});
  for(const year of [2024,2025]){
    const c=Object.freeze({...card,slug:'second'+year,hua_native:'',original_title:'Test Show 2nd Season'});
    hua.getBackdrop(c,p=>seen.push(p));
    assert.equal(decodeURIComponent(req[0].params.query),'Test Show');
    req.shift().ok({results:[{...row,id:year,first_air_date:'2023-12-05',backdrop_path:'/parent.jpg'}]});
    assert.equal(req[0].url,'tv/'+year);
    req.shift().ok({id:year,backdrop_path:'/parent.jpg',seasons:[{season_number:2,air_date:year+'-01-04'}]});
  }
  assert.deepEqual(seen,['/large.jpg','','/parent.jpg']);
}
console.log('OK alternate anime titles, missing search art and season air year verification');

{
  let timeout;
  const {sources}=start(['hikka-ua'],{setTimeout:cb=>{timeout=cb;},clearTimeout(){}});
  const seen=[];
  let reply;
  sources.tmdb.get=(url,p,ok)=>{reply=ok;};
  sources.hikka_ua.getBackdrop(animeCard,x=>seen.push(x));
  timeout();
  reply({id:204832,backdrop_path:'/late.jpg'});
  assert.deepEqual(seen,['']);
}
console.log('OK timeout completes once and ignores late TMDB data');

for(const file of ['kb','hikka-ua']){
  const images=[],requests=[];
  class Image {constructor(){images.push(this);this.naturalWidth=1280;this.naturalHeight=720;}}
  const {events,sources,Lampa}=start([file],{Image,document:{body:{contains:i=>i.mounted}}});
  Lampa.TMDB.image=s=>'https://cdn.test/'+s;
  sources.tmdb.get=(path,p,ok)=>requests.push(ok);
  const img={src:'https://cdn.test/poster.jpg',style:{},mounted:true,addEventListener(){}};
  const root={0:{querySelector:()=>img},find:q=>q.startsWith('img.')?[img]:{first:()=>({length:0})}};
  function mount(movie){
    for(const listener of events.full)listener({type:'complite',object:{activity:{render:()=>root}},body:root,data:{movie}});
  }
  const card=file==='kb'?kbCard:animeCard;
  mount(card);mount(card);
  img.src='https://lampa.test/img/img_broken.svg';
  requests.shift()({id:204832,backdrop_path:'/failed.jpg',images:{backdrops:gallery}});
  assert.equal(images.length,1);
  assert.match(images[0].src,/failed.jpg/);
  images.shift().onerror();
  assert.match(img.src,/img_broken/);
  images.shift().onload();assert.match(img.src,/w1280\/large.jpg$/);
  mount({...card,tmdb_id:34});
  requests.shift()({id:34,backdrop_path:'/stale.jpg'});
  img.mounted=false;images.shift().onload();
  assert.match(img.src,/w1280\/large.jpg$/);
  assert.equal(requests.length,0);
}
console.log('OK both native views recover from broken posters, wait for decode and reject detached cards');

{
  storage.clear();
  const {sources,reply,queue}=start(['kb']);
  sources.tmdb.get=(url,p,ok,fail)=>fail();
  let path;
  sources.kbua_channels.getBackdrop({...kbCard,slug:'mashle'},x=>path=x);
  assert.equal(queue.length,1);
  reply({id:319653,images:['/kb-fallback.jpg']});
  assert.equal(path,'/kb-fallback.jpg');
}
console.log('OK verified KB gallery remains available when TMDB is offline');
