// Run offline with node tests/catalogs.test.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const storage=new Map();
function start(files){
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
  const ctx={Lampa,appready:true,XMLHttpRequest:Request,setTimeout,clearTimeout,console};
  ctx.window=ctx;
  vm.createContext(ctx);
  for(const name of files)vm.runInContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'),ctx);
  function reply(data){
    const r=queue.shift();
    if(r.ok)return r.ok(data);
    r.responseText=JSON.stringify(data);r.status=200;r.onload();
  }
  return {Lampa,sources,rows,buttons,settings,events,queue,details,reply,menu:()=>menu};
}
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
