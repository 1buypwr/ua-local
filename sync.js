// Sync 1.0 — Lampa / Siaivo
(function(L){
  'use strict';
  if(window.lampaD1Sync)return;
  window.lampaD1Sync=true;
  var S=L.Storage,T=L.Timeline,F=L.Favorite,A=L.SettingsApi;
  var tags=['history','like','book','wath','look','viewed','scheduled','continued','thrown'];
  var busy=false,applying=false,playing=null,playerProfile=null,dirty=false,scheduled;
  function profile(){
    var a=L.Account&&L.Account.Permit&&L.Account.Permit.account;
    return 'sync_d1_'+(a&&a.profile&&a.profile.id||0);
  }
  function note(t){L.Noty.show('Sync · '+t);}
  function read(k){return JSON.parse(localStorage.getItem(k)||'null');}
  function save(k,d){localStorage.setItem(k,JSON.stringify(d));}
  function setting(key){return !/^(false|0)$/.test(String(S.get('sync_'+key,true)));}
  function allowed(k){return setting(k.indexOf('t:')===0?'progress':k.indexOf('f:history:')===0?'history':'bookmarks');}
  function api(d,path,body){
    return new Promise(function(resolve,reject){
      var xhr=new XMLHttpRequest();
      xhr.open('POST',d.url+'/'+path,true);
      xhr.timeout=18000;
      xhr.setRequestHeader('Content-Type','application/json');
      if(d.token)xhr.setRequestHeader('Authorization','Bearer '+d.token);
      xhr.onload=function(){
        if(xhr.status!==200)return reject(Error(xhr.status===401?'пристрій відключено':xhr.status===403?'код недійсний або прострочений':'HTTP '+xhr.status));
        try{resolve(JSON.parse(xhr.responseText));}catch(e){reject(Error('помилка відповіді сервера'));}
      };
      xhr.onerror=xhr.ontimeout=function(){reject(Error('перевірте адресу сервера та мережу'));};
      xhr.send(JSON.stringify(body));
    });
  }
  function queue(d,r){
    if(r&&Number.isSafeInteger(r.updated)&&r.updated>0&&r.updated<=Date.now()+300000&&allowed(r.key)&&(!d.pending[r.key]||d.pending[r.key].updated<r.updated))d.pending[r.key]=r;
  }
  function position(hash,t,stamp){
    if(!/^-?\d{1,20}$/.test(hash)||!+hash||!t||!(t.duration>0&&t.duration<1e8)||!isFinite(t.time))return;
    var time=Math.max(0,Math.min(t.duration,+t.time));
    var r={key:'t:'+hash,time:Math.round(time),duration:Math.round(t.duration),
      percent:Math.min(100,Math.max(0,+t.percent||time*100/t.duration)),updated:stamp};
    if(typeof t.card==='string'&&t.card.length<200)r.card=t.card;
    ['season','episode'].forEach(function(k){if(t[k]!=null&&isFinite(t[k]))r[k]=+t[k];});
    return r;
  }
  function favorite(tag,c,stamp){
    if(tags.indexOf(tag)<0||!c||c.id==null||!/^[-\w.]{1,100}$/.test(c.id))return;
    var card={};
    'id source title name original_title original_name release_date first_air_date poster_path backdrop_path vote_average media_type method imdb_id slug kinobaza_id themoviedb_id year'.split(' ').forEach(function(k){
      if(typeof c[k]==='string')card[k]=c[k].slice(0,180);
      else if(typeof c[k]==='number')card[k]=c[k];
    });
    var key=['f',tag,String(c.source||'tmdb').slice(0,40),c.name?'tv':'movie',c.id].join(':');
    if(JSON.stringify(card).length<5400)return {key:key,card:card,updated:stamp};
  }
  function collect(d){
    if(T&&T.filename&&setting('progress')){
      var all=S.get(T.filename(),{})||{};
      Object.keys(all).forEach(function(h){
        var t=all[h];if(t)queue(d,position(h,t,+t.updated||1));
      });
    }
    if(F&&F.full)(F.full().card||[]).slice().reverse().forEach(function(c){
      var flags=F.check(c)||{};
      tags.forEach(function(tag){if(flags[tag])queue(d,favorite(tag,c,1));});
    });
  }
  function apply(r,d){
    if(!allowed(r.key)||d.pending[r.key]&&d.pending[r.key].updated>r.updated)return;
    if(r.key.indexOf('t:')===0){
      var h=r.key.slice(2);
      if(!T||!T.update||!/^[-]?\d+$/.test(h))return;
      if(playing&&String(playing.hash)===h)return;
      var current=T.view(h);
      if(current&&current.updated>=r.updated)return;
      T.update(Object.assign({},r,{hash:h,received:true}));
    }else{
      var tag=r.key.split(':')[1],c=r.card;
      if(F&&favorite(tag,c,1)&&!F.check(c)[tag])F.add(tag,c);
    }
  }
  function later(){
    if(scheduled)return;
    scheduled=setTimeout(function(){scheduled=null;sync(false);},1500);
  }
  function enqueue(r){
    if(applying||!r||!allowed(r.key))return;
    var k=profile(),d=read(k);if(!d)return;
    try{queue(d,r);save(k,d);later();}
    catch(e){note('не вдалося зберегти чергу · перевірте вільне місце');}
  }
  async function sync(manual,restore){
    var k=profile(),d=read(k);
    if(!d||busy){if(manual)note(busy?'обмін триває':'спочатку підключіть Telegram');return;}
    busy=true;
    try{
      if(manual||restore){
        d.cursor=0;
        if(!restore)collect(d);
        save(k,d);
      }
      var count=0,more=true;
      while(more){
        var batch=Object.keys(d.pending).filter(allowed).slice(0,30).map(function(key){return d.pending[key];});
        var page=await api(d,'sync',{cursor:d.cursor,items:batch});
        var latest=read(k);
        if(k!==profile()||!latest||latest.token!==d.token)return;
        d=latest;
        batch.forEach(function(r){if(d.pending[r.key]&&d.pending[r.key].updated===r.updated)delete d.pending[r.key];});
        applying=true;
        try{page.items.forEach(function(r){apply(r,d);});}finally{applying=false;}
        count+=page.items.length;
        d.cursor=page.cursor;d.last=Date.now();d.error='';save(k,d);
        more=page.more||Object.keys(d.pending).some(allowed);
      }
      if(manual)note('обмін завершено · отримано '+count);
    }catch(e){
      var now=read(k);
      if(now&&now.token===d.token){now.error=e.message;try{save(k,now);}catch(ignore){}}
      if(manual)note(e.message);
    }finally{busy=false;}
  }
  function follow(obj,event,fn){if(obj&&obj.listener)obj.listener.follow(event,fn);}
  function flush(){
    if(playerProfile!==profile()||!playing||!dirty||playing.stop_recording||playing.waiting_for_user)return;
    enqueue(position(playing.hash,playing,Date.now()));dirty=false;
    sync(false);
  }
  follow(L.Player,'start',function(e){flush();playing=e&&e.timeline;playerProfile=profile();dirty=false;});
  follow(L.PlayerVideo,'timeupdate',function(e){
    if(playing&&e.duration&&e.current>0&&!playing.waiting_for_user)dirty=true;
  });
  follow(L.PlayerVideo,'pause',flush);
  follow(L.Player,'destroy',function(){flush();playing=null;dirty=false;});
  follow(T,'update',function(e){
    var p=e&&e.data;
    if(playing&&playerProfile!==profile())return;
    if(p&&p.road)enqueue(position(p.hash,p.road,+p.road.updated||Date.now()));
  });
  ['add','added'].forEach(function(type){follow(F,type,function(e){
    if(e)enqueue(favorite(e.where,e.card,Date.now()));
  });});
  window.addEventListener('pagehide',flush);
  setInterval(function(){if(dirty)flush();else if(read(profile())&&Object.keys(read(profile()).pending).some(allowed))sync(false);},30000);
  function pair(){
    var k=profile(),url=String(S.get('sync_server','')).trim().replace(/\/+$/,'');
    if(read(k))return note('спершу відключіть цей пристрій');
    if(!/^https:\/\/[a-z0-9.-]+$/i.test(url))return note('вкажіть HTTPS-адресу Worker');
    var prev=L.Controller.enabled().name;
    L.Input.edit({title:'Код із Telegram /pair',layout:'nums',value:'',free:true,nosave:true},async function(value){
      L.Controller.toggle(prev);
      if(!value||profile()!==k)return;
      try{
        var d=await api({url:url},'pair',{code:String(value).trim()});
        if(!/^[a-f0-9]{64}$/.test(d.token)||read(k))throw Error('помилка прив’язки');
        save(k,{url:url,id:d.id,token:d.token,pending:{},cursor:0});
        note('пристрій №'+d.id+' підключено');
        if(profile()===k)sync(true);
      }catch(e){note(e.message);}
    });
  }
  A.addComponent({component:'sync_d1',name:'Sync',icon:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 5h13V2l6 5-6 5V9H3zm18 10H8v-3l-6 5 6 5v-3h13z"/></svg>'});
  function param(key,name,type,fn,description){
    A.addParam({component:'sync_d1',param:{name:'sync_'+key,type:type,default:type==='trigger'?true:'',values:''},
      field:{name:name,description:description||''},onChange:fn||function(){}});
  }
  param('server','Адреса Worker','input',null,'https://…workers.dev');
  param('progress','Позиція перегляду','trigger');
  param('history','Історія','trigger');
  param('bookmarks','Закладки','trigger');
  param('startup','Синхронізація при запуску','trigger');
  param('pair','Підключити Telegram','button',pair,'Надішліть боту /pair. Після прив’язки почнеться обмін увімкненими даними.');
  param('status','Статус','button',function(){
    var d=read(profile());note(!d?'не підключено':'№'+d.id+' · '+(d.error||(d.last?new Date(d.last).toLocaleString():'очікування')));
  });
  param('now','Синхронізувати зараз','button',function(){sync(true);});
  param('restore','Повторно отримати дані','button',function(){sync(true,true);});
  param('logout','Відключити пристрій','button',async function(){
    var k=profile(),d=read(k);if(!d)return note('не підключено');
    try{await api(d,'logout',{});}catch(e){note('перевірте /devices і відкличте №'+d.id+' через /revoke');}
    localStorage.removeItem(k);note('локальну прив’язку видалено');
  });
  setInterval(function(){
    if(!playing&&setting('background')&&read(profile()))sync(false);
  },300000);
  param('background','Отримувати зміни кожні 5 хвилин','trigger',null,'Поки програвач закритий');
  if(setting('startup'))setTimeout(function(){sync(false);},4000);
})(Lampa);
