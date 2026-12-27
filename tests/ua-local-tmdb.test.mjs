import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const code=readFileSync(new URL('../ua-local_v2.js',import.meta.url),'utf8');
const part=(a,b)=>code.slice(code.indexOf('  function '+a+'('),code.indexOf('  function '+b+'('));
const calls=[],prefs={};
const Lampa={Storage:{get:(k,v)=>prefs[k]??v},Api:{sources:{tmdb:{get(path,opts,ok){
  calls.push([path,opts.langs]);
  ok({id:42,external_ids:{imdb_id:'tt42'},translations:{translations:[
    {iso_639_1:'uk',data:{name:'Назва'}},
    {iso_639_1:'en',data:{name:'English'}}
  ]},alternative_titles:{results:[{iso_3166_1:'UA',title:'Інша назва'}]}});
}}}}};
const ctx={mode:'auto',autoVoices:true,Lampa,setTimeout,clearTimeout};
vm.runInNewContext(part('optional','animeMap')+part('getOption','settings'),ctx);
const m={source:'tmdb',id:42};
const [a,b]=await Promise.all([ctx.titleInfo(m,true),ctx.titleInfo(m,true)]);
assert.equal(a,b);
assert.equal(await ctx.titleInfo({...m,imdb_id:'tt777'},true),null);
assert.equal(a.uk,'Назва');
assert.equal(a.en,'English');
assert.equal(a.others[0],'Інша назва');
assert.equal(a.imdb,'tt42');
assert.equal(calls.length,1);
assert.deepEqual(calls[0],['tv/42?append_to_response=translations,alternative_titles,external_ids','uk-UA']);
assert.equal(await ctx.titleInfo({source:'hikka_ua',id:42},true),null);
assert.equal(await ctx.titleInfo({source:'kinobaza',id:42},true),null);
await ctx.titleInfo({source:'kinobaza',id:789,tmdb_id:42},false);
assert.ok(calls[1][0].startsWith('movie/42?'));
assert.equal(await ctx.titleInfo({id:43},false),null);
prefs.ual_tmdb_titles='false';
assert.equal(await ctx.titleInfo(m,true),null);
assert.equal(calls.length,3);
console.log('OK TMDB language, title variants, cache, source IDs, mismatch and switch');
