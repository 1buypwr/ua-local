// Offline regression for the movie response returned by KinoStrain.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const code=readFileSync(new URL('../ua-local_v2.3.1.js',import.meta.url),'utf8');
const context={URL,Map};
context.window=context;
vm.runInNewContext(code.replace('  // GitHub Pages serves',
  '  window.api={UAKinoLib,catalogClient};return; // GitHub Pages serves'),context);
assert.equal(context.uaLocalVersion,'2.3.1');
const {UAKinoLib,catalogClient}=context.api;
const src=UAKinoLib.SOURCES.find(s=>s.id==='kinostrain');
const slug='znajomstvo-z-fakerami-3',url=src.host+'/movie-'+slug;
const title='Знайомство з Факерами 3',original='Focker-in-Law';
const embed='https://vidsrc.sh/embed/movie?imdb=tt34966140';
const media='https://media.invalid/film.m3u8?token=example';

async function load(extra=[],iframe=embed){
  const refs=[],ref=x=>refs.push(x)-1;
  const track=(name,link)=>ref({name:ref(name),link:ref(link)});
  const players={vidsrc:ref([track('Оригінал',iframe)])};
  if(extra.length)players.other=ref(extra.map(([voice,link])=>track(voice,link)));
  ref({number:ref(1),playerData:ref(players),episodes:ref(null),
       updates:ref([ref({voices:ref([ref('Дуб. (TS)')])})])});
  context.document={createElement:()=>({content:{querySelector:selector=>
    selector==='#__NUXT_DATA__'?{textContent:JSON.stringify(refs)}:null}})};
  const calls=[];
  const client=catalogClient(src,async target=>{
    calls.push(target);
    if(target===url)return '<html></html>';
    assert.equal(new URL(target).searchParams.get('q'),title);
    return {data:[
      {name:'Знайомство з Факерами',originalName:'Meet the Fockers',slug:'other',type:'movie',yearStart:2004},
      {name:title,originalName:original,slug,type:'movie',yearStart:2026}
    ]};
  },{loadPage(){assert.fail('Browser-only movies must not retry the generic player');}});
  const pages=await client.findPages({title,original,year:2026});
  assert.equal(pages.length,1);
  assert.equal(pages[0].url,url);
  const result=await client.loadPage(pages[0].url);
  assert.equal(calls.length,2);
  return result;
}

const only=await load();
assert.equal(only.items.length,0);
assert.equal(only.web,url);
assert.equal(only.note,'Оригінал · у браузері');
assert.ok(!JSON.stringify(only).includes('vidsrc'));
const mixed=await load([['Дубляж',media]]);
assert.equal(mixed.web,url);
assert.equal(mixed.items.length,1);
assert.equal(mixed.items[0].group,'Дубляж');
assert.equal(mixed.items[0].stream.url,media);
assert.equal(mixed.items[0].episode,null);
const native=await load([['Оригінал',media]]);
assert.equal(native.web,undefined);
assert.equal(native.items.length,1);
assert.equal(native.items[0].stream.url,media);
const regular=await load([],'https://ashdi.vip/vod/123');
assert.equal(regular.web,undefined);
assert.equal(regular.items[0].group,'Оригінал');
assert.equal(regular.items[0].url,'https://ashdi.vip/vod/123');
console.log('OK KinoStrain 2.3.1: movie identity, browser-only original, mixed and native players');
