import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../ua-local_v2.js',import.meta.url),'utf8');
const ctx={};
vm.runInNewContext(src.slice(src.indexOf('  function extraClient('),src.indexOf('  function uaSearchUrl(')),ctx);
const anime={id:25224,slug:'test',mal_id:60948,imdb_id:'tt41298100',year:2026,type:'tv',
  title_ukrainian:'Переродження в космонайманця: я прокинувся за штурвалом найсильнішого зорельота!',
  title_english:'Reborn as a Space Mercenary: I Woke Up Piloting the Strongest Starship!',
  title_original:'Mezametara Saikyou Soubi',has_ukrainian_dub:true,episodes_count:13,dubbing_studios:[{name:'Рідний голос'}]};
const query={serial:true,year:2026,title:'Переродився космічним найманцем'};
let calls=[],items=[anime];
const client=ctx.extraClient({id:'anihub',host:'https://api.anihub.in.ua'},async url=>{
  calls.push(decodeURIComponent(url));
  return {items,total:items.length};
},{});
const find=async q=>{calls=[];return client.findPages({...query,...q});};
const [row]=await find({quick:true});
assert.equal(calls.length,1);
assert.match(calls[0],/mal_id=60948/);
const info=await client.loadPage(row.url);
assert.equal(info.episodeCount,13);
assert.equal(info.voices[0],'Рідний голос');
assert.equal(info.items.length,0);
assert.equal((await find({imdb:anime.imdb_id})).length,1);
assert.match(calls[0],/imdb_id=tt41298100/);
assert.equal((await find({title:'Інша назва',malId:60948})).length,1);
assert.equal((await find({title:'目覚めたら最強装備と宇宙船持ちだったので'})).length,1);
assert.equal((await find({title:'Переродження в космонайманця'})).length,1);
assert.equal((await find({title:anime.title_english,malId:123,imdb:anime.imdb_id})).length,0);
assert.equal((await find({title:'Інша назва'})).length,0);
assert.equal((await find({title:'Reborn as a Space Mercenary',year:2024})).length,0);
items=[anime,{...anime,id:2,mal_id:2}];
assert.equal((await find({title:'Reborn as a Space Mercenary'})).length,0);
console.log('OK AniHub IDs, aliases, Japanese, ambiguity and website-only metadata');
