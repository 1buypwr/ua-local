import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const code=readFileSync(new URL('../ua-local_v2.3.js',import.meta.url),'utf8');
assert.equal(code,readFileSync(new URL('../ua-local_v2.1.js',import.meta.url),'utf8'),'Installed v2.1 URLs must serve this release too');
const part=(name,until)=>code.slice(code.indexOf('function '+name+'('),code.indexOf('function '+until+'('));
const group=vm.runInNewContext('(function(movie,page,items,serial){var query={serial};'+
  part('releaseNumber','animeMap')+part('groupPage','pageFor')+
  'return groupPage({src:{name:"Test",id:"uaflix"},pages:[page]},0,{items},false)})',
  {identity:()=>3,resolution:()=>0,streamHeight:()=>0});
const tm={id:127532,source:'tmdb',number_of_seasons:2};
const kb={id:'kb_301053',source:'kbua_channels',number_of_seasons:2};
const h1={id:'hua_1',source:'hikka_ua',mal_id:52299,number_of_seasons:1};
const h2={...h1,id:'hua_2',mal_id:58567};
const items=(group,season,start,count)=>Array.from({length:count},(_,i)=>({group,season,episode:start+i,stream:'url'+(start+i)}));
const check=(card,data,page={})=>Array.from(group(card,page,data,true).groups,
  g=>[g.season,g.items.length,g.items[0].episode,g.items.at(-1).episode]);
const expected=[['1',12,1,12],['2',13,1,13]];
for(const s of [undefined,1]){
  const flat=items('Team',s,1,25);
  assert.deepEqual(check(tm,flat),expected);
  assert.deepEqual(check(kb,flat),expected);
  assert.deepEqual(check(h1,flat),expected.slice(0,1));
  assert.deepEqual(check(h2,flat),expected.slice(1));
  assert.equal(flat[12].episode,13);
  assert.deepEqual(check(h2,items('Team',s,1,13),{season:2}),expected.slice(1));
}
const mixed=items('Local',2,1,13).concat(items('Absolute',2,13,13));
assert.deepEqual(check(kb,mixed),[['2',13,1,13],['2',13,1,13]]);
const page=group(tm,{},mixed,true);
assert.equal(page.groups[0].items.at(-1).stream,'url13');
assert.equal(page.groups[1].items.at(-1).stream,'url25');
assert.equal(page.groups[1].items[0].stream,'url13');
assert.deepEqual(check({...tm,id:999},items('Other',1,1,25)),[['1',25,1,25]]);
assert.deepEqual(check({...kb,tmdb_id:999},items('Other',1,1,25)),[['1',25,1,25]]);
assert.deepEqual(check(tm,items('Extra',0,1,1)),[['0',1,1,1]]);
const film=group({id:127532,method:'movie'},{type:'film'},items('Movie',1,1,1),false);
assert.equal(film.series,false);
assert.equal(film.groups[0].items[0].episode,null);
console.log('OK UA Local v2.3: mixed numbering, release-specific playlists, original streams and film wrapper');

// Standalone Hikka releases. Some providers return identifiers only on the player response.
const clover={source:'hikka_ua',slug:'black-clover-2nd-season-5bb077',mal_id:61967,
  name:'Чорна конюшина - 2 сезон',original_name:'Black Clover Season 2',status:'Ended',number_of_episodes:13};
const herb={...clover,slug:'kusuriya-no-hitorigoto-2nd-season-d43023',mal_id:58514,
  name:'Монолог травниці - 2 сезон',original_name:'The Apothecary Diaries Season 2',number_of_episodes:24};
const release=vm.runInNewContext('(function(movie,page,data){var query={serial:true,hikkaSeason:2},searchQuery=query;'+
  part('releaseNumber','animeMap')+part('titleType','readDetail')+
  code.slice(code.indexOf('function identity(p,data)'),code.indexOf('var checks=Object.create(null),statusButton'))+
  part('groupPage','pageFor')+
  'return groupPage({src:{name:"Test",id:"mikai"},pages:[page]},0,data,false).groups[0]})',
  {resolution:()=>0,streamHeight:()=>0});
for(const c of [clover,herb]){
  const count=c.number_of_episodes;
  const track=items('Team',1,1,count+1);
  const ids={malId:c.mal_id,hikkaSlug:c.slug};
  for(const g of [release(c,ids,{items:track}),release(c,{}, {...ids,items:track})]){
    assert.equal(g.season,'2');
    assert.equal(g.items.length,count);
    assert.equal(g.items.at(-1).episode,count);
  }
  assert.throws(()=>release(c,ids,{items:track,malId:34572}),/ідентифікатор/);
  assert.throws(()=>release(c,{...ids,hikkaSlug:'other'},{items:track}),/ідентифікатор/);
  assert.throws(()=>release(c,ids,{items:items('Third',3,1,12)}),/Інший сезон/);
}

// KinoStrain has a single show record. Only use the requested season's numbered entries.
const nodes=[{number:1,playerData:2,releaseDate:3},2,{'1':4,'24':4},'2025-01-10',
  {team:5},[6],{name:7,link:8},'Team','https://example.org/player'];
const ctx={URL,document:{createElement:()=>({content:{querySelector:()=>({textContent:JSON.stringify(nodes)})}})}};
vm.runInNewContext(code.slice(code.indexOf('function uaTerm('),code.indexOf('// GitHub Pages serves')),ctx);
const client=ctx.catalogClient({id:'kinostrain',host:'https://kinostrain.com'},async url=>{
  if(!url.includes('/api/search'))return '';
  assert.equal(new URL(url).searchParams.get('q'),'Монолог травниці');
  return {data:[{name:'Монолог травниці',originalName:'The Apothecary Diaries',slug:'show',yearStart:2023,
    type:'anime',firstReadySeason:{number:1}}]};
},{});
const [show]=await client.findPages({title:herb.name,original:herb.original_name,hikkaSeason:2,year:2025});
assert.equal(show.url,'https://kinostrain.com/show/season-2');
const playlist=await client.loadPage(show.url);
assert.equal(playlist.year,'2025');
assert.deepEqual(Array.from(playlist.items,i=>[i.season,i.episode]),[[2,1],[2,24]]);
nodes[1]=1;
await assert.rejects(client.loadPage(show.url),/Інший сезон/);
console.log('OK Hikka season 2: Black Clover, The Apothecary Diaries, provider IDs, sparse playlists, bonus entries');

// KinoStrain classifies anime separately from the release format.
const reze=ctx.catalogClient({id:'kinostrain',host:'https://kinostrain.com'},async()=>({data:[
  {name:'Людина-бензопила: Резе Арка. Кіно',originalName:'Chainsaw Man - The Movie: Reze Arc',
    type:'anime',format:'film',slug:'reze',yearStart:2025},
  {name:'Людина-бензопила',originalName:'Chainsaw Man',type:'anime',format:'serial',slug:'tv',yearStart:2022}
]}),{});
const matches=await reze.findPages({title:'Людина-бензопила: Арка Резе',original:'Chainsaw Man – The Movie: Reze Arc',year:2025});
assert.equal(matches.length,1);
assert.equal(matches[0].type,'film');
assert.equal(matches[0].url,'https://kinostrain.com/movie-reze');
console.log('OK KinoStrain anime film: Reze Arc');
