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
