// Standalone Lampa 2.3.3 checks. No live video, real links, device data or API keys.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const code=readFileSync(new URL('../ua-local_v2.3.3.js',import.meta.url),'utf8');
const ctx={URL,Map,setTimeout,clearTimeout};
ctx.window=ctx;
vm.runInNewContext(code.replace('  // GitHub Pages serves',
  '  request=(...args)=>window.request(...args);window.api={UAKinoLib,catalogClient,playerStream,streamHeight,resolution,animeMap};return; // GitHub Pages serves'),ctx);
assert.equal(ctx.uaLocalVersion,'2.3.3');
const {UAKinoLib,catalogClient,animeMap}=ctx.api;
const src=UAKinoLib.SOURCES.find(s=>s.id==='kinostrain');
const serial=src.host+'/example/season-1',film=src.host+'/movie-test';
const site='https://vsembed.su/embed/tv?imdb=tt1234567&season=1&episode=';
const movieWeb='https://vidsrc.sh/embed/movie?imdb=tt1234567';
const base='https://api.datavex.ws/embed/movie/1?season=1&episode=';
const frame=n=>base+n+'&oneSound=Eng.Original&showMenu=false';
const rows=Array.from({length:10},(_,i)=>[
  ['Оригінал',site+(i+1)],['Субтитри',frame(i+1)]
]);
const single=episode=>({episode:String(episode),audio:{names:['Team','Eng.Original']},
  hls:'https://media.invalid/'+episode+'.m3u8',cc:[
    {name:'Укр. форсовані',url:'/forced.vtt'},{name:'Укр. повні',url:'/ua'+episode+'.vtt'}]});
function seasonHTML(mode){
  const episodes=rows.map((_,i)=>single(i+1));
  if(mode==='partial'){
    episodes[1].blocked=true;
    episodes[2].audio.names=['Dub'];
    episodes[3].cc=[];
    episodes[4].hls='javascript:bad';
    episodes.push(single(6));
  }
  const seasons=[{season:2,blocked:false,episodes:[{...single(7),hls:'https://media.invalid/wrong.m3u8'}]},
    {season:1,blocked:false,episodes:episodes.reverse()}];
  return '<script>makePlayer({playlist:{seasons:'+JSON.stringify(seasons)+'}});</script>';
}
function client(tracks=rows,mode='ok',url=serial){
  const refs=[],ref=x=>refs.push(x)-1;
  const players=list=>({tracks:ref(list.map(([name,link])=>ref({name:ref(name),link:ref(link)})))});
  const content=url===film?players(tracks[0]):Object.fromEntries(tracks.map((t,i)=>[i+1,ref(players(t))]));
  ref({number:ref(1),playerData:ref(content)});
  ctx.document={createElement:()=>({content:{querySelector:()=>({textContent:JSON.stringify(refs)})}})};
  const requests=[];
  const online=catalogClient(src,async(target,opts)=>{
    if(target===url)return '';
    requests.push(target);
    assert.equal(opts.referer,url);
    assert.ok(target.startsWith(base));
    if(mode==='deny')throw Object.assign(Error('denied'),{status:403});
    if(mode==='retry'&&!target.includes('showMenu'))throw Object.assign(Error('invalid'),{status:422});
    return seasonHTML(mode);
  },{stream(){assert.fail('must not request an iframe as video');}});
  return {online,requests,load:()=>online.loadPage(url)};
}
const source=await client().load();
assert.equal(source.items.filter(x=>x.kinoWeb).length,10);
assert.equal(source.items.find(x=>x.kinoWeb&&x.episode===9).url,site+9);
assert.ok(source.items.filter(x=>!x.kinoWeb).every(x=>x.kinoImdb==='tt1234567'));
const movie=await client([[['Оригінал',movieWeb]]],'ok',film).load();
assert.equal(movie.items[0].url,movieWeb);
assert.equal(movie.items[0].episode,null);
assert.ok(movie.items[0].kinoWeb);
assert.equal(movie.web,film);
for(const link of [site+2,site+1+'&episode=2',site+1+'&ad=1',site.replace('season=1','season=3')+1,
  site.replace('vsembed.su','x.vsembed.su')+1, movieWeb]){
  const page=await client([[['Оригінал',link]]]).load();
  assert.equal(page.items.length,0);
  assert.equal(page.web,serial);
}
function block(a,b){
  const i=code.indexOf('    function '+a+'('),j=code.indexOf('    function '+b+'(',i);
  assert.ok(i>0&&j>i);
  return code.slice(i,j);
}
async function launch(voice,mode='ok',tracks=rows,player='android'){
  const {online,requests}=client(tracks,mode);
  const calls=[],browsed=[],messages=[];
  const hit={src,cache:[],pages:[{url:serial}],online};
  const env={...ctx.api,opening:false,run:0,live:()=>true,movie:{imdb_id:'tt1234567'},stillCache:{},
    releasePlan:()=>null,identity:()=>3,releaseNumber:()=>1,strip:{find:()=>[{}]},
    query:{serial:true,mapping:{skips:async()=>[{start:11,end:40}]}},
    Lampa:{Platform:{is:name=>name==='android'},Storage:{field:()=>player},
      Player:{play:v=>calls.push(JSON.parse(JSON.stringify(v))),playlist:v=>env.list=v},Noty:{show:t=>messages.push(t)}},
    timeline:(_,s,it)=>({hash:'track-'+it.episode,season:+s,episode:it.episode}),artwork:()=>'',clean:v=>v,paintCard(){},
    addWeb(){},openBrowser:u=>browsed.push(u),episodeGrid:(_,g,cb)=>{env.play=cb;},
    inlineLoad:(p,next)=>{env.run++;env.done=p.then(next);}};
  vm.runInNewContext(block('groupPage','seasons')+block('siblings','voiceButton')+block('renderGroup','begin'),env);
  const page=await env.pageFor(hit,0);
  page.groups.forEach(g=>g.page=page);
  env.pages.push(page);
  env.current=page.groups.find(g=>g.voice===voice);
  env.renderGroup(env.current);
  env.play(6);
  if(mode==='deny')await assert.rejects(env.done,/На сайті/);
  else await env.done;
  return {first:calls[0],requests,browsed,list:env.list,messages};
}
for(const voice of ['Оригінал','Субтитри']){
  const {first,requests,list}=await launch(voice);
  assert.deepEqual(requests,[frame(7).replace('&showMenu=false','')]);
  assert.equal(first.episode,7);
  assert.equal(first.playlist[6].url,first.url);
  assert.equal(first.playlist.length,10);
  assert.equal(new Set(first.playlist.map(v=>v.url)).size,10);
  assert.equal(typeof list[5].url,'function');
  for(const [i,v] of first.playlist.entries()){
    assert.equal(v.url,single(i+1).hls);
    assert.equal(v.timeline.hash,'track-'+(i+1));
    assert.equal(v.season,1);
    assert.equal(v.kinoParams.track,1);
    if(voice==='Оригінал')assert.equal(v.subtitles.length,0);
    else assert.ok(v.subtitles[0].url.endsWith('/ua'+(i+1)+'.vtt'));
  }
}
const alt=rows.map((r,i)=>i===8?[r[0],['Субтитри',frame(i+1).replace('movie/1','movie/2')]]:r);
const some=await launch('Субтитри','partial',alt);
assert.deepEqual(some.first.playlist.map(v=>v.episode),[1,7,8,10]);
assert.equal(some.messages.length,1);
assert.equal((await launch('Оригінал','retry')).requests.length,2);
assert.equal((await launch('Оригінал','deny')).requests.length,1);
assert.equal((await launch('Оригінал','ok',rows,'inner')).first.playlist.length,1);
const browser=await launch('Оригінал · VSEmbed ↗');
assert.deepEqual(browser.browsed,[site+7]);
assert.equal(browser.first,undefined);
assert.equal(browser.requests.length,0);

// Only the selected regular episode is queried. Titles, tokens and URLs stay local.
const queries=[];
let enabled=true;
ctx.Lampa={Storage:{get:()=>enabled}};
ctx.request=async url=>{
  queries.push(url);
  const episode=Number(new URL(url).searchParams.get('episode'));
  if(episode===6)throw Error('offline');
  return JSON.stringify({media_type:'tv',imdb_id:'tt1234567',season:1,episode:episode===5?2:episode,
    no_intro:episode===2,intro:episode===4?null:{start_sec:11,end_sec:episode===3?800:43.5}});
};
const show=animeMap({source:'tmdb',id:10,original_language:'en'},true);
const intro=(n,s=1)=>show.skips({episode:n,kinoImdb:'tt1234567'},s);
assert.equal(JSON.stringify(await intro(1)),'[{"start":11,"end":43.5}]');
await intro(1);
assert.deepEqual(queries,['https://api.introdb.app/segments?imdb_id=tt1234567&season=1&episode=1']);
for(const n of [2,3,4,5,6])assert.equal((await intro(n)).length,0);
await intro(7,0);
enabled=false;
await intro(8);
assert.equal(queries.length,6);
console.log('OK UA Local 2.3.3: Android season, internal playlist, browser-only episodes, IntroDB and missing metadata');
