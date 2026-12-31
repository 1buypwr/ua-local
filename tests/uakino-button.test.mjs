// Offline Lampa UI double. No browser, network, packages or external modules.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
let current, selected='1', observer, timer=0;
const tasks=new Map();
const bar={children:[],contains:b=>b===current};
const actions={length:1,0:bar,first(){return this},append(b){current=b;bar.children=[b];}};
const root={0:{},find:s=>s===bar||s.includes('__buttons')?actions:{attr:()=>selected}};
function button(){
  const events={},attrs={},css={};
  return {
    get 0(){return this},find:()=>({text:v=>attrs.label=v}),parentNode:bar,getClientRects:()=>[1],
    attr(a){if(typeof a==='string')return attrs[a];Object.assign(attrs,a);return this;},
    style:{setProperty:(k,v)=>css[k]=v,removeProperty:k=>delete css[k]},
    css, toggleClass(){return this},on(ev,cb){for(const k of ev.split(' '))events[k]=cb},
    trigger(ev){events[ev]()},off(){return this},remove(){bar.children=[];current=null}
  };
}
function $(arg){
  if(arg===root||arg==='#card')return root;
  if(arg==='.ukv2-button')return current;
  if(arg==='.ual-seasons button')return {attr(k,v){selected=String(v);observer()}};
  return button();
}
const document={body:{contains:e=>current===e},addEventListener(){},removeEventListener(){},
  createElement(tag){
    assert.equal(tag,'template');
    return {set innerHTML(html){
      const title=html.match(/<h1>([^<]*)<\/h1>/);
      if(title){
        const year=html.match(/<time>(\d{4})<\/time>/)[1];
        const links=[...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)];
        const root={textContent:html,querySelector:q=>q==='h1'?{textContent:title[1]}:q.includes('find/year')?{textContent:year}:null,
          querySelectorAll:q=>q==='a[href]'?links.map(([,url,textContent])=>({textContent,getAttribute:()=>url})):[]};
        this.content={querySelector:q=>q==='#dle-content'?root:null};
        return;
      }
      const rows=[...html.matchAll(/<div class="movie-item short-item">(?:<div class="full-season">([^<]*)<\/div>)?<a class="movie-title" href="([^"]+)">([^<]*)<\/a><a href="[^"]+">(\d+)<\/a>/g)];
      const list=rows.map(([,season,href,textContent,year])=>({
        textContent, getAttribute:()=>href, closest:()=>({querySelectorAll:()=>[],querySelector:q=>{
          if(q.includes('find/year'))return {textContent:year};
          if(q==='.full-season'&&season)return {textContent:season};
        }})
      }));
      this.content={querySelector:()=>html.includes('id="dle-content"')?{querySelectorAll:()=>list,querySelector:()=>null}:null};
    }};
  }
};
const window={$,addEventListener(){},removeEventListener(){},navigator:{userAgent:'Android'},
  MutationObserver:class{
    constructor(cb){this.cb=cb}
    observe(el){if(el===root[0])observer=this.cb}
    disconnect(){}
  }
};
const context={window,document,URL,Date:{now:()=>now},
  setTimeout(fn,ms){tasks.set(++timer,{fn,ms});return timer;},
  clearTimeout(n){tasks.delete(n);}
};

const hooks={},pending=[],opened=[],notes=[],menus=[],store={};

const owner={render:()=>$('#card')};
const test={hooks,pending,opened,notes,menus,store,owner};
let now=10000;
test.press=(event='hover:enter')=>{now+=1000;$('.ukv2-button').trigger(event);};
test.mount=movie=>{hooks.activity({type:'destroy',activity:owner}); hooks.full({type:'complite',object:{activity:owner},data:{movie}})};
test.select=title=>{let m=menus.at(-1);m.onSelect(m.items.find(i=>i.title===title))};
window.Lampa={
  Storage:{get:(k,d)=>store[k]??d,set:(k,v)=>store[k]=v},
  Activity:{active:()=>({activity:owner})},
  Listener:{follow:(ev,fn)=>hooks[ev]=fn},Controller:{enabled:()=>({name:'full_start'}),toggle(){}},
  Select:{show:o=>menus.push(o)}, Noty:{show:msg=>notes.push(msg)},
  Input:{edit:(o,cb)=>test.edit=cb},
  Reguest:class {
    timeout(t){if(t!==10000)throw Error('deadline')}
    native(url,ok,fail,post,opts){if(opts.dataType!=='text')throw Error('wrong type');pending.push({url,ok,fail});}
    clear(){test.cleared=true;}
  }
};
window.AndroidJS={openTorrentLink:(uri,json)=>{opened.push([uri,json]);return true}};

vm.runInNewContext(readFileSync(new URL('../UAKino_v2.js',import.meta.url),'utf8'),context);
function mount(movie) {
  test.mount(movie);
  for (const [id,t] of tasks) if(!t.ms){tasks.delete(id);t.fn()}
  assert.ok(current);
}
function state(kind,col){
  assert.equal(current.attr('data-ukv2-state'),kind);
  assert.equal(current.attr('label'),kind==='searching'?'Пошук…':'UAKino');
  if(col)assert.equal(current.css.background,col);
}
const green=()=>state('found','#14763d'),red=()=>state('error','#b52334');

const html=(content)=>'<div id="dle-content"><div class="clearfix">'+content+'</div></div>';
const article=(id=25,name='Аватар',year=2009,season='')=>'<div class="movie-item short-item">'+(season?'<div class="full-season">'+season+' сезон / 1-3 серія</div>':'')+'<a class="movie-title" href="/'+(season?'seriesss/drama_series/':'filmy/genre-action/')+id+'-avatar.html">'+name+'</a><a href="/find/year/'+year+'/">'+year+'</a></div>';
const result=body=>test.pending.shift().ok(body);
const press=()=>test.press();
const fail=code=>test.pending.shift().fail({status:code});
const film={id:100,title:'Аватар',release_date:'2009-12-15',method:'movie'};
mount(film);state('idle');
assert.equal(test.pending.length,0);
test.press();$('.ukv2-button').trigger('click');
state('searching');assert.equal(test.pending.length,1);
assert.equal(test.pending[0].url,'https://uakino.top/search/'+encodeURIComponent('Аватар')+'/');
result(html(article(33170,'Аватар: Вогонь і Попіл',2025)+article()+article(456,'Аватар',2022)+article(777,'Аватар',2009,'1')));
green();
assert.deepEqual(test.opened,[['magnet-ualink://movie/25','{}']]);
press();result(html(''));red();
press();result(html(article()+article(123)));red();
press();result('<html>Wrong format</html>');red();
press();fail(0);red();
press();fail(403);red();press();red();
assert.deepEqual([test.opened.length,test.pending.length,test.menus.length],[1,0,0]);
console.log('OK · no initial request, one per press, match, colors, ambiguous, blocked, malformed, network and no popups');
test.press('hover:long');test.select('Сайт для пошуку');test.select('Ввести адресу');test.edit('https://bad.example.org/foo');
assert.equal(test.store.ukv2_site,undefined);
test.select('Ввести адресу');test.edit('https://mirror.example.org/');
state('idle');
press();assert.equal(test.pending[0].url.split('/')[2],'mirror.example.org');
result(html(article()));green();
test.press('hover:long');test.select('Сайт для пошуку');test.select('uakino.top');
mount({...film,original_title:'Avatar'});press();result(html(''));
assert.equal(test.pending[0].url,'https://uakino.top/search/Avatar/');
result(html(article()));green();
console.log('OK · manual source entry, rejected unsafe input, preset, persistence and second title');
mount({id:77,name:'Венздей',media_type:'tv',first_air_date:'2022-01-01',seasons:[{season_number:2,air_date:'2025-08-06'}]});
press();$('.ual-seasons button').attr('data-season',2);
result(html(article(35,'Венздей',2022,1)));state('idle');
assert.equal(test.opened.length,3);
press();result(html(article(29213,'Венздей',2025,2)));green();
assert.equal(test.opened.at(-1)[0],'magnet-ualink://movie/29213');
$('.ual-seasons button').attr('data-season',1);state('idle');
press();test.hooks.activity({type:'archive',activity:test.owner});
result(html(article(35,'Венздей',2022,1)));state('idle');
assert.equal(test.opened.length,4);
mount(film);press();result('<title>Just a moment...</title>');red();
mount(film);press();press();result(html(article()));state('idle');
mount(film);
press();
const timeout=[...tasks.values()].find(t=>t.ms===12000);
timeout.fn(); red();
result(html(article())); red();
assert.equal(test.opened.length,4);
test.press('hover:long');
assert.equal(test.menus.at(-1).title,'UAKino 2.2.2 · uakino.top');
test.select('Перевірити UAKino Link 1.1');
assert.equal(test.opened.length,5);
assert.deepEqual(test.opened.at(-1),['magnet-ualink://movie/25','{}']);
assert.equal(test.pending.length,0);
red(); // Testing the launcher must not change the previous search status.
console.log('OK · launcher check uses ID 25, no search and no color change');
// Model both stages of the live search without contacting the site.
const movie2026={...film,title:'Одіссея (2026)',original_title:'The Odyssey',release_date:'2026-07-15',runtime:172};
const films=html(article(35817,'Одіссея',2026)+article(33715,'Одіссея',2026)+article(5969,'Одіссея',1997));
const details=(title,year,extra)=>html('<h1>'+title+'</h1><time>'+year+'</time>'+extra);
mount(movie2026);press();
assert.equal(decodeURIComponent(test.pending[0].url),'https://uakino.top/search/Одіссея/');
result(films);state('searching');
assert.match(test.pending[0].url,/35817-/);
result(details('Одіссея',2026,'Тривалість: 1 год 26 хв'));
assert.match(test.pending[0].url,/33715-/);
result(details('Одіссея',2026,'Тривалість: 2 год 52 хв'));green();
assert.deepEqual(test.opened.at(-1),['magnet-ualink://movie/33715','{}']);
press();result(films);press();result(details('Одіссея',2026,'Тривалість: 1 год 26 хв'));state('idle');
assert.equal(test.pending.length,0);
mount({...movie2026,runtime:0});press();result(films);red();
assert.equal(test.opened.length,6);
const seriesCard={id:205,first_air_date:'2006-10-01',name:'Декстер',media_type:'tv',original_name:'Dexter'};
const episodes=html(article(28735,'Декстер: Воскресіння',2025,1)+article(5620,'Декстер',2013,8).replace('avatar','dekster-8-sezon'));
const seasonIndex=details('Декстер 8 сезон',2013,'<a href="/seriesss/detective_series/5613-dekster-1-sezon.html">1 сезон</a>');
mount(seriesCard);press();result(episodes);assert.match(test.pending[0].url,/5620-/);
result(seasonIndex);assert.match(test.pending[0].url,/5613-/);
result(details('Декстер 1 сезон',2006,''));green();
assert.deepEqual(test.opened.at(-1),['magnet-ualink://movie/5613','{}']);
press();result(episodes);result(seasonIndex);$('.ual-seasons button').attr('data-season',8);
result(details('Декстер 1 сезон',2006,''));state('idle');assert.equal(test.opened.length,7);
press();result(episodes);green();
assert.deepEqual(test.opened.at(-1),['magnet-ualink://movie/5620','{}']);
assert.equal(test.pending.length,0);
console.log('OK · same-year film check and season list, cancellation and exact Android IDs');
mount(film);
window.AndroidJS.openTorrentLink=()=>{throw Error('missing')};
press();result(html(article()));red();
assert.match(test.notes.at(-1),/передати номер/);

console.log('OK · season switch/ID, archive, Cloudflare, cancel and independent launch errors');
