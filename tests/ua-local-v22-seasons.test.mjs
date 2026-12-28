import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const code=readFileSync(new URL('../ua-local_v2.2.js',import.meta.url),'utf8');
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
console.log('OK UA Local v2.2: mixed numbering, release-specific playlists, original streams and film wrapper');
