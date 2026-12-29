import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function part(file,start,end){
  const src=readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8');
  const a=src.indexOf(start),b=src.indexOf(end,a);
  assert.ok(a>=0&&b>a,start);
  return src.slice(a,b);
}
const skin={index:0,cards:[1,2,3,4],show(){}};
vm.runInNewContext(part('skin','function step(dir)','function replace(rows')+
  part('skin','function homePage(','function installHome('),skin);
for(const [delta,i] of [[1,1],[1,2],[1,3],[1,0],[-1,3],[-1,2]]){
  skin.step(delta);
  assert.equal(skin.index,i);
}

const hua={source:'hikka_ua'};
vm.runInNewContext(part('hikka-ua','function str(v)','function decode(q)')+
  part('hikka-ua','function relatedReleases','function seasonRail'),hua);
const series=(slug,media_type,year,title_en)=>({slug,media_type,year,title_en});
const a=series('a','tv',2022,'Title'),b=series('b','tv',2025,'Title Season 2');
const movie=series('film','movie',2024,'Title: Film');
const list=[b,movie,a,series('special','special',2023,'Title: Special'),a,series('music','music',2021,'Music')];
const parts=hua.relatedReleases(hua.card(b),{list});
assert.deepEqual(Array.from(parts,r=>r.type),['Сезон 1','Спецвипуск','Фільм']);
assert.equal(parts[2].card.method,'movie');
assert.equal(parts[0].card.source,'hikka_ua');
assert.equal(parts[0].card.id,'hua_a');
const fromFilm=hua.relatedReleases(hua.card(movie),{list});
assert.equal(fromFilm.at(-1).previous,false);
assert.equal(fromFilm.at(-1).type,'Сезон 2');

const tags=new Map(),changes=[],disabled=new Set();
const sync={panel:null,playInfo:null,playing:null,L:{},setting:k=>!disabled.has(k),
  status:c=>tags.get(c.id),change(c,v){tags.set(c.id,v);changes.push(c.id);},
  cardKey:c=>c.id,localEpisode:(c,s,n)=>n>0?{s:s??1,n}:null,note(){}};
vm.runInNewContext(part('sync','function series(c)','function cardKey(')+
  part('sync','function homePage(','if(L.ContentRows')+part('sync','function startStatus(','function track('),sync);
for(const api of [skin,sync]){
  for(const source of ['tmdb','cub','kbua_channels'])assert.ok(api.homePage({component:'main',source}));
  for(const source of ['hikka_ua','dorama_ua','other'])assert.ok(!api.homePage({component:'main',source}));
  assert.ok(!api.homePage({component:'category',source:'tmdb'}));
}
for(const external of [true,false]){
  const card=external?hua.card(b):{id:5,method:'tv'};
  const e={card,season:1,episode:1};
  for(const marker of ['viewed','scheduled','continued','wath','thrown','look']){
    tags.set(card.id,marker);
    sync.startStatus(e,external);
    assert.equal(tags.get(card.id),marker);
  }
  tags.delete(card.id);
  for(const patch of [{season:0},{episode:null},{trailer:true},{iptv:true},{timeline:{syncUnknown:true}},{card:hua.card(movie)}]){
    sync.startStatus({...e,...patch},external);
  }
  for(const k of ['auto','series']){
    disabled.add(k);sync.startStatus(e,external);disabled.delete(k);
  }
  assert.ok(!tags.has(card.id));
  sync.startStatus(e,external);
  sync.startStatus(e,external);
  assert.equal(tags.get(card.id),'look');
}
assert.deepEqual(changes,['hua_b',5]);
console.log('OK home filters, slider wrapping, Hikka releases, internal and external episode starts');
