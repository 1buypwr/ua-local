import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync('../sync.js','utf8');
const data=new Map(),changed=[];
let enabled=true;
const shows=Array.from({length:9},(_,id)=>({id:id+1,name:'Test',state:'viewed'}));
const ctx={S:{get:(k,d)=>data.get(k)??d,set:(k,v)=>data.set(k,v)},F:{full:()=>({card:shows})},
  L:{Api:{sources:{tmdb:{get(path,opts,ok){
    const id=Number(path.split('/')[1]);
    ok({last_episode_to_air:{season_number:2,episode_number:1,air_date:id===2?'2099-01-01':'2025-02-01'}});
  }}}}},profile:()=>1,cardKey:c=>c.id,setting:()=>enabled,status:c=>c.state,series:()=>true,
  change:(c,state)=>{assert.equal(state,'look');changed.push(c.id);c.state=state;},
  point:c=>({done:c.id===3}),setTimeout:()=>{}};
data.set('sync_news_source','tmdb');
for(const c of shows)if(c.id!==5)data.set(c.id+'_date',Date.parse(c.id===4?'2025-03-01':'2025-01-01'));
shows[5].state='thrown';
ctx.tvInfo=id=>new Promise(ok=>ctx.L.Api.sources.tmdb.get('tv/'+id,{},ok));
vm.runInNewContext(src.slice(src.indexOf('  function releasePlan('),src.indexOf('  function releaseCard('))+
  src.slice(src.indexOf('  function mergedRelease'),src.indexOf('  if(L.ContentRows',src.indexOf('  function mergedRelease'))),ctx);
ctx.news(()=>{},true);
await new Promise(setImmediate);
assert.deepEqual(changed,[1,7,8,9]);
enabled=false;
ctx.checkRelease(shows[4],{season_number:2,episode_number:2,air_date:'2025-02-08'});
assert.equal(changed.length,4);
enabled=true;
ctx.checkRelease(shows[4],{season_number:2,episode_number:2,air_date:'2025-02-08'});
assert.equal(changed.at(-1),5);
console.log('OK startup series');

const mash={source:'tmdb',id:204832,name:'Mashle',state:'viewed'};
data.set('204832_date',8);
data.set('204832_baseline',{marked:8,s:1,n:13});
ctx.checkRelease(mash,{season_number:2,episode_number:1,air_date:'2025-02-08'});
assert.equal(mash.state,'viewed');
ctx.checkRelease(mash,{season_number:1,episode_number:14,air_date:'2025-02-15'});
assert.equal(mash.state,'look');
assert.equal(data.get('204832_baseline').n,2);
console.log('OK startup compares the same Mashle episode across continuous and seasonal numbering');
