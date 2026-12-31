import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Exercise the actual card adapter and Sync menus without contacting Hikka or a paired device.
const read=file=>readFileSync('../'+file,'utf8');
const plugin=read('hikka-ua.js');
const adapt=vm.runInNewContext("var source='hikka_ua';"+plugin.slice(plugin.indexOf('  function str('),plugin.indexOf('  function decode('))+'card');
const base={media_type:'tv',status:'finished',title_ua:'Тільки я візьму новий рівень'};
const one=adapt({...base,slug:'ore-dake-level-up-na-ken-201d6c',mal_id:52299,title_en:'Solo Leveling',episodes_total:12});
const two=adapt({...base,slug:'ore-dake-level-up-na-ken-season-2-arise-from-the-shadow-0f969d',mal_id:58567,
  title_en:'Solo Leveling Season 2: Arise from the Shadow',episodes_total:13});
const flags={},times=new Map(),storage=new Map();
let menu,stamp=0;
const env={
  L:{Utils:{hash:str=>str},Controller:{enabled:()=>({name:'full_start'}),toggle(){}},Select:{show:m=>menu=m}},
  F:{check:c=>({...flags[c.id]}),add:(tag,c)=>(flags[c.id]??={})[tag]=true,remove:(tag,c)=>delete flags[c.id][tag]},
  T:{link:(c,s,n)=>({card:c.id,season:s,episode:n}),view:h=>times.get(h),update:t=>times.set(t.hash,{...t,updated:++stamp})},
  S:{get:(k,v)=>storage.get(k)??v,set:(k,v)=>storage.set(k,v)},
  document:{body:{contains:()=>true}},profile:()=>1,read:()=>null,note(){},setting:()=>true,
  posterChecks:new Map(),refreshPosters(){}
};
const src=read('sync.js');
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
vm.runInNewContext(slice('  var states=','  function statsId(')+slice('  var undoEntry','  function skipWatched(')+
  slice('  function onlySeason(','  function audioMenu(')+slice('  function cardMenu(','  function requestEpisodes('),env);
function open(c){env.cardMenu({c,button:[{}]});}
function select(title){
  const item=menu.items.find(it=>it.title===title);
  assert.ok(item,title+' missing in '+menu.items.map(i=>i.title));
  menu.onSelect(item);
}
function toggle(c,title){
  open(c);select('Позначити сезон…');select(title);select('Підтвердити');
}
open(two);
assert.equal(menu.items[0].title,'✓ Позначити S02E01');
assert(!menu.items.some(i=>i.title==='Весь серіал переглянуто'));
toggle(two,'Сезон 2');
assert.equal(env.summary(two).count,13);
assert.equal(env.status(two),'viewed');
assert.equal(env.summary(one).count,0);
assert.equal(env.status(one),'');
toggle(one,'Сезон 1');
toggle(two,'✓ Сезон 2');
assert.equal(env.summary(one).count,12);
assert.equal(env.status(one),'viewed');
assert.equal(env.summary(two).count,0);
assert.equal(env.status(two),'');
open(two);select('↩ Скасувати останню зміну');
assert.equal(env.summary(two).count,13);
assert.equal(env.status(two),'viewed');
open(two);select('Позначити серію…');select('✓ Сезон 2');select('✓ Серія 1');
assert.equal(menu.title,'Скинути S02E01?');
select('Підтвердити');
assert.equal(env.status(two),'look');
assert.equal(env.summary(two).count,12);
assert.equal(env.summary(one).count,12);
env.T.update({hash:'21'+two.original_name,percent:100});
assert.equal(env.summary(two).count,13);
assert.equal(env.summary({...two,seasons:undefined,episodes_released:4}).all.length,4);
assert.equal(env.summary({...two,episodes_released:0}).all.length,0);
const shared={...two,original_name:one.original_name,original_title:one.original_title};
assert.equal(env.summary(shared).count,12); // Same release keeps scoped marks, excluding the name-only legacy entry.
assert.equal(env.summary({...shared,id:'hua_other',slug:'other-season-2',mal_id:99999}).count,0);
assert.equal(env.displaySeason({...two,source:'tmdb'},1),1);
assert.equal(env.displaySeason({...two,number_of_seasons:2},1),1);
assert.equal(env.seasonHint('Sakamoto Days Part 2'),0);
assert.equal(env.seasonHint('show-2nd-season-513abc'),2);
assert.equal(env.seasonHint('Аніме (3 сезон)'),3);
console.log('OK Solo Leveling: independent marks, status, undo, player numbering and aired limits');
// Remote-only mapping, resetting it, and selecting a missing season.
open(two);select('Зіставлення сезонів…');select('Сезон 2');select('Вибрати сезон');select('Сезон 3');
assert.equal(env.coords(two,1,1).s,3);
open(two);select('Зіставлення сезонів…');select('Сезон 2 → S3E1');select('Повернути локальну нумерацію');
assert.equal(env.summary(two).count,13);
const normal={id:321,name:'Series',original_name:'Series',number_of_seasons:2,source:'tmdb',
  seasons:[0,1,2].map(season_number=>({season_number,episode_count:1}))};
open(normal);select('Зіставлення сезонів…');select('Якщо плеєр не вказує сезон…');select('Сезон 2');
assert.equal(env.playerTimeline(normal,null,1).hash,env.point(normal,2,1).hash);
toggle(normal,'Сезон 1');assert.equal(env.status(normal),'look');
toggle(normal,'Сезон 2');assert.equal(env.status(normal),'viewed');
toggle(normal,'Спецвипуски');toggle(normal,'✓ Спецвипуски');
assert.equal(env.status(normal),'viewed');
assert.equal(env.summary(normal).count,2);

// A TMDB listing may number the 25 episodes continuously. KB also counts a recap.
times.clear();
storage.clear();
const tmSolo={id:127532,source:'tmdb',name:'Solo Leveling',original_name:'Solo Leveling',
  number_of_episodes:25,number_of_seasons:1,seasons:[{season_number:1,episode_count:25}],
  last_episode_to_air:{season_number:1,episode_number:25}};
const kbSolo={id:'kb_301053',kinobaza_id:301053,source:'kbua_channels',name:'Тільки я візьму новий рівень',number_of_seasons:2,number_of_episodes:26};
assert.deepEqual(Array.from(env.summary(kbSolo).rows,r=>r.episodes.length),[12,13]);
assert.deepEqual(Array.from(env.summary(tmSolo).rows,r=>r.episodes.length),[12,13]);
assert.equal(tmSolo.number_of_seasons,1);
assert.equal(env.summary({...tmSolo,id:52}).rows.length,1);
assert.equal(env.releaseCard({...tmSolo,number_of_seasons:3}).number_of_seasons,3);
assert.equal(env.playerTimeline(one,2,1).syncUnknown,true);
assert.equal(env.playerTimeline(two,1,14).syncUnknown,true);
assert.equal(env.playerTimeline(kbSolo,2,14).syncUnknown,true);
assert.equal(env.playerTimeline(tmSolo,2,25).syncUnknown,true);
assert.notEqual(env.playerTimeline(tmSolo,2,13).hash,env.playerTimeline(tmSolo,2,1).hash);
for(const [n,release,s] of [[1,one,1],[12,one,1],[1,two,2],[13,two,2]]){
  const a=env.playerTimeline(release,1,n);
  assert.equal(a.hash,env.playerTimeline(kbSolo,s,n).hash);
  assert.equal(a.hash,env.playerTimeline(tmSolo,1,n+(s===2?12:0)).hash);
}
const old=env.syncHash(JSON.stringify(['tv','mal:58567',1,3]));
env.T.update({hash:old,time:515,duration:1200,percent:43});
assert.equal(env.point(kbSolo,2,3).t.time,515);
env.playerTimeline(tmSolo,1,15).handler(50,600,1200);
assert.equal(env.playerTimeline(two,1,3).time,600);
assert.equal(env.playerTimeline(one,1,3).time,0);
assert.equal(env.playerTimeline(kbSolo,2,3).time,600);
toggle(two,'Сезон 2');
assert.equal(env.summary(kbSolo).count,13);
toggle(kbSolo,'Сезон 1');
assert.equal(env.summary(tmSolo).count,25);
assert.equal(env.summary(one).count,12);
assert.equal(env.status(kbSolo),'viewed');
open(kbSolo);select('↩ Скасувати останню зміну');
assert.equal(env.summary(tmSolo).count,13);
assert.equal(env.summary(one).count,0);
assert.equal(env.summary(two).count,13);
console.log('OK flat TMDB, KB, MAL cross-catalog timeline, marks and undo');

// Mashle has a pending 25th TMDB entry, two released cours and independent Hikka cards.
times.clear();
const mash=env.releaseCard({id:204832,name:'Mashle',source:'tmdb',number_of_seasons:1,number_of_episodes:25,
  last_episode_to_air:{season_number:1,episode_number:24},seasons:[{season_number:1,episode_count:25}]});
const mashKB={...mash,id:'kb_319653',source:'kbua_channels'};
const mashHikka=adapt({...base,slug:'mashle-2nd-season-bd3377',mal_id:55813,title_ua:'Машл - 2 сезон',title_en:'Mashle Season 2',episodes_total:12});
toggle(mashHikka,'Сезон 2');
assert.equal(env.summary(mash).count,12);
assert.equal(env.summary(mashKB).count,12);
assert.equal(env.summary(mash).next.s,1);
toggle(mash,'Сезон 1');
assert.equal(env.summary(mashKB).count,24);
assert.equal(env.status(mash),'viewed');
open(mash);select('↩ Скасувати останню зміну');
assert.equal(env.summary(mash).count,12);
assert.equal(env.summary(mashHikka).count,12);
assert.equal(env.summary(mash).next.s,1);
console.log('OK Mashle: Hikka season, TMDB and KB totals, status and undo');

// Changing the status directly must have the same effect as completing the show.
times.clear();
const drama={id:9301,source:'tmdb',name:'Drama',original_name:'Drama',method:'tv',
  number_of_seasons:3,number_of_episodes:14,
  seasons:[{season_number:0,episode_count:2},{season_number:1,episode_count:6},
           {season_number:2,episode_count:6},{season_number:3,episode_count:2,air_date:'2099-01-01'}],
  last_episode_to_air:{season_number:2,episode_number:4}};
flags[drama.id]={look:true,book:true};
env.playerTimeline(drama,1,1).handler(92,920,1000);
env.playerTimeline(drama,1,2).handler(32,320,1000);
env.setting=k=>k!=='auto'&&k!=='series';
open(drama);select('Переглянуто');
assert.equal(env.status(drama),'viewed');
assert.equal(env.summary(drama).count,10);
assert.equal(env.summary(drama).next,undefined);
assert.equal(env.point(drama,1,1).t.time,920);
assert.equal(env.point(drama,1,2).t.time,1000);
assert.equal(env.point(drama,0,1).done,false);
assert.equal(env.point(drama,2,5).done,false);
assert.equal(env.point(drama,3,1).done,false);
assert.ok(flags[drama.id].book);
open(drama);select('↩ Скасувати останню зміну');
assert.equal(env.status(drama),'look');
assert.equal(env.summary(drama).count,1);
assert.equal(env.point(drama,1,2).t.time,320);
assert.equal(env.point(drama,1,2).t.percent,32);
env.setting=()=>true;
delete flags[two.id];delete flags[one.id];
open(two);select('Переглянуто');
assert.equal(env.summary(two).count,13);
assert.equal(env.summary(one).count,0);
assert.equal(env.summary(tmSolo).count,13);
open(kbSolo);select('Переглянуто');
assert.equal(env.summary(tmSolo).count,25);
assert.equal(env.summary(kbSolo).count,25);
open(kbSolo);select('↩ Скасувати останню зміну');
assert.equal(env.summary(tmSolo).count,13);
const film={id:9302,method:'movie',title:'Film'};
const saved=times.size;
open(film);select('Переглянуто');
assert.equal(env.status(film),'viewed');
assert.equal(times.size,saved);
console.log('OK watched status: 10/10 aired, Hikka release only, KB and TMDB, undo and movies');
