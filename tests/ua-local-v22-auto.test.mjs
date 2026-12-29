import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {setImmediate as tick} from 'node:timers/promises';

const code=readFileSync(new URL('../ua-local_v2.2.js',import.meta.url),'utf8');
assert.ok(!code.includes('view--ua-local'));
assert.equal(code.match(/selector ual-full-search/g).length,1);
assert.ok(code.includes('actions.prepend(fullButton)'));
function part(from,to){
  const start=code.indexOf(from),end=code.indexOf(to,start);
  assert.ok(start>=0&&end>start,from);
  return code.slice(start,end);
}
// Exercise the plugin scheduler, request queue and per-source limits with no network.
const scheduler=[
  part('function getOption(','function settings('),
  part('var nativeQueue=', 'function sendRequest('),
  part('var autoTimer,fullQueued=', 'cleanup.owner=activity'),
  part('function searchOne(', 'var webPages='),
  part('function pageKey(', 'function results('),
  part('function begin(quick)', 'if(autoVoices)autoTimer=')
].join('\n');
const quick=['kinostrain','uaflix','kinotron','petlura'];
const extra=['uaserials','eneyida','vezha','ufme'];
const all=[...quick,'mikai',...extra,'uafilm'];
async function scan({ids=all,anime=false,extended=true,relay=false,manual,close,empty=false}={}){
  const started=[],added=[],events=[];
  let running=0,peak=0,full,closed=false;
  const ctx={
    autoVoices:true,mode:'direct',movie:anime?{mal_id:52299}:{},query:{},searchQuery:{titles:[]},
    activeSources:ids.map(id=>({id})),pages:[],alternates:[],checks:{},webPages:[],
    previousReset:null,current:null,searching:null,loading:false,opening:false,run:0,
    strip:{find:()=>({empty(){}}),text(){},empty(){}},fullButton:{attr(){}},
    document:{body:{contains:()=>true}},start:[{getClientRects:()=>[{}]}],
    resetCard(){},paintCard(){},refresh(){},showReport(){},readDetail(){},useTitles(){},
    titleInfo:async()=>null,optional:f=>f(),issue:e=>e.message,identity:()=>3,
    enter(el,fn){full=fn;},alternateClient:(s,f,c)=>c,
    window:relay?{}:{AndroidJS:{}},relay,connect:()=>Promise.resolve(),
    Lampa:{Platform:{is:os=>os==='android'},Storage:{get:(k,v)=>k==='ual_auto_extended'?extended:v}},
    setTimeout:(fn,ms)=>setTimeout(fn,ms===150?0:ms),clearTimeout,
    sendRequest:async url=>{
      events.push(url);
      peak=Math.max(peak,++running);
      await tick();
      running--;
      return url;
    },
    UAKinoLib:{createClient({source:{id},fetchText}){
      started.push([id,ctx.light]);
      if(ctx.light&&id===manual)full();
      return {online:{
        async findPages(){
          await fetchText('search/'+id);
          if(ctx.light&&id===close){closed=true;ctx.cleanup();}
          return empty?[]:[{url:'detail/'+id}];
        },
        loadPage:url=>fetchText(url)
      }};
    }},
    async pageFor(hit,j){
      await hit.online.loadPage(hit.pages[j].url);
      return {hit,j};
    },
    accept(page){ctx.pages.push(page);added.push(page.hit.src.id);ctx.current??=page;}
  };
  vm.runInNewContext(scheduler,ctx);
  ctx.previousReset=ctx.cleanup;
  ctx.begin(true);
  for(let i=0;i<500&&(ctx.loading||ctx.outstanding);i++)await new Promise(resolve=>setTimeout(resolve,1));
  assert.equal(ctx.loading,false);
  assert.equal(ctx.outstanding,0);
  assert.equal(peak,1);
  assert.equal(running,0);
  if(close)assert.ok(closed);
  return {auto:started.filter(s=>s[1]).map(s=>s[0]),full:started.filter(s=>!s[1]).map(s=>s[0]),events,added};
}
const movie=await scan();
assert.deepEqual(movie.auto,[...quick,...extra]);
assert.deepEqual(movie.added,[...quick,...extra]);
assert.deepEqual(movie.events.slice(quick.length*2),extra.flatMap(id=>['search/'+id,'detail/'+id]));
assert.deepEqual((await scan({anime:true,relay:true})).auto,['kinostrain','mikai',...quick.slice(1),...extra]);
assert.deepEqual((await scan({extended:'false'})).auto,quick);
assert.deepEqual((await scan({ids:['ufme','uafilm'],empty:true})).auto,['ufme']);
assert.deepEqual((await scan({close:'kinostrain'})).events,['search/kinostrain']);
assert.deepEqual((await scan({close:'uaserials'})).added,quick);
for(const manual of ['kinotron','uaserials']){
  const result=await scan({manual,empty:true});
  assert.deepEqual(result.auto,manual==='kinotron'?quick:[...quick,'uaserials']);
  assert.deepEqual(result.full,all);
}
console.log('OK UA Local 2.2: sequential second pass, Android queue, toggles, cancellation and manual search');
