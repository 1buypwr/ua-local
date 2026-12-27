import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const anime={slug:'show-p2',mal_id:60285,title_ua:'Тест 2',media_type:'tv',episodes_total:11,episodes_released:10,status:'ongoing'};
let active=0,peak=0,calls=0;
const L={Api:{sources:{}},Params:{values:{source:{tmdb:'TMDB'}},select(){}},Listener:{follow(){}},
  Storage:{get:(k,v)=>v},SettingsApi:{addComponent(){},addParam(){}},Reguest:function(){
    this.timeout=()=>{};this.native=(url,ok)=>{
      assert(url.startsWith('https://api.hikka.io/'));
      peak=Math.max(++active,peak);calls++;
      setTimeout(()=>{active--;ok(url.endsWith('/show-p2')?anime:{list:[anime]});},5);
    };
  }};
const ctx={setTimeout,clearTimeout,window:{Lampa:L,AndroidJS:{},appready:true}};
const code=readFileSync('../hikka-ua.js','utf8');
vm.runInNewContext(code,ctx);
const provider=L.Api.sources.hikka_ua;
function search(query){return new Promise(ok=>provider.search({query},ok));}
const [rows]=await Promise.all([search('test'),search('test'),search('alt')]);
assert.equal(peak,1);assert.equal(calls,2);
const card=rows[0].results[0];
assert.equal(card.id,'hua_show-p2');assert.equal(card.mal_id,60285);
const data=await new Promise(ok=>provider.full({card},ok));
function assertRenderable(movie){
  // The full screen calls parseCountries(...).join() and reads both tag list lengths.
  for(const key of ['genres','production_countries','production_companies']){
    assert.ok(Array.isArray(movie[key]),key+' must be an array');
  }
}
assertRenderable(data.movie);
assert.equal(data.movie.seasons[0].episode_count,10);
assert.equal(data.movie.number_of_episodes,11);
assert.equal(L.Params.values.source.tmdb,'TMDB');
console.log('OK Hikka UA source, search, caching, episodes');

// Use a manual clock so a missing Android callback can be tested without sleeping.
const timers=new Map(),jobs=[],events={};
let aborted=0;
const app={...L,Api:{sources:{}},Listener:{follow:(name,fn)=>events[name]=fn},
  Reguest:function(){
    this.timeout=()=>{};
    this.clear=()=>aborted++;
    this.native=(url,ok,fail)=>jobs.push({url,ok,fail});
  }};
const window={Lampa:app,AndroidJS:{},appready:true};
vm.runInNewContext(code,{window,setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);}});
const src=app.Api.sources.hikka_ua;
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const open=slug=>new Promise((ok,fail)=>src.full({card:{...card,slug,id:'hua_'+slug}},ok,fail));
const background=window.HikkaUA.release({...card,slug:'background'}).catch(()=>null);
await tick();
const foreground=open('first');
assert.equal(jobs.length,2);
jobs[1].ok({...anime,slug:'first',schedule:[null],genres:[null],start_date:1e100});
assert.equal((await foreground).movie.slug,'first');
await open('first');
assert.equal(jobs.length,2,'reopen uses cached details');
const slow=open('slow');
assert.deepEqual([...timers.values()],[8000,8000]);
for(const fn of timers.keys())fn();
const offline=(await slow).movie;
assertRenderable(offline);
assert.equal(offline.title,card.title);
await background;
assert.equal(aborted,2);
jobs[2].ok({...anime,slug:'slow',title_ua:'Late'});
const retry=open('slow');
assert.equal(jobs.length,4,'late data must not overwrite cache');
jobs[3].ok({...anime,slug:'slow',title_ua:'Recovered'});
assert.equal((await retry).movie.title,'Recovered');
const owner={card:{...card,slug:'gone'}};
let delivered=0;
src.full(owner,()=>delivered++,()=>delivered++);
events.activity({type:'destroy',object:owner});
jobs[4].ok({...anime,slug:'gone'});
await tick();
assert.equal(delivered,0);
assert.equal(aborted,3);
const missing=new Promise((ok,fail)=>src.full({id:'hua_missing'},ok,fail));
jobs[5].fail();
await assert.rejects(missing);
const bad=open('bad');
jobs[6].ok({slug:'wrong'});
assert.equal((await bad).movie.slug,'bad');
assert.equal(timers.size,0);
console.log('OK foreground priority, timeout, fallback, retry, cancellation and malformed data');

// A later release can be opened by ID alone. A failed detail request must not discard its preview.
const sequel={slug:'ore-dake-level-up-na-ken-season-2-arise-from-the-shadow-0f969d',
  title_ua:'Тільки я візьму новий рівень: Вихід із тіні',title_en:'Solo Leveling Season 2: Arise from the Shadow',
  media_type:'tv',mal_id:58567,synopsis_ua:'Опис другого сезону',episodes_total:13,episodes_released:13};
const later={...sequel,slug:'example-3rd-season-aaaaaa',mal_id:123,title_en:'Example 3rd Season',synopsis_ua:'Третій сезон'};
const fake={...L,Api:{sources:{}},Reguest:function(){
  this.timeout=()=>{};
  this.native=(url,ok,fail)=>{
    if(url.includes('/anime?'))return ok({list:[sequel,later]});
    if(url.includes('/episodes?'))return ok({list:Array.from({length:13},(_,i)=>({index:i+1}))});
    if(url.endsWith(later.slug))return ok({slug:later.slug,synopsis_ua:' '});
    fail();
  };
}};
vm.runInNewContext(code,{window:{Lampa:fake,AndroidJS:{},appready:true},setTimeout,clearTimeout});
const provider2=fake.Api.sources.hikka_ua;
const searchResult=await new Promise(ok=>provider2.search({query:'Solo Leveling'},ok));
const [second,third]=searchResult[0].results;
const byId=id=>new Promise((ok,fail)=>provider2.full({id},ok,fail));
const recovered=(await byId(second.id)).movie;
assertRenderable(recovered);
assert.equal(recovered.overview,sequel.synopsis_ua);
assert.equal(recovered.seasons[0].name,'Сезон 2');
assert.equal(recovered.number_of_episodes,13);
const partial=(await byId(third.id)).movie;
assert.equal(partial.overview,later.synopsis_ua);
assert.equal(partial.seasons[0].name,'Сезон 3');
const getSeason=(movie,n)=>new Promise(ok=>provider2.seasons(movie,[n],ok));
assert.equal((await getSeason(recovered,2))[2].episodes[12].episode_number,13);
assert.equal((await getSeason(recovered,1))[1].episodes.length,13);
assert.equal(Object.keys(await getSeason(recovered,3)).length,0);
assert.equal((await getSeason(partial,3))[3].season_number,3);
let empty=false;
await new Promise(resolve=>provider2.full({id:second.id,activity:{
  render:()=>({find:()=>({length:1})}),loader:resolve
}},()=>{throw Error('late listener');},()=>{empty=true;resolve();}));
assert.equal(empty,false);
console.log('OK Hikka later seasons, ID-only opening, partial details and late listener errors');

// Synthetic catalogue entries: a stale route must not replace the selected poster.
const routeEvents={},requests=[];
const guan={slug:'guan-test',title_en:'GuAn',media_type:'tv',mal_id:101,episodes_total:10};
const unrelated={slug:'other-test',title_en:"China's Wild Guangdong",media_type:'tv',mal_id:202};
const routing={...L,Api:{sources:{}},Listener:{follow:(k,f)=>routeEvents[k]=f},Reguest:function(){
  this.timeout=()=>{};
  this.native=(url,ok)=>{
    requests.push(url);
    if(url.includes('/anime?'))return ok({list:[guan,unrelated]});
    if(url.endsWith('/guan-test'))return ok({...unrelated,slug:guan.slug});
    ok(unrelated);
  };
}};
vm.runInNewContext(code,{window:{Lampa:routing,AndroidJS:{},appready:true},setTimeout,clearTimeout});
const catalog=routing.Api.sources.hikka_ua;
const result=await new Promise(ok=>catalog.list({url:'top'},ok));
const [picked,other]=result.results;
const route={component:'full',card:picked,id:other.id,source:'tmdb',method:'movie'};
routeEvents.activity({type:'init',component:'full',object:route});
const opened=await new Promise((ok,fail)=>catalog.full(route,ok,fail));
assert.equal(opened.movie.name,'GuAn');
assert.equal(opened.movie.id,picked.id);
assert.equal(opened.movie.mal_id,guan.mal_id);
assert.equal(route.source,'hikka_ua');
assert.equal(route.method,'tv');
assert.equal(route.id,picked.id);
assert.ok(requests.at(-1).endsWith('/guan-test'));
const direct=await new Promise((ok,fail)=>catalog.full({card:picked,id:other.id},ok,fail));
assert.equal(direct.movie.name,'GuAn');
const wrongSource={component:'full',id:202,source:'tmdb',card:{...picked,source:'tmdb',id:202}};
routeEvents.activity({type:'init',object:wrongSource});
assert.equal(wrongSource.source,'hikka_ua');
assert.equal(wrongSource.id,picked.id);
const regular={component:'full',id:202,source:'tmdb',card:{source:'tmdb',id:202,name:'Other'}};
routeEvents.activity({type:'init',object:regular});
assert.equal(regular.source,'tmdb');
assert.equal(regular.id,202);
console.log('OK Hikka poster identity, stale route, mismatched MAL and unrelated TMDB');
