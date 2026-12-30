// Run offline. No player URLs or other personal data from device logs.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source=readFileSync(new URL('../ua-local_v2.3.js',import.meta.url),'utf8');
const ctx={URL,Map};
ctx.window=ctx;
vm.runInNewContext(source.replace('  // GitHub Pages serves',
  '  window.api={UAKinoLib,catalogClient,mediaUrl,playerStream,streamHeight,resolution};return; // GitHub Pages serves'),ctx);
const {UAKinoLib,catalogClient,mediaUrl,playerStream}=ctx.api;
const src=UAKinoLib.SOURCES.find(s=>s.id==='kinostrain');
function player(fetchText){
  return UAKinoLib.createClient({source:src,fetchText}).online;
}
const frame='https://tortuga.tw/vod/1';
const parse=(file,subtitle='')=>player(async()=>'{file:"'+file+'", subtitle:"'+subtitle+'"}').stream(frame);
for(const invalid of ['opaque/123==','https://x/ABC','//X:443/ABC','https:///broken.mp4','javascript:evil.mp4','data:text/plain,foo']){
  await assert.rejects(parse(invalid),/порожнє посилання/);
}
const parsed=await parse('[4K]opaque,[1080p]broken or //cdn.invalid/path?a=1&b=2,[720p]../low.mp4',
  '[UA]./sub.vtt,[EN]bad,[other]https://x/n');
assert.equal(parsed.url,'https://cdn.invalid/path?a=1&b=2');
assert.deepEqual(Object.keys(parsed.quality),['1080p','720p']);
assert.equal(parsed.quality['720p'],'https://tortuga.tw/low.mp4');
assert.equal(parsed.subtitles.length,1);
assert.equal(parsed.subtitles[0].url,'https://tortuga.tw/vod/sub.vtt');
assert.equal((await parse('opaque or /dir/master.m3u8?q=2')).url,'https://tortuga.tw/dir/master.m3u8?q=2');
assert.equal(mediaUrl('video.mp4'),'');
assert.equal(playerStream({url:'https://x/opaque'}),null);
const saved={url:'https://x/old',quality:{'4k':'https://x/a','1080p':'https://cdn.invalid/ok'},
  subtitles:[{url:'https://x/b'}]};
const clean=playerStream(saved);
assert.equal(clean.url,'https://cdn.invalid/ok');
assert.deepEqual(Object.keys(clean.quality),['1080p']);
assert.equal(clean.subtitles.length,0);
assert.equal(saved.subtitles.length,1);

// Synthetic Nuxt references with two players plus a separate subtitle track.
function seasonData(){
  const refs=[],data={},ref=x=>refs.push(x)-1;
  for(let n=1;n<=8;n++){
    const track=(name,host,path)=>ref({name:ref(name),link:ref('https://'+host+'/'+path+'/'+n)});
    data[n]=ref({players:ref([track('Субтитри | Netflix','ashdi.vip','sub'),
      track('TakOzvuchimo','ashdi.vip','vod'),track('Так, озвучимо!','tortuga.tw','vod')])});
  }
  ref({number:ref(1),playerData:ref(data)});
  return JSON.stringify(refs);
}
const metadata=seasonData();
ctx.document={createElement:()=>({content:{querySelector:id=>id==='#__NUXT_DATA__'?{textContent:metadata}:null}})};
const season='https://kinostrain.com/example/season-1';
const fetchPage=async()=>'<template></template>';
const data=await catalogClient(src,fetchPage,player(fetchPage)).loadPage(season);
assert.equal(data.items.length,24);
const block=(a,b)=>{
  const start=source.indexOf('    function '+a+'('),end=source.indexOf('    function '+b+'(',start);
  assert.ok(start>0&&end>start);
  return source.slice(start,end);
};
async function card(stream,items=data.items){
  const hit={src,cache:[],pages:[{url:season}],online:{loadPage:async()=>({items}),stream}};
  const calls=[],visible=[],notices=[];
  const env={...ctx.api,opening:false,run:0,live:()=>true,movie:{},stillCache:{},releasePlan:()=>null,
    identity:()=>3,releaseNumber:()=>1,query:{serial:true,mapping:{skips:async()=>[]}},strip:{find:()=>[{}]},
    Lampa:{Player:{play:v=>calls.push(v),playlist:v=>visible.push(v)},Noty:{show:t=>notices.push(t)}},
    timeline:(_,s,it)=>({season:+s,episode:it.episode}),artwork:()=>'',clean:v=>v,paintCard(){},
    episodeGrid:(_,g,play)=>{env.play=play;},inlineLoad:(p,next)=>{env.run++;env.done=p.then(next);}};
  vm.runInNewContext(block('groupPage','seasons')+block('siblings','voiceButton')+block('renderGroup','begin'),env);
  const page=await env.pageFor(hit,0);
  page.groups.forEach(g=>g.page=page);
  env.pages.push(page);
  env.current=page.groups.find(g=>g.voice==='Так, озвучимо!');
  env.renderGroup(env.current);
  return {calls,visible,notices,env,open:i=>{env.play(i);return env.done;}};
}
const log=[];
const order=new Map(data.items.map(it=>[it.url,it.episode]));
const broken=player(async url=>{
  const host=new URL(url).hostname,n=order.get(url);
  log.push([host,n]);
  return host==='tortuga.tw'?'{file:"opaque/ABC=="}':'{file:"https://cdn.invalid/ep/'+n+'.m3u8"}';
});
const test=await card(broken.stream);
for(let n=1;n<=8;n++){
  await test.open(n-1);
  assert.deepEqual(log.slice(-2),[['tortuga.tw',n],['ashdi.vip',n]]);
  const first=test.calls.at(-1);
  assert.equal(first.episode,n);
  assert.equal(first.season,1);
  assert.equal(first.url,'https://cdn.invalid/ep/'+n+'.m3u8');
  assert.equal(first.playlist.length,1);
  assert.equal(first.playlist[0].url,first.url);
}
assert.equal(log.length,16);
assert.equal(test.notices.length,8);
const lazy=test.visible.at(-1)[2];
await new Promise(done=>lazy.url(done));
assert.equal(lazy.url,'https://cdn.invalid/ep/3.m3u8');
assert.equal(lazy.episode,3);

const original=await card(async url=>({url:'https://cdn.invalid/'+new URL(url).hostname}));
await original.open(1);
assert.equal(original.calls[0].url,'https://cdn.invalid/tortuga.tw');
assert.equal(original.notices.length,0);
const missing=await card(async()=>({url:'https://x/unusable'}));
await assert.rejects(missing.open(0),/прямого посилання/);
assert.equal(missing.calls.length,0);
const partial=await card(async url=>({url:new URL(url).hostname==='tortuga.tw'?'https://x/bad':'https://cdn.invalid/other'}),
  data.items.map(it=>it.group==='TakOzvuchimo'&&it.episode===3?{...it,season:2}:it));
await assert.rejects(partial.open(2),/прямого посилання/);
assert.equal(partial.calls.length,0);
const nested=await card(async()=>({items:[{episode:1,season:1,stream:{url:'https://cdn.invalid/1'}},
  {episode:4,season:1,stream:{url:'https://cdn.invalid/4'}}]}));
await nested.open(3);
assert.equal(nested.calls[0].url,'https://cdn.invalid/4');
console.log('UA Local playback: media URLs, KinoStrain alternate players, S01E01–08 and playlists OK');
