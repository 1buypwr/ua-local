import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function part(file,start,end){
  const src=readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8');
  const a=src.indexOf(start),b=src.indexOf(end,a);
  assert.ok(a>=0&&b>a,start);
  return src.slice(a,b);
}
const skin={index:0,cards:[1,2,3,4],show(){}};
vm.runInNewContext(part('skin','function step(dir)','function replace(rows')+
  part('skin','function homePage(','function installHome('),skin);
for(const [delta,i] of [[1,1],[1,2],[1,3],[1,0],[-1,3],[-1,2]]){
  skin.step(delta);
  assert.equal(skin.index,i);
}

const hua={source:'hikka_ua'};
vm.runInNewContext(part('hikka-ua','function str(v)','function decode(q)')+
  part('hikka-ua','function relatedReleases','function seasonRail'),hua);
const series=(slug,media_type,year,title_en)=>({slug,media_type,year,title_en});
const a=series('a','tv',2022,'Title'),b=series('b','tv',2025,'Title Season 2');
const movie=series('film','movie',2024,'Title: Film');
const list=[b,movie,a,series('special','special',2023,'Title: Special'),a,series('music','music',2021,'Music')];
const parts=hua.relatedReleases(hua.card(b),{list});
assert.deepEqual(Array.from(parts,r=>r.type),['Сезон 1','Спецвипуск','Фільм']);
assert.equal(parts[2].card.method,'movie');
assert.equal(parts[0].card.source,'hikka_ua');
assert.equal(parts[0].card.id,'hua_a');
const fromFilm=hua.relatedReleases(hua.card(movie),{list});
assert.equal(fromFilm.at(-1).previous,false);
assert.equal(fromFilm.at(-1).type,'Сезон 2');

// Same franchise does not imply the same series. Keep extras off the main traversal.
const ova=series('ova','ova',2023,'A different subtitle');
const spin=series('spin','tv',2024,'Title: Side Story');
const unrelated=series('other','tv',2025,'Other series');
const edge=(slug,related_slug,relation_type='sequel')=>({slug,related_slug,relation_type,
  content_type:'anime',related_content_type:'anime'});
const graph={list:[...list,ova,spin,unrelated],relations:[
  edge('a','b'),edge('a','film','summary'),edge('a','special','side_story'),
  edge('b','ova','side_story'),edge('a','spin','spin_off'),edge('other','special','side_story'),
  {...edge('other','a'),content_type:'manga'}
]};
const slugs=(c,d)=>Array.from(hua.relatedReleases(hua.card(c),d),r=>r.card.slug).sort();
assert.deepEqual(slugs(b,graph),['a','film','ova','special']);
assert.deepEqual(slugs(movie,graph),['a','b','ova','special']);
assert.deepEqual(slugs(spin,graph),[]);
assert.deepEqual(slugs(b,{list:[...list,unrelated]}),['a','film','special']);
assert.deepEqual(slugs(b,{list:[unrelated]}),[]);

// Hikka groups Burn the Witch with Bleach by alternative setting.
const bleach=series('bleach','tv',2004,'Bleach');
const arc=series('arc','tv',2023,'Bleach: Thousand-Year Blood War - The Separation');
const witch=series('witch','ona',2020,'Burn the Witch');
const crossover={list:[bleach,arc,witch,series('zero','special',2023,'Burn the Witch #0.8'),
  series('rain','special',2004,'Bleach: Memories in the Rain'),series('gotei','special',2005,'Bleach: Gotei 13')],
  relations:[edge('bleach','arc'),edge('bleach','witch','alternative_setting'),edge('zero','witch'),
    edge('bleach','rain','side_story'),edge('rain','gotei','side_story')]};
assert.deepEqual(slugs(arc,crossover),['bleach','gotei','rain']);
assert.deepEqual(slugs(arc,{list:crossover.list}),['bleach','gotei','rain']);
assert.deepEqual(slugs(witch,crossover),['zero']);
assert.deepEqual(slugs(crossover.list.at(-1),crossover),['arc','bleach','rain']);

// Appending while native rows are still loading would skip the next recommendation.
const dom=[],events=[],section={0:{},append(){return this;},remove(){dom.pop();}};
let pending,controller,focus;
hua.$=()=>section;
hua.L={Controller:{
  add(key,c){controller=c;},toggle(){controller.toggle();},collectionSet(){},
  collectionFocus(tile){focus=tile;}
}};
const full={items:[{}],rows:['start','description'],active:0,
  use(mod){pending=mod;},unuse(){pending=null;},emit(e){events.push(e);},
  scroll:{append(node){dom.push(node);},update(node){assert.equal(node,section[0]);}}};
const rail={0:{offsetLeft:0,clientWidth:200},children:()=>({on(){}})};
const nearest={offsetLeft:120};
hua.appendReleaseRow(full,rail,nearest);
pending.onScroll();
assert.equal(full.items.length,1);
full.items.push({});
pending.onScroll();
assert.equal(pending,null);
assert.deepEqual(dom,[section[0]]);
assert.equal(full.active,0);
full.items.at(-1).toggle();
assert.equal(full.active,2);
assert.equal(focus,nearest);
controller.up();
controller.back();
assert.deepEqual(events,['up','back']);
full.items.at(-1).destroy();
assert.equal(dom.length,0);

const tags=new Map(),changes=[],disabled=new Set();
const sync={F:null,panel:null,playInfo:null,playing:null,L:{},setting:k=>!disabled.has(k),
  status:c=>tags.get(c.id),change(c,v){tags.set(c.id,v);changes.push(c.id);},
  cardKey:c=>c.id,localEpisode:(c,s,n)=>n>0?{s:s??1,n}:null,note(){}};
vm.runInNewContext(part('sync','function series(c)','function cardKey(')+
  part('sync','function homePage(','if(L.ContentRows')+part('sync','function startStatus(','function track('),sync);
for(const api of [skin,sync]){
  for(const source of ['tmdb','cub','kbua_channels'])assert.ok(api.homePage({component:'main',source}));
  for(const source of ['hikka_ua','dorama_ua','other'])assert.ok(!api.homePage({component:'main',source}));
  assert.ok(!api.homePage({component:'category',source:'tmdb'}));
}
for(const external of [true,false]){
  const card=external?hua.card(b):{id:5,method:'tv'};
  const e={card,season:1,episode:1};
  for(const marker of ['viewed','scheduled','continued','wath','thrown','look']){
    tags.set(card.id,marker);
    sync.startStatus(e,external);
    assert.equal(tags.get(card.id),marker);
  }
  tags.delete(card.id);
  for(const patch of [{season:0},{episode:null},{trailer:true},{iptv:true},{timeline:{syncUnknown:true}},{card:hua.card(movie)}]){
    sync.startStatus({...e,...patch},external);
  }
  for(const k of ['auto','series']){
    disabled.add(k);sync.startStatus(e,external);disabled.delete(k);
  }
  assert.ok(!tags.has(card.id));
  sync.startStatus(e,external);
  sync.startStatus(e,external);
  assert.equal(tags.get(card.id),'look');
}
assert.deepEqual(changes,['hua_b',5]);
console.log('OK home filters, slider wrapping, Hikka releases, internal and external episode starts');

// Simulate a native player that never reports a duration, position or pause.
// Lampa inserts a new ID at the front and moves an existing one on replay.
{
 const history=Array.from({length:240},(_,i)=>i+1),writes=[];
 const card=id=>({id,source:'tmdb',title:'Movie '+id});
 const ctx={...sync,playing:null,playInfo:null,setting:k=>!['resume','auto'].includes(k),
  S:{get:(k,d)=>k==='history_limit'?'1000':d},L:{Activity:{active:()=>({movie:card(242)})}},
  F:{full:()=>({history}),add(tag,c,limit){
   assert.equal(tag,'history');
   const index=history.indexOf(c.id);
   if(index>=0)history.splice(index,1);
   history.unshift(c.id);
   if(limit&&history.length>limit)history.length=limit;
   writes.push(c.id);
  }}};
 vm.runInNewContext(part('sync','function series(c)','function cardKey(')+
   part('sync','function startStatus(','function audioMenu('),ctx);
 ctx.startStatus({card:card(241)},true);
 assert.deepEqual([history[0],history.length,Math.ceil(history.length/20)],[241,241,13]);
 ctx.startStatus({movie:card(241)},true);
 assert.deepEqual(writes,[241]);
 ctx.startStatus({},true);
 ctx.startStatus({card:card('12')},true);
 assert.deepEqual(history.slice(0,3),[12,242,241]);
 assert.equal(history.length,242);
 for(const e of [{trailer:true},{iptv:true},{youtube:true},{no_history:true},{timeline:{stop_recording:true}}]){
  ctx.startStatus({...e,card:card(243)},true);
 }
 assert.equal(history[0],12);
 ctx.startStatus({card:{id:'hua_show',name:'Show',source:'hikka_ua'},timeline:{syncUnknown:true,stop_recording:true}},true);
 assert.equal(history[0],'hua_show');
 ctx.startStatus({card:card(244)},false);
 ctx.track({current:0,duration:60});assert.equal(history[0],'hua_show');
 ctx.track({current:1,duration:60});assert.equal(history[0],244);
 ctx.setting=()=>false;
 ctx.startStatus({card:card(245)},true);assert.equal(history[0],244);
 ctx.setting=k=>k==='history';
 history.splice(0,history.length,...Array.from({length:1000},(_,i)=>i+1));
 ctx.startStatus({card:card(1001)},true);
 assert.equal(history.length,1000);assert.equal(history[0],1001);assert.equal(history.at(-1),999);
}
console.log('OK Sync external handoff, replays, active card, opt-out, 13th page and 1000-card limit');

// TV artwork is loaded one frame at a time, without hiding the native layer on failure.
{
  const flags=new Set();
  const native={src:'https://img.test/t/p/w1280/wide.jpg',classList:{add:key=>flags.add(key)}};
  const box={parentNode:{},closest:()=>null};
  const art={config:{detailArt:'auto',light:true},w:{innerWidth:1920},L:{TMDB:{image:x=>'https://img.test/'+x}},
    el:()=>({parentNode:box,classList:{toggle:(k,on)=>{if(on)flags.add(k);}}}),remove:n=>{n.parentNode=null;}};
  vm.runInNewContext(part('skin','function safeImage(','function image(box'),art);
  const frame=art.frame(box,{kinobaza_id:1,backdrop_path:'/wide.jpg',background_image:native.src,
    kb_frames:['/alt.jpg'],poster_path:'/poster.jpg'},'detail',native);
  assert.equal(frame.src,native.src);
  frame.onerror();assert.match(frame.src,/w780\/alt.jpg$/);
  frame.onerror();assert.match(frame.src,/w500\/poster.jpg$/);
  assert.equal(flags.size,0);
  frame.naturalWidth=500;frame.naturalHeight=750;frame.onload();
  assert.ok(flags.has('sk-portrait')&&flags.has('sk-behind-frame'));
  flags.clear();
  const broken=art.frame(box,{backdrop_path:'invalid path',background_image:'https://img.test/only.jpg'},'detail',native);
  assert.equal(broken.src,'https://img.test/only.jpg');
  broken.onerror();assert.equal(flags.size,0);
}
console.log('OK Skin TV artwork, native request reuse, portrait sizing and failure handling');

{
  let tile=null,changed,resized,observed;
  const style={setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}};
  hua.window={getComputedStyle:()=>({fontSize:'20px'})};
  hua.window.MutationObserver=hua.MutationObserver=class {
    constructor(fn){changed=fn;} observe(){} disconnect(){changed=null;}
  };
  hua.window.ResizeObserver=hua.ResizeObserver=class {
    constructor(fn){resized=fn;} observe(n){observed=n;} disconnect(){observed=null;}
  };
  const stop=hua.followTileSize({querySelector:()=>tile},{style});
  tile={getBoundingClientRect:()=>({width:236,height:208})};
  changed();assert.equal(observed,tile);assert.equal(style['--hua-w'],'236px');
  tile.getBoundingClientRect=()=>({width:340,height:308});
  resized();assert.equal(style['--hua-h'],'308px');
  tile=null;changed();assert.equal(style['--hua-w'],undefined);
  stop();assert.equal(changed,null);assert.equal(observed,null);
}
console.log('OK Hikka release tiles follow late, resized and removed episode grids');

// A slow banner lookup must not paint over the next title. Failed TMDB images
// keep the original poster until a replacement actually loads.
{
  const timers=[],requests=[],images=[];
  const art={config:{enabled:true,light:true},w:{innerWidth:1280},restricted:()=>false,alive:()=>true,
    L:{Storage:{get:(k,f)=>f},Api:{sources:{kbua_channels:{getBackdrop(c,done){requests.push(done);}}}},TMDB:{image:p=>'https://img.test/'+p}},
    setTimeout:(fn,ms)=>{if(ms===300)timers.push(fn);},clearTimeout(){},el:(tag,cls,txt,parent)=>{const i={naturalWidth:1280,naturalHeight:720};images.push(i);if(parent)parent.appendChild(i);return i;},
    remove:i=>i.removed=true};
  vm.runInNewContext(part('skin','function tv(c)','function image(box'),art);
  const box={appendChild(i){this.shown=i;}},c={kinobaza_id:301,poster_path:'/original.jpg'};
  art.catalogFrame(box,c,'hero');timers.shift()();
  const second=art.catalogFrame(box,{...c,kinobaza_id:302},'hero');timers.shift()();
  requests.shift()('/stale.jpg');assert.equal(images.length,2);
  requests.shift()('/current.jpg');assert.equal(box.shown,second);
  images.at(-1).onerror();assert.equal(box.shown,second);assert.ok(!second.removed);
  art.catalogFrame(box,c,'hero');timers.shift()();requests.shift()('/next.jpg');
  images.at(-1).onload();assert.match(box.shown.src,/next.jpg$/);
  art.catalogFrame(box,c,'hero');timers.shift()();
  requests.shift()('/broken.jpg',['/vertical.jpg','/wide.jpg']);
  const poster=box.shown;
  images.at(-1).onerror();
  const vertical=images.at(-1);
  vertical.naturalWidth=500;vertical.naturalHeight=750;vertical.onload();
  assert.equal(box.shown,poster);
  images.at(-1).onload();assert.match(box.shown.src,/wide.jpg$/);
  art.catalogFrame(box,c,'hero');timers.shift()();requests.shift()('/late.jpg',['/later.jpg']);
  const late=images.at(-1),current=art.catalogFrame(box,c,'hero'),count=images.length;
  late.onerror();late.onload();
  assert.equal(images.length,count);assert.equal(box.shown,current);
}
console.log('OK late artwork, failed image and banner rotation');

{
  const card=hua.card({slug:'film',media_type:'movie',title_en:'Film',title_ja:'Firumu',external:[
    {url:'https://fake.themoviedb.org/movie/31'},{url:'https://www.themoviedb.org/tv/38'},
    {url:'https://www.themoviedb.org/movie/58-film'}]});
  assert.equal(card.hua_art_id,58);
  assert.equal(card.hua_romaji,'Firumu');
  assert.equal(card.id,'hua_film');assert.equal(card.tmdb_id,undefined);
}
console.log('OK verified Hikka external artwork IDs do not change playback identity');

// Exercise the actual Skin queue in TV economy mode, without loading the
// Hikka/KB plugins. Their native picture can remain a poster throughout.
function skinArtTest(){
 const requests=[],images=[],timers=new Map();
 let n=0;
 const art={config:{enabled:true,detailArt:'auto',light:true},w:{innerWidth:1920},key:'skin_',
  text:t=>String(t||''),alive:node=>!node.detached,restricted:()=>false,
  L:{Storage:{get:(k,f)=>f,set(){}},TMDB:{image:path=>'https://proxy.test/'+path},
    Api:{sources:{tmdb:{get(path,params,ok,fail){requests.push({path,params,ok,fail});}}}}},
  el:(tag,cls,t,parent)=>{const img={};images.push(img);if(parent)parent.appendChild(img);return img;},
  remove:img=>img.removed=true,
  setTimeout(cb,delay){timers.set(++n,{cb,delay});return n;},clearTimeout(id){timers.delete(id);}
 };
 vm.runInNewContext(part('skin','function tv(c)','function image(box')+
   part('skin','var cache={},','function title(box'),art);
 function open(c){
  const box={appendChild(i){this.image=i;}};
  const native={naturalWidth:500,naturalHeight:750,src:'https://posters.test/cover.jpg',classList:{add(){}}};
  art.catalogFrame(box,Object.freeze({...c,poster:native.src,background_image:native.src,poster_path:'/cover.jpg'}),'detail',native);
  return box;
 }
 function finish(img=images.at(-1),w=780,h=439){img.naturalWidth=w;img.naturalHeight=h;img.onload();}
 return {art,requests,images,timers,open,finish};
}
{
 const {open,requests,images,finish}=skinArtTest();
 for(const [id,releases] of [[37854,[21]],[107371,[41923,49574,56215,62248]],[57041,[9969,28977]]]){
  const cards=releases.map(mal_id=>({source:'hikka_ua',id:'hua_'+mal_id,mal_id,method:'tv'}));
  const boxes=cards.map(open);
  assert.equal(requests.length,1);
  const req=requests.shift();
  assert.equal(req.path,'tv/'+id);assert.equal(req.params.filter.append_to_response,'images');
  req.ok({id,backdrop_path:'/tv-'+id+'.jpg'});
  boxes.forEach((box,i)=>{
    const img=images[i];assert.ok(!box.image);
    finish(img);assert.equal(box.image.src,'https://proxy.test/t/p/w780/tv-'+id+'.jpg');
  });
  images.length=0;
  const cached=open(cards.at(-1));assert.equal(requests.length,0);
  finish();assert.match(cached.image.src,/tv-\d+\.jpg$/);images.length=0;
 }
 for(const [kinobaza_id,id] of [[340832,1170608],[293919,1003596],[340774,1260649],[485511,1567605]]){
  const box=open({source:'tmdb',method:'movie',id,kinobaza_id,backdrop_path:'/cover.jpg'});
  const req=requests.shift();
  assert.equal(req.path,'movie/'+id);
  req.ok({id,poster_path:'/cover.jpg',backdrop_path:'/cover.jpg',images:{backdrops:[
   {file_path:'/portrait.jpg',width:512,height:768},{file_path:'/caption.jpg',iso_639_1:'en',width:1920,height:1080},
   {file_path:'/wide.jpg',width:1280,height:720}
  ]}});
  assert.equal(images.length,1);assert.match(images[0].src,/wide.jpg$/);
  images.shift().onerror();
  assert.equal(images[0].src,'https://image.tmdb.org/t/p/w780/wide.jpg');
  finish();assert.equal(box.image,images.shift());
 }
}
console.log('OK Skin alone: 7 Hikka releases, 4 KB movies, merged lookups, cache and TMDB CDN fallback');

{
 const {open,requests,images,finish,timers}=skinArtTest();
 const c={source:'hikka_ua',mal_id:21,method:'tv'};
 const box=open(c);
 requests.shift().ok({id:37854});
 const gallery=requests.shift();
 assert.equal(gallery.path,'tv/37854/images');
 gallery.ok({id:37854,backdrops:[{file_path:'/disguised.jpg'},{file_path:'/valid.jpg'}]});
 finish(images.at(-1),500,750);assert.ok(!box.image);
 const late=images.at(-1);
 const timer=[...timers.values()].find(t=>t.delay===4500);
 timer.cb();assert.equal(late.onload,null);
 finish();assert.match(box.image.src,/valid.jpg$/);
 const other=open({...c,mal_id:9969});
 requests.shift().ok({id:37854,backdrop_path:'/unrelated.jpg'});
 assert.ok(!other.image);
 const stale=open({...c,mal_id:49574});stale.detached=true;
 requests.shift().ok({id:107371,backdrop_path:'/gone.jpg'});
 assert.ok(!stale.image);
 assert.ok(!images.some(i=>/cover|unrelated|gone/.test(i.src)));
}
console.log('OK Skin rejects vertical images, stale titles, wrong IDs and stalled downloads');

{
 const {open,requests,images,finish}=skinArtTest();
 const sparse={source:'kbua_channels',id:'kb_77',title:'Example',year:2026,method:'movie'};
 const hit={title:'Example',id:910,release_date:'2026-01-01'};
 open(sparse);
 assert.equal(requests[0].path,'search/movie');
 requests.shift().ok({results:[hit,{...hit,id:911}]});
 assert.equal(requests.length,0);assert.equal(images.length,0);
 const box=open(sparse);
 requests.shift().ok({results:[hit,{...hit,id:911,release_date:'2019-10-14'}]});
 assert.equal(requests[0].path,'movie/910');
 requests.shift().ok({id:910,backdrop_path:'/film.jpg'});
 finish();assert.match(box.image.src,/film.jpg$/);
 const denied=open({...sparse,adult:true});
 assert.ok(!denied.image);assert.equal(requests.length,0);
}
console.log('OK Skin sparse movie lookup requires the exact year and rejects ambiguous or restricted results');

{
 const c={id:'kb_471449',kinobaza_id:471449,source:'kbua_channels',method:'movie',
  title:'Хто вбив Беккі?',original_title:'Danger in the Dorm',year:2024,release_date:'2025-05-27'};
 const hit={id:1300104,original_title:c.original_title,poster_path:'/cover.jpg',release_date:'2027-01-07'};
 for(const [results,id] of [
  [[hit,{...hit,id:8,release_date:'2025-06-05',poster_path:'/other.jpg'}],1300104],
  [[{...hit,poster_path:'/other.jpg'}],0],
  [[{...hit,original_title:'Another film'}],0],
  [[hit,{...hit,id:9}],0],
  [[{...hit,adult:true}],0]
 ]){
  const {open,requests,finish,images}=skinArtTest();
  const box=open(c);
  const search=requests.shift();
  assert.equal(search.params.langs,'uk-UA');
  assert.equal(decodeURIComponent(search.params.query),c.original_title);
  search.ok({results});
  if(id){
   const req=requests.shift();
   assert.equal(req.path,'movie/'+id);
   req.ok({id,backdrop_path:'/wide.jpg'});
   finish();assert.match(box.image.src,/wide.jpg$/);
  }else assert.equal(requests.length+images.length,0);
 }
 const {open,requests,finish,images}=skinArtTest();
 const first=open({...c,imdb_id:31510901});
 const find=requests.shift();
 assert.equal(find.path,'find/tt31510901');
 assert.equal(find.params.filter.external_source,'imdb_id');
 find.ok({movie_results:[{...hit,backdrop_path:'/match.jpg'}],tv_results:[{id:9,backdrop_path:'/wrong.jpg'}]});
 finish(images.shift());assert.match(first.image.src,/match.jpg$/);
 open({...c,imdb_id:'tt31510901'});
 requests.shift().ok({movie_results:[hit,{...hit,id:6}]});
 assert.equal(requests.length,0);
 assert.equal(images.length,1);
 assert.equal(images[0].src,'https://images.metahub.space/background/medium/tt31510901/img');
 assert.equal(c.id,'kb_471449');
}
console.log('OK Skin verifies regional release mismatches using IMDb or matching poster and original title');

// Device-only credentials, three interchangeable providers, one active download.
function skinWithFanart(order='tmdb,fanart,metahub'){
 const ctx=skinArtTest(),{art}=ctx;
 const sent=[];
 art.config.frameOrder=order;
 art.fanKey='a'.repeat(32);
 art.w.AndroidJS={httpReq(){}};
 art.L.Android={httpReq(params,cb){
  assert.equal(params.headers['api-key'],art.fanKey);
  assert.match(params.url,/^https:\/\/webservice\.fanart\.tv\/v3\/(tv|movies)\/\d+$/);
  sent.push({url:params.url,ok:cb.complite,fail:cb.error});
 }};
 art.write=(k,v)=>assert.ok(k==='frameOrder'&&!v.includes(art.fanKey));
 return {...ctx,sent};
}
const artMovie={source:'tmdb',id:1170608,method:'movie',kinobaza_id:340832,imdb_id:'tt31378509'};
const piece={source:'hikka_ua',mal_id:21,method:'tv'};
const asset='https://assets.fanart.tv/fanart/movie-123.jpg';
{
 const {art}=skinWithFanart();
 art.setBackdropSlot(0,'fanart');
 assert.equal(art.config.frameOrder,'fanart,tmdb,metahub');
 art.setBackdropSlot(2,'tmdb');
 assert.equal(art.config.frameOrder,'fanart,metahub,tmdb');
 art.setBackdropSlot(1,'off');art.setBackdropSlot(2,'off');
 assert.equal(art.config.frameOrder,'fanart,off,off');
 art.setBackdropSlot(0,'off');
 assert.equal(art.config.frameOrder,'fanart,off,off');
 for(const bad of ['off,fanart,tmdb','tmdb,tmdb,off','tmdb','bad,off,off']){
  art.config.frameOrder=bad;
  assert.equal(art.backdropOrder().join(','),'tmdb,fanart,metahub');
 }
}
{
 const {open,requests,images,finish,sent}=skinWithFanart();
 const primary=open(artMovie);
 assert.equal(sent.length,0);
 requests.shift().ok({id:artMovie.id,backdrop_path:'/original.jpg'});
 assert.equal(sent.length,0);
 finish();assert.match(primary.image.src,/original.jpg$/);assert.equal(sent.length,0);
 const box=open({...artMovie,id:1003596,imdb_id:'tt21357150'});
 requests.shift().fail();
 assert.equal(sent.length,1);assert.match(sent[0].url,/movies\/1003596$/);
 const n=images.length;
 sent.shift().ok({tmdb_id:'1003596',moviebackground:[],movieposter:[{url:asset}]});
 assert.equal(images.length,n+1);
 finish();assert.equal(box.image.src,'https://images.metahub.space/background/medium/tt21357150/img');
}
{
 const {open,images,finish,requests,sent}=skinWithFanart('fanart,metahub,tmdb');
 const box=open(piece),second=open(piece);
 assert.equal(requests.length,0);assert.equal(sent.length,1);
 assert.match(sent[0].url,/tv\/81797$/);
 second.detached=true;
 sent.shift().ok({thetvdb_id:'81797',showbackground:[
  {url:'https://assets.fanart.tv.invalid/fanart/fake.jpg'},{url:asset+'?x=2'},{url:asset.replace('https:','http:')}
 ]});
 assert.equal(images.length,1);assert.equal(images[0].src,asset);
 finish(images[0],430,730);
 assert.equal(images[1].src,'https://images.metahub.space/background/medium/tt0388629/img');
 images[1].onerror();
 const req=requests.shift();assert.equal(req.path,'tv/37854');
 req.ok({id:37854,backdrop_path:'/verified.jpg'});
 finish();assert.match(box.image.src,/verified.jpg$/);assert.ok(!second.image);
 const hit=open(piece);finish();assert.equal(hit.image.src,asset);assert.equal(sent.length,0);
}
console.log('OK Skin swaps priorities, stops on success, uses TVDB for anime and rejects posters and foreign hosts');

{
 const {open,art,sent,images,requests,finish,timers}=skinWithFanart('fanart,off,metahub');
 const c={source:'tmdb',id:4321,method:'tv'};
 const box=open(c);
 const lookup=requests.shift();assert.equal(lookup.path,'tv/4321/external_ids');
 lookup.ok({id:4321,imdb_id:'tt9123456',tvdb_id:76543});
 const first=sent.shift();assert.match(first.url,/tv\/76543$/);
 const timer=[...timers.values()].find(t=>t.delay===5200);timer.cb();
 first.ok({thetvdb_id:76543,showbackground:[{url:asset}]});
 assert.equal(requests.length,0);assert.equal(images.length,1);finish();
 assert.match(box.image.src,/tt9123456/);
 const denied=open(artMovie);sent.shift().ok({tmdb_id:1,moviebackground:[{url:asset}]});
 finish();assert.match(denied.image.src,/tt31378509/);
 art.fanKey='';
 art.config.frameOrder='fanart,off,off';
 const empty=open(artMovie);assert.ok(!empty.image);assert.equal(sent.length,0);
 assert.equal(images.length,2);assert.equal(requests.length,0);
 art.config.frameOrder='metahub,tmdb,off';
 const meta=open({...artMovie,imdb_id:123});finish();
 assert.match(meta.image.src,/tt0000123/);assert.equal(requests.length,0);
 const wrong=open({...c,id:5});
 requests.shift().ok({id:4321,imdb_id:'tt9123456'});
 assert.equal(requests.shift().path,'tv/5');assert.ok(!wrong.image);
}
console.log('OK Skin honors disabled reserves and missing keys, validates IDs, ignores late replies and shares external IDs');
{
 const {open,art,images,requests,finish,sent,timers}=skinWithFanart('metahub,fanart,off');
 const c={source:'tmdb',id:9876,method:'tv'};
 const one=open(c),two=open(c);
 assert.equal(requests.length,1);
 requests.shift().ok({id:9876,imdb_id:'tt9087654',tvdb_id:8654});
 assert.equal(images.length,2);assert.equal(sent.length,0);
 finish(images[0]);images[1].onerror();
 assert.match(sent[0].url,/tv\/8654$/);
 sent.shift().ok({thetvdb_id:'8654',showbackground:[{url:asset}]});finish();
 assert.match(one.image.src,/tt9087654/);assert.equal(two.image.src,asset);
 const banner={appendChild(i){this.image=i;}};
 art.catalogFrame(banner,artMovie,'hero');
 const start=[...timers.values()].find(t=>t.delay===300);
 start.cb();finish();
 assert.match(banner.image.src,/tt31378509/);assert.equal(sent.length,0);assert.equal(requests.length,0);
}
console.log('OK Skin shares external ID lookups and uses the same priority for the home slider');

// Selecting a child closes its Select and opens the parent again. The
// active controller at that instant is still "select" on TV builds.
{
 let active='settings_component',dialog,restores=0;
 const ctx={text:String,config:{},fanKey:'',fanTemporary:false,write(){},control:()=>active,
  L:{Select:{show(opts){dialog=opts;active='select';}},
     Controller:{toggle(name){active=name;restores++;}}}};
 vm.runInNewContext(part('skin','var backdropNames=','// Keep the personal')+
  part('skin','function menu(','function read(')+part('skin','function backdropSettings(','function fanSettings('),ctx);
 for(const slot of [0,1,2]){
  ctx.backdropSettings();
  dialog.onSelect(dialog.items[slot]);
  dialog.onBack();
  assert.equal(dialog.items[slot].selected,true);
  dialog.onSelect(dialog.items[slot]);
  dialog.onSelect(dialog.items[1]);
  assert.equal(dialog.items[slot].selected,true);
  assert.equal(active,'select');
  dialog.onBack();
  assert.equal(active,'settings_component');
 }
 assert.equal(restores,3);
}
console.log('OK Skin Back restores the original settings controller for all three slots');

{
 const {art,images,requests,finish}=skinArtTest();
 for(const [tm,ids] of [[67075,[32182,37510,50172]],[85991,[38680,40417,42938]]]){
  for(const mal_id of ids)assert.equal(art.frameRef({source:'hikka_ua',method:'tv',mal_id}).id,tm);
 }
 assert.equal(art.frameRef({source:'hikka_ua',method:'tv',mal_id:120}),null);
 assert.equal(art.frameRef({source:'hikka_ua',method:'movie',mal_id:49310}),null);
 const host={insertBefore(layer){this.layer=layer;}};
 const img={parentNode:host,naturalWidth:500,naturalHeight:750,classList:{add(k){this.hidden=k;}}};
 const active={classList:new Set()};
 Object.assign(art,{current:()=>active,rootOf:a=>a,one:(root,selector)=>selector==='img.full-start__background'?img:host,
  el:(tag,cls)=>{if(tag==='img'){const next={};images.push(next);return next;}
   return {classList:{contains:k=>cls.split(' ').includes(k),add(k){this.added=k;}},appendChild(i){this.image=i;}};}});
 vm.runInNewContext(part('skin','function detailBackground(','function fullScreen('),art);
 const changes=[];
 art.L.Background={change:url=>changes.push(url),immediately:url=>changes.push(url)};
 art.config.backdrop=false;
 const c=Object.freeze({source:'tmdb',id:1170608,kinobaza_id:340832,method:'movie',poster_path:'/poster.jpg',backdrop_path:'/dune.jpg'});
 art.detailBackground({root:active,c},{});
 assert.equal(requests.length,0);
 assert.ok(host.layer.classList.contains('sk-page-art'));
 images.shift().onerror();
 finish();
 assert.equal(host.layer.image.src,'https://image.tmdb.org/t/p/w780/dune.jpg');
 assert.deepEqual(changes,[],'A page backdrop must not also paint Lampa’s global canvas');
 assert.equal(img.classList.hidden,'sk-behind-frame');
 assert.equal(host.layer.classList.added,'loaded');
 assert.equal(active.classList.size,0);
 art.detailBackground({root:{},c:{source:'hikka_ua',method:'tv',mal_id:37510}},{});
 assert.equal(requests[0].path,'tv/67075');
 requests.shift().ok({id:67075,backdrop_path:'/mob.jpg'});
 finish();
 assert.equal(changes.length,0,'A background response cannot change another page');
 art.config.backdrop=true;
 art.detailBackground({root:active,c},{});
 assert.equal(active.classList.size,0,'Keep the native background until the new frame is ready');
 finish();
 assert.ok(host.layer.classList.contains('sk-detail-art'));
 assert.ok(active.classList.has('sk-frame-base'));
 assert.match(host.layer.image.src,/dune\.jpg$/);
 assert.deepEqual(changes,[],'Framed artwork must also stay local to the card');
}
console.log('OK Skin Hikka season IDs and KB backdrops in both modes without a second canvas');

{
 const {requests,open,finish,images}=skinArtTest();
 for(const [title,number,expected] of [['Example II',2,true],['Example 3rd Season',3,false],['Example: The Final Season',3,true]]){
  const box=open({source:'hikka_ua',method:'tv',original_name:title,year:2024});
  const search=requests.shift();
  assert.equal(search.params.query,'Example');
  search.ok({results:[{name:'Example',id:8866,first_air_date:'2020-01-01',genre_ids:[16]}]});
  const info=requests.shift();
  assert.equal(info.path,'tv/8866');
  info.ok({id:8866,status:'Ended',number_of_seasons:3,backdrop_path:'/example.jpg',
    seasons:[{season_number:number,air_date:expected?'2024-02-01':'2022-04-01'}]});
  if(expected){finish(images.shift());assert.match(box.image.src,/example.jpg$/);}
  else assert.equal(images.length,0);
 }
}
console.log('OK Hikka parent search verifies season and release year before using artwork');
