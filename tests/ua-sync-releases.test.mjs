// Offline contract tests for both standalone TV scripts.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const ua=read('ua-local_v2.3.js'),sync=read('sync.js');
function block(src,a,b){
  const i=src.indexOf('  function '+a+'('),j=src.indexOf('  function '+b+'(',i+1);
  assert.ok(i>=0&&j>i,a);return src.slice(i,j);
}
assert.equal(ua,read('ua-local_v2.1.js'));
assert.equal(ua,read('ua-local_v2.2.js'));
assert.ok(ua.includes("window.uaLocalVersion = '2.3'"));
assert.ok(sync.includes("version:'1.7.2'"));
assert.equal(block(ua,'releasePlan','animeMap'),block(sync,'releasePlan','releaseCard'));
const prefs=new Map(),times=new Map();
const S={get:(k,v)=>prefs.get(k)??v,set:(k,v)=>prefs.set(k,v)};
let stamp=100;
function createSync(){
  const env={window:{Lampa:{Storage:S}},S,L:{Utils:{hash:x=>x}},profile:()=>1,read:()=>null,repaint(){},
    T:{link:(c,s,n)=>({card:c.id,season:s,episode:n}),view:h=>times.get(h),
      update:t=>times.set(t.hash,{...t,updated:++stamp})}};
  vm.runInNewContext(block(sync,'threshold','statsId'),env);
  return env;
}
const api=createSync();
const ctx={window:{Lampa:{Storage:S},SyncEpisodes:{registerLayout:p=>api.rememberPlan(p,false)}},
  resolution:()=>0,streamHeight:()=>0,identity:()=>3};
vm.runInNewContext(block(ua,'releaseNumber','extraClient')+
  'function group(movie,items,page={}){const query={serial:true};'+block(ua,'groupPage','pageFor')+
  'return groupPage({src:{name:"Test",id:"uaflix"},pages:[page]},0,{items},false).groups;}',ctx);
const card=(id,n)=>({source:'tmdb',id,name:'Series',number_of_seasons:1,number_of_episodes:n,
  seasons:[{season_number:0,episode_count:2},{season_number:1,episode_count:n}],
  last_episode_to_air:{season_number:1,episode_number:n}});
const hua=(mal_id,n)=>({...card('hua_'+mal_id,n),source:'hikka_ua',mal_id,
  seasons:[{season_number:1,episode_count:n}],episodes_released:n});
const items=(season,count,start=1)=>Array.from({length:count},(_,i)=>({episode:i+start,season,group:'Team'}));
const playlist=(...args)=>Array.from(ctx.group(...args),g=>[+g.season,g.items.length,+g.items[0].episode]);
const tl=(c,s,n)=>api.playerTimeline(c,s,n);
for(const [tm,kb,ids,sizes] of [[204832,319653,[52211,55813],[12,12]],[127532,301053,[52299,58567],[12,13]],
    [220542,326638,[54492,58514,61987],[24,24,12]],[73223,142116,[34572,61967],[170,13]]]){
  const n=sizes.reduce((a,b)=>a+b),flat=card(tm,n),raw={...flat,source:'kbua_channels',id:'kb_'+kb};
  const tv=api.releaseCard(flat), expected=sizes.map((size,i)=>[i+1,size,1]);
  assert.deepEqual(playlist(flat,items(1,n)),expected);
  assert.deepEqual(playlist(raw,sizes.flatMap((size,i)=>items(i+1,size)).concat(items(sizes.length+1,1))),expected);
  assert.deepEqual(Array.from(api.summary(raw).rows,r=>r.episodes.length),sizes);
  assert.equal(api.seasons(tv,true)[0].s,0);
  assert.equal(flat.seasons.length,2);
  let offset=0;
  for(let i=0;i<sizes.length;i++){
    const h=hua(ids[i],sizes[i]),s=i+1;
    assert.deepEqual(playlist(h,items(1,n)),[expected[i]]);
    assert.deepEqual(playlist(flat,items(1,sizes[i]),{malId:ids[i],releaseOnly:true,season:s}),[expected[i]]);
    for(const j of [1,sizes[i]]){
      const hash=tl(h,1,j).hash;
      assert.equal(hash,tl(flat,1,j+offset).hash);
      assert.equal(hash,tl(tv,s,j).hash);
      assert.equal(hash,tl(raw,s,j).hash);
    }
    offset+=sizes[i];
  }
  assert.equal(new Set(api.summary(tv).all.map(p=>p.hash)).size,n);
}
const mash={...card(204832,25),last_episode_to_air:{season_number:1,episode_number:24}};
const second=hua(55813,12),first=hua(52211,12);
assert.equal(api.summary(mash).all.length,24);
assert(tl(mash,3,1).syncUnknown);
assert(tl(mash,2,13).syncUnknown);
assert.throws(()=>playlist(mash,items(3,1)),/Інший сезон/);
assert.equal(api.releasePlan({...mash,method:'movie'}),null);
assert.equal(api.releasePlan({...mash,id:900,kinobaza_id:319653}),null);
assert.equal(api.releaseCard({...mash,number_of_seasons:3}).number_of_seasons,3);
const old=(id,s,n)=>api.syncHash(JSON.stringify(['tv',id,s,n]));
times.set(old('tmdb:204832',1,13),{time:511,percent:42,updated:5});
times.set(old('mal:55813',1,1),{time:480,percent:39,updated:3});
assert.equal(tl(second,1,1).time,511);
tl(second,1,1).handler(0,0,1230);
assert.equal(tl(mash,2,1).time,0);
assert.equal(times.get(old('tmdb:204832',1,13)).time,511);
for(let n=1;n<=12;n++)tl(mash,2,n).handler(100,1400,1400);
assert.equal(api.summary(mash).count,12);
assert.equal(api.summary(first).count,0);
assert.equal(api.summary(second).count,12);
for(let n=1;n<=12;n++)tl(first,1,n).handler(100,1400,1400);
assert.equal(api.summary(mash).count,24);
assert.equal(api.summary(mash).complete,true);
const matches=await ctx.animeMap(mash,true).match([{malId:55813},{malId:58934},{malId:99999}]);
assert.deepEqual(Array.from(matches,p=>p.season),[2]);

// A different show must have complete, consistent provider evidence before splitting.
const other={...card(909090,18),imdb_id:'tt990099',seasons:[{season_number:1,episode_count:18}]};
const rows=[1,2].map(n=>({url:'page'+n,season:1,mal:99000+n}));
const refs=rows.map(r=>({myanimelist:r.mal,media:'TV',imdb:other.imdb_id,themoviedb:other.id,'themoviedb-season':1}));
const records=Object.fromEntries(rows.map((r,i)=>[r.url,{status:'finished',format:'tv',startDate:(2019+i)+'-01-01',
  externalLinks:{imdbId:other.imdb_id,malId:r.mal,hikkaSlug:i?'show-2nd-season-abcdef':'show-abcdef'},
  details:{episodesInformation:{episodes:9,episodesAired:9}}}]));
const map=ctx.animeMap(other,true);
map.prepare(rows,records,refs.slice(1));
assert.equal(api.releasePlan(other),null);
records.page2.status='ongoing';
map.prepare(rows,records,refs);
assert.equal(api.releasePlan(other),null);
records.page2.status='finished';
map.prepare(rows,records,refs);
assert.equal(api.summary(other).rows.length,2);
assert.equal(tl(other,1,10).hash,tl(hua(99002,9),1,1).hash);
assert.equal(createSync().summary(other).rows.length,2);
console.log('OK UA Local + Sync: release matching, timelines, old progress, specials, new verified series');
