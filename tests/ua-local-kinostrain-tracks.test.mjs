// Public player formats, with synthetic IDs, text responses and inert media URLs.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const code=readFileSync(new URL('../ua-local_v2.3.2.js',import.meta.url),'utf8');
const ctx={URL,Map};
ctx.window=ctx;
vm.runInNewContext(code.replace('  // GitHub Pages serves',
  '  window.api={UAKinoLib,catalogClient,playerStream,streamHeight,resolution};return; // GitHub Pages serves'),ctx);
assert.equal(ctx.uaLocalVersion,'2.3.2');
const {UAKinoLib,catalogClient}=ctx.api;
const src=UAKinoLib.SOURCES.find(s=>s.id==='kinostrain');
const serial=src.host+'/example/season-1',film=src.host+'/movie-test';
const base='https://api.datavex.ws/embed/movie/9?';
const flags='&showMenu=false&showPreNext=false&fullscreenTitleOnly=true&sharing=false';
const frame=n=>base+(n?'season=1&episode='+n+'&':'')+'oneSound=Eng.Original'+flags;
const web=n=>['Оригінал','https://'+(n?'vsembed.su/embed/tv?episode='+n:'vidsrc.sh/embed/movie?imdb=tt123')];
const subs=n=>['Субтитри',frame(n)];
const dub=['Команда','https://ashdi.vip/vod/123'];
const original=['Оригінал','https://cdn.invalid/native.m3u8'];

function catalog(rows,mode='ok',site=serial){
  const refs=[],ref=x=>refs.push(x)-1;
  const tracks=list=>({sources:ref(list.map(([name,link])=>ref({name:ref(name),link:ref(link)})))});
  const data=site===film?tracks(rows[0]):Object.fromEntries(rows.map((list,i)=>[i+1,ref(tracks(list))]));
  ref({number:ref(1),playerData:ref(data)});
  ctx.document={createElement:()=>({content:{querySelector:()=>({textContent:JSON.stringify(refs)})}})};
  const requests=[];
  const fetchText=async(url,opts)=>{
    if(url===site)return '';
    requests.push(url);
    assert.equal(opts.referer,site);
    const n=Number(new URL(url).searchParams.get('episode'));
    if(mode==='deny')throw Object.assign(Error('denied'),{status:403});
    if(mode==='fail'||mode==='retry'&&url.includes('showMenu'))throw Object.assign(Error('invalid'),{status:422});
    if(mode==='empty')return '<html></html>';
    const cc=[
      {name:'Рус. полные',url:'/wrong.vtt'},
      {name:'Укр. форсовані',url:'/forced.vtt'},
      {name:'Укр. повні',url:'javascript:wrong.vtt'},
      {name:'Укр. повні',url:'https://x/opaque.vtt'}
    ];
    if(mode!=='forced')cc.push({name:'Укр. повні [gen.]',url:'/uk-'+n+'.vtt?x=1&y=2'});
    const audio={names:['Studio "A"',mode==='wrong'?'Dub':'Eng.Original'],order:[0,1]};
    const hls='https://cdn.invalid/'+n+'.m3u8?a=1&b=2';
    const episode={episode:String(n),audio,cc,hls};
    const seasons=[{season:2,blocked:false,episodes:[{...episode,hls:'https://cdn.invalid/wrong.m3u8'}]},
      {season:1,blocked:mode==='blocked',episodes:mode==='missing'?[]:[episode]}];
    const source=mode==='ok'||mode==='wrong'||mode==='forced'?
      'blocked:false,source:{cc:'+JSON.stringify(cc)+',hls:'+JSON.stringify(hls).replace('&','\\u0026')+
        ',audio:'+JSON.stringify(audio)+'},sections:[]':'playlist:{seasons:'+JSON.stringify(seasons)+'}';
    return '<script>var ui={oneSound:"Eng.Original"};makePlayer({'+source+'});</script>';
  };
  const online=catalogClient(src,fetchText,{stream(){assert.fail('unexpected web / PlayerJS request');}});
  return {online,requests,load:()=>online.loadPage(site)};
}

// Never borrow another episode, turn a dub into an original, or replace a direct track.
const mixed=catalog([[web(1),subs(1),dub],[web(2),subs(1)],[web(3),original,subs(3)],
  [web(4),['Субтитри',frame(4).replace('Eng.Original','Studio')]]]);
const data=await mixed.load();
assert.equal(data.web,serial);
assert.deepEqual(Array.from(data.items.filter(it=>it.group==='Оригінал'),it=>[it.episode,it.url]),
  [[1,frame(1)],[3,original[1]]]);
assert.equal(data.items.find(it=>it.group===dub[0]).url,dub[1]);
assert.ok(!JSON.stringify(data).includes('vsembed'));
assert.equal(mixed.requests.length,0);
const movie=catalog([[web(0),subs(0)]],'ok',film);
const result=await movie.load();
assert.equal(result.items.length,2);
assert.ok(result.items.every(it=>it.episode===null&&it.season===null&&it.url===frame(0)));
assert.equal(result.web,undefined);
assert.equal((await movie.online.stream(frame(0),film)).kinoTrack,1);
const only=await catalog([[web(1)]]).load();
assert.equal(only.items.length,0);
assert.equal(only.web,serial);

function block(from,to){
  const start=code.indexOf('    function '+from+'('),end=code.indexOf('    function '+to+'(',start);
  assert.ok(start>=0&&end>start);
  return code.slice(start,end);
}
async function play(voice,mode){
  const {online,requests}=catalog([[web(1),subs(1)],[web(2),subs(2)]],mode);
  const hit={src,cache:[],pages:[{url:serial}],online};
  const opened=[],webPages=[];
  const env={...ctx.api,opening:false,run:0,live:()=>true,movie:{},stillCache:{},releasePlan:()=>null,
    identity:()=>3,releaseNumber:()=>1,query:{serial:true,mapping:{skips:async()=>[]}},strip:{find:()=>[{}]},
    Lampa:{Player:{play:v=>opened.push(v),playlist:v=>env.list=v},Noty:{show(){}}},
    timeline:(_,s,it)=>({season:+s,episode:it.episode}),artwork:()=>'',clean:v=>v,paintCard(){},
    addWeb:(_,j,url)=>webPages.push(url),episodeGrid:(_,g,cb)=>{env.play=cb;},
    inlineLoad:(p,next)=>{env.run++;env.done=p.then(next);}};
  vm.runInNewContext(block('groupPage','seasons')+block('siblings','voiceButton')+block('renderGroup','begin'),env);
  const page=await env.pageFor(hit,0);
  page.groups.forEach(g=>g.page=page);
  env.pages.push(page);
  env.current=page.groups.find(g=>g.voice===voice);
  env.renderGroup(env.current);
  env.play(0);
  if(!['ok','retry'].includes(mode)){
    await assert.rejects(env.done,/На сайті/);
    assert.equal(opened.length,0);
    assert.deepEqual(webPages,[serial]);
    assert.equal(requests.length,mode==='fail'?2:1);
    return;
  }
  await env.done;
  const first=opened[0],next=env.list[1];
  assert.equal(first.playlist[0].url,first.url);
  await new Promise(done=>next.url(done));
  for(const [i,v] of [first,next].entries()){
    assert.equal(v.url,'https://cdn.invalid/'+(i+1)+'.m3u8?a=1&b=2');
    assert.equal(v.episode,i+1);
    assert.equal(v.kinoParams.track,1);
    if(voice==='Субтитри'){
      assert.equal(v.kinoParams.sub,0);
      assert.equal(v.subtitles.length,2);
      assert.equal(v.subtitles[0].url,'https://api.datavex.ws/uk-'+(i+1)+'.vtt?x=1&y=2');
    }else{
      assert.equal(v.kinoParams.sub,undefined);
      assert.equal(v.subtitles.length,0);
    }
  }
  assert.deepEqual(requests,[1,2].flatMap(n=>mode==='retry'?[frame(n),frame(n).replace(flags,'')]:[frame(n)]));
}
for(const voice of ['Оригінал','Субтитри']){
  for(const mode of ['ok','retry','fail','deny','blocked','missing','wrong','empty'])await play(voice,mode);
}
await play('Субтитри','forced');
console.log('OK KinoStrain 2.3.2, original audio, Ukrainian captions, episode selection, HTTP 422 retry and web fallback');
