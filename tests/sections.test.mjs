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
const sync={panel:null,playInfo:null,playing:null,L:{},setting:k=>!disabled.has(k),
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
    L:{Api:{sources:{kbua_channels:{getBackdrop(c,done){requests.push(done);}}}},TMDB:{image:p=>'https://img.test/'+p}},
    setTimeout:fn=>timers.push(fn),el:(tag,cls,txt,parent)=>{const i={};images.push(i);if(parent)parent.appendChild(i);return i;},
    remove:i=>i.removed=true};
  vm.runInNewContext(part('skin','function safeImage(','function image(box'),art);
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
