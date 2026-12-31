// No HTTP requests, credentials, browser or Android package required.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const code = readFileSync(new URL('../UAKino_v2.js', import.meta.url), 'utf8');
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
  "    w.test={site,hostname,launch,identity,exact,pageURL,searchURL,bindings,issue,second};\n    L.Listener.follow('activity'"), env);
vm.runInNewContext(code, env);
assert.deepEqual(hooks.map(([k])=>k), ['activity','full']);
assert.equal(window.uaLocalLoaded, undefined);
assert.equal(opened.length, 0);
const { site, hostname, launch, identity, exact, pageURL, searchURL, bindings, issue, second } = window.test;
assert.equal(window.UAKinoV2.version,'2.2.1');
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
