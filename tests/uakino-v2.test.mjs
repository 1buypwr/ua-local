// No HTTP requests, credentials, browser or Android package required.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const code = readFileSync(new URL('../UAKino_v2.js', import.meta.url), 'utf8');
assert.equal(code,readFileSync(new URL('../u.js',import.meta.url),'utf8'),'Short URL must serve the same plugin');
const store = new Map(), opened = [], hooks = [];
const window = {
  Lampa: {
    Listener: { follow: (type, fn) => hooks.push([type, fn]) },
    Account: { Permit: { profile: {id: 4} } },
    Storage: { get: (k, d) => store.get(k) ?? d, set: (k, v) => store.set(k, v) }
  },
  AndroidJS: { openTorrentLink: (...args) => {opened.push(args); return true;} },
  $: () => {}, getComputedStyle: e => e.style
};
const env = { window, URL };
vm.runInNewContext(code.replace("    L.Listener.follow('activity'",
  "    w.test={site,hostname,launch,identity,exact,pageURL,searchURL,bindings,issue,second,matches,distinguish,movieEvidence,sibling,linkedSeason,checkSeason,filmDetails};\n    L.Listener.follow('activity'"), env);
vm.runInNewContext(code, env);
assert.deepEqual(hooks.map(([k])=>k), ['activity','full']);
assert.equal(window.uaLocalLoaded, undefined);
assert.equal(opened.length, 0);
const { site, hostname, launch, identity, exact, pageURL, searchURL, bindings, issue, second } = window.test;
assert.equal(window.UAKinoV2.version,'2.2.2');
assert.equal(site(),'uakino.top');
assert.equal(hostname(' HTTPS://UAKINO.TOP/ua/ '),'uakino.top');
assert.equal(hostname('mirror.example.org'),'mirror.example.org');
for (const bad of ['https://user@some.org','http://uakino.top','my.domain:8080',
  '127.0.0.1','localhost','host.local','domain.org/test','domain.org?q','a.b#frag','https://bad..domain'])
  assert.equal(hostname(bad),'');
assert.equal(searchURL('mirror.example.org','Title'),'');
store.set('ukv2_site','mirror.example.org');
assert.equal(searchURL(site(),'Title'),'https://mirror.example.org/search/Title/');
assert.equal(pageURL('/filmy/42-test.html',site()),'https://mirror.example.org/filmy/42-test.html');
store.delete('ukv2_site');
assert.equal(pageURL('https://mirror.example.org/filmy/42-test.html'),'');
assert.doesNotMatch(code,/openBrowser|window\.open|location\.href|browser_fallback_url/);
const filmURL='https://uakino.best/filmy/genre-action/25-avatar.html';
const tvURL='https://uakino.top/seriesss/detective_series/29213-venzdei-2-sezon.html';
assert.equal(pageURL(filmURL+'?utm=example#fragment'),filmURL);
assert.equal(pageURL(new URL(filmURL).pathname,'uakino.best'),filmURL);
assert.equal(pageURL(tvURL,'uakino.best'),'');
for (const url of [
  'intent://uakino.best/#Intent;scheme=https;end','javascript:void(0)',
  'https://uakino.best.evil.invalid/filmy/25-a.html','https://uakino.best@evil.invalid/filmy/25-a.html',
  'https://uakino.best/news/25-avatar.html','https://uakino.best/filmy/../25-avatar.html',
  'https://uakino.best/filmy/25-x%2ffake.html','https://uakino.best/filmy/25-x;.html',
  'https://uakino.top/filmy/0-foo.html','https://uakino.top/filmy/2147483648-test.html',
  'http://uakino.top/filmy/25-x.html','//uakino.best/filmy/25-x.html'
]) {
  assert.equal(pageURL(url),'');
  launch(url);
}
assert.equal(searchURL('evil.invalid','title'),'');
assert.equal(searchURL('uakino.best','..'),'');
const search=searchURL('uakino.best',"Хто вбив Беккі?");
assert.equal(search,'https://uakino.best/search/'+encodeURIComponent('Хто вбив Беккі?')+'/');
launch(filmURL+'?x=private'); launch(tvURL); launch(search);
assert.deepEqual(opened,[['magnet-ualink://movie/25','{}'],['magnet-ualink://movie/29213','{}']]);
// Mirror the MIME decision in Lampaf Lite 1.8.7 (343).
for (const [uri] of opened) {
  const mime = uri.startsWith('magnet') ? null : 'application/x-bittorrent';
  assert.equal(mime,null);
  assert.equal(new URL(uri).protocol,'magnet-ualink:');
  assert.notEqual(new URL(uri).protocol,'magnet:');
}
window.AndroidJS={};
assert.ok(launch(filmURL));
window.AndroidJS.openTorrentLink=()=>false;
assert.ok(launch(filmURL));
window.AndroidJS.openTorrentLink=()=>{throw Error('Missing activity')};
assert.ok(launch(filmURL));
assert.equal(issue(200,'<title>Just a moment...</title>').hold,true);
assert.equal(issue(403).hold,true);
assert.equal(issue(429).hold,true);
assert.equal(issue(200,'<html></html>'),null);

const card = identity({source:'tmdb',title:'Аватар',original_title:'Avatar',id:77,release_date:'2009-12-16'},'');
const film = {title:'Аватар',year:2009,series:false,url:filmURL};
assert.equal(exact([film],card),film);
assert.equal(exact([film,{...film,url:tvURL}],card),null);
assert.equal(exact([{...film,year:2022}],card),null);
assert.equal(exact([{...film,series:true,season:1}],card),null);
assert.equal(exact([film],{...card,year:null}),null);

const series={source:'tmdb',id:77,name:'Венздей',media_type:'tv',first_air_date:'2022-11-23',
    seasons:[{season_number:2,air_date:'2025-08-06'}]};
const first=identity(series,'1'), next=identity(series,'2');
const item={title:'Венздей',series:true,season:2,year:2025,url:tvURL};
assert.equal(exact([item],next),item);
assert.equal(exact([item],first),null);
assert.equal(exact([{...item,season:1}],next),null);
assert.equal(exact([item],identity(series,'0')),null);
const anime=identity({source:'hikka_ua',id:'hua_2',name:'Монолог травниці - 2 сезон',method:'tv',
  first_air_date:'2025-01-10',seasons:[{season_number:1,name:'Сезон 2'}]},'1');
assert.equal(anime.season,2);
assert.equal(anime.titles[0],'Монолог травниці');
assert.ok(exact([{...item,title:anime.titles[0]}],anime));
bindings(next.key,tvURL);
assert.equal(bindings(next.key),tvURL);
for(const other of [first,card,anime,identity({...series,source:'kinobaza'},'2')])
  assert.equal(bindings(other.key),'');
window.Lampa.Account.Permit.profile.id=5;
assert.equal(bindings(next.key),'');
window.Lampa.Account.Permit.profile.id=4;
bindings(next.key,'');
assert.equal(bindings(next.key),'');

// Late UA Local injection and the hidden play button must not displace the action.
let reflow, disconnected=false;
window.MutationObserver=class {
  constructor(fn){reflow=fn}
  observe(){}
  disconnect(){disconnected=true;}
};
const bar={ children:[], insertBefore(node,anchor){
  const a=this.children;
  a.splice(a.indexOf(node),1);
  a.splice(anchor?a.indexOf(anchor):a.length,0,node);
}};
function button(hidden=false){
  const b={parentNode:bar,hidden,style:{},classList:{contains:c=>c==='full-start__button'},
    getAttribute:()=>null,get nextSibling(){return bar.children[bar.children.indexOf(b)+1]},
    get nextElementSibling(){return this.nextSibling}};
  return b;
}
const play=button(true),bookmark=button(),more=button(),action=button(),local=button();
bar.children=[play,bookmark,more,action];
const stop=second(bar,action);
assert.equal(bookmark.nextSibling,action);
bar.children.unshift(local);
reflow([{target:bar,type:'childList'}]);
assert.equal(local.nextSibling,action);
stop();
assert.ok(disconnected);
console.log('UAKino v2 · Android links, second button, profiles, seasons and blocking responses OK');

// Same local and original title and year. Neither order nor rating identifies the film.
const {matches,distinguish,movieEvidence,sibling,linkedSeason,checkSeason,filmDetails}=window.test;
const odyssey=identity({title:'Одіссея 2026',method:'movie',original_title:'The Odyssey',release_date:'2026-07-15'},'');
assert.deepEqual([...odyssey.titles],['Одіссея','The Odyssey']);
assert.equal(identity({title:'Blade Runner 2049',release_date:'2017-10-06'},'').titles[0],'Blade Runner 2049');
assert.equal(identity({title:'Одіссея (2026)',method:'movie'},'').year,2026);
const od1={url:'https://uakino.top/filmy/genre_adventure/33715-odisseja.html',title:'Одіссея',year:2026,series:false,cast:'Метт Деймон, Том Голланд',minutes:172};
const od2={...od1,url:'https://uakino.top/filmy/genre-action/35817-odisseia.html',cast:'Myrom Kingery, Morgan Flanagan',minutes:86};
const pair=matches([od2,{...od1,year:1997},od1,{...od2,title:'Одіссея капітана Блада'}],odyssey);
assert.equal(pair.length,2);
assert.equal(exact(pair,odyssey),null);
assert.equal(distinguish(pair,movieEvidence({runtime:171})),od1);
assert.equal(distinguish([od1,od2],movieEvidence({runtime:'86'})),od2);
assert.equal(distinguish(pair,movieEvidence({vote_average:8.4})),null);
assert.equal(distinguish(pair,movieEvidence({credits:{cast:[{name:'Том Голланд'},{name:'Метт Деймон'}]}})),od1);
assert.equal(distinguish(pair,movieEvidence({runtime:86,actors:od1.cast})),null);
assert.equal(distinguish([od1,{...od2,minutes:170}],movieEvidence({runtime:172})),null);
assert.equal(distinguish([od1,{...od2,minutes:null}],movieEvidence({runtime:172})),null);
assert.equal(distinguish([{...od1,imdb:'tt33764258'},od2],movieEvidence({external_ids:{imdb_id:'tt33764258'}})).url,od1.url);
// DOM doubles expose only fields on a detail page that the plugin reads.
function details(name,year,time,links=[]){
  const node=textContent=>({textContent});
  const page={textContent:'Тривалість: '+time,querySelector:s=>s==='h1'?node(name):s.includes('find/year')?node(year):null,
    querySelectorAll:s=>s==='a[href]'?links.map(([textContent,href])=>({textContent,getAttribute:()=>href})):[]};
  return {querySelector:s=>s==='#dle-content'?page:null};
}
assert.equal(filmDetails(details('Одіссея','2026','2 год 52 хв'),od1.url,od1).minutes,172);
assert.equal(filmDetails(details('Одіссея','2026','86 хв'),od2.url,od2).minutes,86);
assert.equal(filmDetails(details('Одіссея','1997','86 хв'),od2.url,od2),null);
assert.equal(filmDetails(details('Інший фільм','2026','86 хв'),od2.url,od2),null);

const dex={name:'Декстер',original_name:'Dexter',media_type:'tv',first_air_date:'2006-10-01',last_air_date:'2013-09-22'};
const d1=identity(dex,'1'),d8=identity(dex,'8');
const u1='https://uakino.top/seriesss/detective_series/5613-dekster-1-sezon.html';
const eight={title:'Декстер',series:true,year:2013,season:8,url:'https://uakino.top/seriesss/detective_series/5620-dekster-8-sezon.html'};
const revival={...eight,title:'Декстер: Воскресіння',year:2025,season:1,url:'https://uakino.top/seriesss/drama_series/28735-dekster-voskresinnia-1-sezon.html'};
assert.equal(identity({...dex,name:'Декстер S08'},'').season,8);
assert.equal(exact([eight,revival],d8),eight);
assert.equal(exact([eight,revival],d1),null);
assert.equal(exact([{...eight,year:2025}],d8),null);
assert.equal(exact([eight],identity({...dex,seasons:[{season_number:8,air_date:'2012-12-20'}]},'8')),null);
assert.equal(sibling([revival,eight],d1),eight);
assert.equal(sibling([revival],d1),null);
assert.equal(sibling([eight],identity(dex,'0')),null);
const ignored=[['1 сезон',revival.url],['1 сезон',u1.replace('uakino.top','evil.example')],['2 сезон',u1]];
const links=rows=>linkedSeason(details('Декстер 8 сезон','2013','',rows),eight,d1);
assert.equal(links(ignored),'');
assert.equal(links([...ignored,['1 сезон',new URL(u1).pathname]]),u1);
assert.equal(links([['1 сезон',u1],['1 сезон',u1.replace('5613','9876')]]),'');
assert.equal(checkSeason(details('Декстер 1 сезон','2006',''),u1,d1),true);
assert.equal(checkSeason(details('Декстер 1 сезон','2025',''),u1,d1),false);
assert.equal(checkSeason(details('Декстер 2 сезон','2006',''),u1,d1),false);
assert.equal(checkSeason(details('Декстер: Воскресіння 1 сезон','2006',''),u1,d1),false);
console.log('OK · ambiguous films, IMDb, cast, duration and linked seasons with same-origin checks');
