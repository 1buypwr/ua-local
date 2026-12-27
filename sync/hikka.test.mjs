import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const anime={slug:'show-p2',mal_id:60285,title_ua:'Тест 2',media_type:'tv',episodes_total:11,episodes_released:10,status:'ongoing'};
let active=0,peak=0,calls=0;
const L={Api:{sources:{}},Params:{values:{source:{tmdb:'TMDB'}},select(){}},Listener:{follow(){}},
  Storage:{get:(k,v)=>v},SettingsApi:{addComponent(){},addParam(){}},Reguest:function(){
    this.timeout=()=>{};this.native=(url,ok)=>{
      assert(url.startsWith('https://api.hikka.io/'));
      peak=Math.max(++active,peak);calls++;
      setTimeout(()=>{active--;ok(url.endsWith('/show-p2')?anime:{list:[anime]});},5);
    };
  }};
const ctx={window:{Lampa:L,AndroidJS:{},appready:true}};
const code=readFileSync('../hikka-ua.js','utf8');
vm.runInNewContext(code,ctx);
const provider=L.Api.sources.hikka_ua;
function search(query){return new Promise(ok=>provider.search({query},ok));}
const [rows]=await Promise.all([search('test'),search('test'),search('alt')]);
assert.equal(peak,1);assert.equal(calls,2);
const card=rows[0].results[0];
assert.equal(card.id,'hua_show-p2');assert.equal(card.mal_id,60285);
const data=await new Promise(ok=>provider.full({card},ok));
assert.equal(data.movie.seasons[0].episode_count,10);
assert.equal(data.movie.number_of_episodes,11);
assert.equal(L.Params.values.source.tmdb,'TMDB');
console.log('OK Hikka UA source, search, caching, episodes');
