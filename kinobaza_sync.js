// Кінобаза Direct Sync 3.0 • обмін через акаунт Кінобази
(function(L){
  'use strict';
  function init(){
    if(window.kbdSync || !window.KBDirect) return;
    window.kbdSync = true;
    var kb=window.KBDirect, F=L.Favorite, S=L.Storage, busy=false, timer;
    function read(owner){return S.get(owner+'_sync',{auto:false,history:false,done:{}});}
    function save(owner,state){S.set(owner+'_sync',state);}
    function toggle(key,label){
      var owner=kb.owner();
      if(!owner) return kb.notify('Спочатку увійдіть у Кінобазу');
      var state=read(owner);
      state[key]=!state[key];
      save(owner,state);
      kb.notify(label+' • '+(state[key]?'увімкнено':'вимкнено'));
      if(key==='both' && state.both) both(false);
      else if(state.auto) schedule();
    }
    var calls=[], cooldown=0;
    async function before(owner){
      guard(owner);
      var now=Date.now();
      if(now<cooldown) throw Error('HTTP 429');
      calls=calls.filter(function(t){return now-t<61000;});
      if(calls.length>=45){
        kb.notify('Пауза до хвилини через ліміт Кінобази. Обмін продовжиться автоматично.');
        await new Promise(function(next){setTimeout(next,61000-(now-calls[0]));});
        guard(owner);
        calls.shift();
      }
      calls.push(Date.now());
    }
    function report(stage,e){
      var code=e && e.message;
      if(code==='HTTP 429') cooldown=Date.now()+61000;
      var reasons={'HTTP 401':'401 • увійдіть повторно','HTTP 403':'403 • доступ заборонено',
        'HTTP 429':'429 • повторіть за дві хвилини',session:'профіль змінився',credentials:'увійдіть повторно',
        invalid:'некоректний ідентифікатор',android:'помилка мережевого модуля Android',
        version:'оновіть обидва плагіни та Lampa',timeout:'час очікування вичерпано',
        API:'неочікувана відповідь API',lists:'невідомий формат списку',episodes:'невідомий формат серій'};
      var reason=reasons[code] || (/^HTTP [0-9]{3}$/.test(code)?code:
        e.name==='SyntaxError'?'сервер повернув не JSON':e.name==='AbortError'?'час очікування вичерпано':
        e.name==='QuotaExceededError'?'сховище Lampa заповнено':e.name==='TypeError'?'помилка даних або мережі':'помилка обробки');
      kb.notify('Зупинено • '+stage+' • '+reason);
    }
    function schedule(){
      if(busy) return;
      clearTimeout(timer);
      timer=setTimeout(function(){run(false);},2000);
    }
    async function run(manual){
      var owner=kb.owner();
      if(!owner) return manual && kb.notify('Спочатку увійдіть у Кінобазу');
      if(busy || draining) return manual && kb.notify('Синхронізація триває');
      var state=read(owner);
      if(!manual && (!state.auto || state.both)) return;
      busy=true;
      var sent=0, skipped=0, failed=false, stage='читання Lampa';
      try {
        var full=F.full(), cards=(full.card || []).slice();
        var pos=0;
        for(var c of cards){
          pos++;if(manual) step(owner,'Експорт • '+pos+'/'+cards.length);
          if(owner!==kb.owner()) return;
          var flags=F.check(c) || {};
          var lists=[];
          if(flags.book || flags.wath) lists.push('watchlist');
          if(flags.like) lists.push('favorite');
          if(!kb.tv(c) && (flags.viewed || complete(c) || (state.history && (flags.history || (full.history || []).some(function(h){return String(h.id || h)===String(c.id);}))))) lists.push('seenlist');
          if(kb.tv(c) && state.follow && flags.history) lists.push('follow');
          if(!lists.length) continue;
          var key=(kb.tv(c)?'tv':'movie')+'_'+(c.kinobaza_id?'kb'+c.kinobaza_id:(c.source || 'tmdb')+'_'+(c.themoviedb_id || c.id));
          if(lists.every(function(l){return state.done[key+'_'+l];})) continue;
          stage='пошук тайтлу';
          var id=await kb.resolve(c,false,()=>before(owner));
          if(!id){skipped++;continue;}
          for(var list of lists){
            state=read(owner);
            if(owner!==kb.owner() || (!manual && !state.auto)) return;
            if(list==='seenlist' && !flags.viewed && !complete(c) && !state.history) continue;
            var target='kb_'+id+'_'+list;
            if(!state.done[target]){
              stage="експорт позначки";await before(owner);
              await kb.mark(id,list,owner);
              sent++;
              state=read(owner);
              state.done[target]=true;
            }
            state.done[key+'_'+list]=true;
            save(owner,state);
          }
          await new Promise(function(next){setTimeout(next,400);});
        }
      } catch(e){
        failed=true;
        report(stage,e);return false;
      } finally {
        busy=false;step(owner,'');
        if(owner===kb.owner() && !failed && (manual || sent))
          kb.notify('Надіслано '+sent+' • без збігу '+skipped);
      }
    }
    var T=L.Timeline;
    // Independent account library. Reading it never changes Lampa favorites.
    var sections={resume:'Продовжити перегляд',watchlist:'Хочу подивитися',watching:'Дивлюся',
      history:'Історія Кінобази',seenlist:'Переглянуто',favorite:'Улюблені',shows:'Мої серіали',
      next:'Наступні серії',ratings:'Мої оцінки'};
    var progressText='', cacheOwner='', cached=null, badges={}, panelOwner='';
    function step(owner,text){
      progressText=text;
      if(typeof document==='undefined') return;
      var bar=document.getElementById('kbd3-progress');
      if(!text){if(bar) bar.remove();return;}
      if(!bar){
        bar=document.createElement('div');bar.id='kbd3-progress';
        bar.style.cssText='position:fixed;bottom:4%;right:3%;background:#12212eef;color:white;border-left:4px solid #41d8b2;padding:.7em 1em;border-radius:.4em;z-index:1000;pointer-events:none';
        document.body.appendChild(bar);
      }
      bar.textContent='Кінобаза • '+text;
    }
    function snapshot(owner){
      if(cacheOwner!==owner){
        cacheOwner=owner;cached=owner?S.get(owner+'_panel3',null):null;
        indexBadges();
      }
      return cached;
    }
    function indexBadges(){
      badges={};
      if(!cached) return;
      Object.values(cached.items).forEach(function(x){
        var label=x.next || (x.seenlist?'✓ Переглянуто':x.watching?'Дивлюся':x.watchlist?'У планах':'');
        if(x.favorite) label='♥ '+label;
        if(x.rating) label+=' ★ '+x.rating;
        if(label){
          badges['kb'+x.c.kinobaza_id]=label;
          if(x.c.source==='tmdb' || x.c.themoviedb_id) badges[(kb.tv(x.c)?'tv':'movie')+(x.c.themoviedb_id || x.c.id)]=label;
        }
      });
    }
    function draw(){
      if(typeof document==='undefined' || !document.querySelectorAll) return;
      snapshot(kb.owner());
      document.querySelectorAll('.card').forEach(function(el){
        var c=el.card_data, badge=el.querySelector('.kbd3-badge');
        var label=c && (badges['kb'+c.kinobaza_id] || ((!c.source || c.source==='tmdb' || c.source==='cub') && badges[(kb.tv(c)?'tv':'movie')+c.id]));
        if(!label){if(badge) badge.remove();return;}
        if(!badge){
          var view=el.querySelector('.card__view');
          if(!view) return;
          badge=document.createElement('span');badge.className='kbd3-badge';
          badge.style.cssText='position:absolute;bottom:.5em;left:.4em;max-width:93%;font-size:.75em;background:#092621ee;color:#acffe4;padding:.28em .5em;border-radius:.35em;z-index:2;pointer-events:none';
          view.appendChild(badge);
        }
        if(badge.textContent!==label) badge.textContent=label;
      });
    }
    function record(items,d,c){
      var key='k'+d.id;
      return items[key] || (items[key]={c:Object.assign({},c,{overview:''}),shows:kb.tv(c)});
    }
    function savePanel(owner,items){
      guard(owner);
      cached={at:Date.now(),items:items};cacheOwner=owner;
      indexBadges();
      try{S.set(owner+'_panel3',cached);}catch(e){kb.notify('Бібліотека доступна до перезапуску • недостатньо пам’яті');}
      draw();
    }
    function sectionRows(key){
      var owner=kb.owner(), data=snapshot(owner);
      if(!owner || owner!==panelOwner || !data || !Object.prototype.hasOwnProperty.call(sections,key)) return [];
      var items=Object.values(data.items).filter(function(x){return x[key];});
      if(key==='resume' && T && T.view){
        var used=new Set(items.map(x=>String(x.c.kinobaza_id || x.c.id)));
        var local=Object.entries(launches(owner)).sort((a,b)=>b[1].at-a[1].at);
        for(var pair of local){
          var play=pair[1], c=play.c, k=String(c.kinobaza_id || c.id);
          if(used.has(k) || !c.original_title && !c.original_name) continue;
          var road=T.view(pair[0].slice(1));
          if(road && road.percent>0 && road.percent<90){items.push({c:c});used.add(k);}
        }
      }
      if(key==='ratings') items.sort(function(a,b){return b.rating-a.rating;});
      return items.map(function(x){return Object.assign({},x.c);});
    }
    function panelList(p,done){
      var all=sectionRows(p.url), n=Math.max(1,Number(p.page)||1);
      done({source:'kb_personal',url:p.url,page:n,total_pages:Math.ceil(all.length/30),
        total_results:all.length,results:all.slice((n-1)*30,n*30)});
    }
    function panelMain(p,done,fail){
      var parts=Object.keys(sections).map(function(key){
        return function(next){panelList({url:key},function(line){line.title=sections[key];line.type='kbd_'+key;next(line);});};
      });
      function more(ok,empty){L.Api.partNext(parts,4,ok,empty);}
      more(done,fail);return more;
    }
    async function openPanel(force){
      var owner=kb.owner();
      if(!owner) return kb.notify('Увійдіть у налаштуваннях Кінобаза Direct');
      if(!L.Api || !L.Api.sources.kb_personal) return kb.notify('Оновіть обидва плагіни');
      var previous=snapshot(owner);
      if(force || !previous || Date.now()-previous.at>900000){
        if(busy || draining) return kb.notify('Триває обмін • '+progressText);
        if(!await exchange(owner,true,true,true)){
          if(!previous || force || owner!==kb.owner()) return;
          kb.notify('Показано збережену бібліотеку');
        }
      }
      if(owner!==kb.owner()) return;
      panelOwner=owner;
      if(!Object.keys(cached.items).length && !sectionRows('resume').length) return kb.notify('Списки Кінобази порожні');
      L.Activity.push({source:'kb_personal',component:'main',url:'',page:1,title:'Моя Кінобаза'});
    }
    function installMenu(){
      if(typeof document==='undefined' || typeof $==='undefined') return;
      var list=$('.menu .menu__list').first();
      if(!list.length || $('#kbd3-menu').length) return;
      $('<li id="kbd3-menu" class="menu__item selector"><div class="menu__ico"><svg viewBox="0 0 32 32"><path fill="currentColor" d="M6 3h20v26l-10-7-10 7z"/></svg></div><div class="menu__text">Моя Кінобаза</div></li>')
        .on('hover:enter',function(){openPanel(false);}).appendTo(list);
    }
    if(L.Api && L.Api.sources && L.Api.sources.kinobaza){
      L.Api.sources.kb_personal={main:panelMain,list:panelList,clear:function(){},full:L.Api.sources.kinobaza.full,
        seasons:L.Api.sources.kinobaza.seasons,person:L.Api.sources.kinobaza.person};
      installMenu();
      if(L.Listener) L.Listener.follow('activity',function(){installMenu();setTimeout(draw,300);});
      setInterval(function(){installMenu();draw();},3000);
    }
    kb.button('panel','Моя Кінобаза','Відкрити бібліотеку поточного акаунта',function(){return openPanel(false);});
    kb.button('refresh','Оновити бібліотеку','Завантажити списки та серії без змін у закладках Lampa',function(){return openPanel(true);});
    // Persist only identifiers and titles. Never keep playback URLs or login data.
    var draining=false;
    function compact(c){
      var result={};
      ['id','source','slug','kinobaza_id','themoviedb_id','original_title','original_name','title','name','year','poster_path','backdrop_path','release_date','first_air_date','media_type'].forEach(function(k){
        if(/_path$/.test(k) && !/^\/[a-z0-9_.-]+$/i.test(c[k])) return;
        if(typeof c[k]==='string' || typeof c[k]==='number') result[k]=c[k];
      });
      return result;
    }
    function launches(owner){return S.get(owner+'_launch3',{});}
    function player(data){
      var owner=kb.owner();
      if(!owner || !data) return;
      var active=L.Activity && L.Activity.active && L.Activity.active();
      var c=data.card || data.movie || (active && (active.card || active.movie));
      if(!c || !c.id || (c.source && !['kinobaza','tmdb','cub'].includes(c.source))) return;
      var map=launches(owner);
      [data].concat(data.playlist || []).slice(0,120).forEach(function(v){
        if(!v || !v.timeline || !v.timeline.hash) return;
        var item=compact(v.card || c), t=v.timeline;
        var match=/s(\d+)\s*e(\d+)|(\d+)x(\d+)/i.exec(v.title || '');
        var season=+(v.season || t.season || (match && (match[1] || match[3])));
        var episode=+(v.episode || t.episode || (match && (match[2] || match[4])));
        if(kb.tv(item) && !(season>0 && episode>0)) return;
        map['h'+t.hash]={c:item,s:season||0,n:episode||0,at:Date.now()};
      });
      Object.keys(map).sort((a,b)=>map[b].at-map[a].at).slice(150).forEach(k=>delete map[k]);
      S.set(owner+'_launch3',map);
    }
    function queue(owner){return S.get(owner+'_jobs3',[]);}
    function enqueue(owner,c,list,s,n,live){
      var key=[kb.tv(c)?'tv':'film',c.source,c.id,list,s,n].join(':');
      var jobs=queue(owner);
      if(jobs.some(j=>j.key===key)) return;
      jobs.push({key:key,live:!!live,c:compact(c),list:list,s:s,n:n,attempt:0,after:0});
      S.set(owner+'_jobs3',jobs);
      setTimeout(drain,1200);
    }
    function timeline(event){
      var owner=kb.owner(), d=event && event.data;
      if(!owner || !d || !d.road || !read(owner).live || d.road.updated===1) return;
      var item=launches(owner)['h'+d.hash];
      if(!item || Date.now()-item.at>7*86400000 || !(+d.road.percent>=90)) return;
      if(item.done) return;
      enqueue(owner,item.c,kb.tv(item.c)?'episode':'seenlist',item.s,item.n,true);
      var map=launches(owner);map['h'+d.hash].done=true;S.set(owner+'_launch3',map);
    }
    function favorite(e){
      if(busy || !e || !e.card) return;
      var owner=kb.owner();
      if(!owner) return;
      var state=read(owner), tag=e.where || e.type;
      var list={book:'watchlist',wath:'watchlist',like:'favorite',viewed:'seenlist'}[tag];
      if(!list || !(state.both || state.auto) || (list==='seenlist' && kb.tv(e.card))) return;
      enqueue(owner,e.card,list,0,0);
    }
    async function sendJob(owner,j){
      var ep=j.list==='episode';
      var info=await kb.resolve(j.c,ep,()=>before(owner));
      guard(owner);
      if(!info) throw Error('invalid');
      var key='kb_'+info+'_'+j.list;
      if(ep){
        if(!info.slug) throw Error('invalid');
        await before(owner);
        var rows=rowsOf(await kb.library(owner,'episodes',info.slug,j.s));
        var row=rows && rows.find(r=>r && +r.episode===j.n && +r.season===j.s);
        if(!row || !+row.id) throw Error('invalid');
        key='episode_'+row.id;
        if(!(row.my_watched===true || +row.my_watched===1) && !read(owner).done[key]){
          await before(owner);await kb.library(owner,'watch',row.id);
        }
      }else if(!read(owner).done[key]){
        await before(owner);await kb.mark(info,j.list,owner);
      }
      remember(owner,key);
    }
    async function drain(){
      var owner=kb.owner();
      if(!owner || busy || draining || cooldown>Date.now()) return;
      var jobs=queue(owner), state=read(owner);
      var j=jobs.find(x=>x.after<=Date.now() && (x.live?state.live:(state.auto || state.both)));
      if(!j) return;
      draining=true;
      try{
        await sendJob(owner,j);
        var currentPanel=snapshot(owner);
        if(currentPanel) currentPanel.at=0;
        guard(owner);
        S.set(owner+'_jobs3',queue(owner).filter(x=>x.key!==j.key));
      }catch(e){
        if(kb.owner()!==owner) return;
        var current=queue(owner), job=current.find(x=>x.key===j.key);
        if(job){
          job.attempt++;
          job.after=Date.now()+Math.min(3600000,60000*Math.pow(2,job.attempt-1));
          if(['invalid','HTTP 401','HTTP 403'].includes(e.message)) job.after=Number.MAX_SAFE_INTEGER;
          S.set(owner+'_jobs3',current);
          if(job.attempt===1) report('черга',e);
        }
      }finally{draining=false;setTimeout(drain,1500);}
    }
    if(T && T.listener) T.listener.follow('update',timeline);
    if(L.Player && L.Player.listener) ['start','external'].forEach(k=>L.Player.listener.follow(k,player));
    if(F.listener) ['add','added'].forEach(k=>F.listener.follow(k,favorite));
    setInterval(drain,30000);
    kb.button('live','Автопозначка після 90%','Фільми та окремі серії. За замовчуванням вимкнено.',function(){toggle('live','Автопозначка');});
    kb.button('retry','Повторити надсилання','Черга автоматичних позначок і закладок. Відповідний режим має бути увімкнено.',function(){
      var o=kb.owner();if(!o) return kb.notify('Увійдіть у Кінобазу');
      var q=queue(o);q.forEach(j=>{j.after=0;j.attempt=0;});S.set(o+'_jobs3',q);
      kb.notify('У черзі '+q.length);return drain();
    });

    function complete(c){
      if (!T || !T.watched || kb.tv(c) || !c.original_title) return false;
      return Number(T.watched(c))>=90;
    }
    function guard(owner){
      if(!owner || owner!==kb.owner()) throw Error('session');
    }
    function pause(){return new Promise(function(next){setTimeout(next,250);});}
    function card(d){
      var series=+d.number_of_episodes>0, original=d.name_original || d.name_en || d.name_uk;
      var c={id:+d.themoviedb_id,kinobaza_id:+d.id,slug:d.slug,source:'tmdb',
        title:d.name_uk || original,original_title:original,poster_path:d.poster_tmdb,
        backdrop_path:d.backdrop_tmdb,overview:d.body_uk || '',year:d.year};
      if(series){
        c.name=c.title; c.original_name=original; c.number_of_seasons=d.number_of_seasons;
        c.first_air_date=d.released_en || String(d.year);
      } else c.release_date=d.released_en || String(d.year);
      return c;
    }
    function remember(owner,key){
      guard(owner);
      var s=read(owner);s.done[key]=true;save(owner,s);
    }
    function rowsOf(response){
      if(Array.isArray(response)) return response;
      if(!response || response.error) return null;
      var data=response.data;
      if(Array.isArray(data)) return data;
      if(data && Array.isArray(data.data)) return data.data;
      if(Array.isArray(response.results)) return response.results;
      if(Array.isArray(response.items)) return response.items;
      if((response.total===0 || response.total==='0') && data==null) return [];
      if(data && typeof data==='object'){
        var keys=Object.keys(data);
        if(keys.length && keys.every(function(k){return /^\d+$/.test(k);})) return keys.map(function(k){return data[k];});
      }
      return null;
    }
    async function exchange(owner,manual,importOnly,libraryOnly){
      if(!owner || busy || draining) return;
      busy=true;
      var items={}, incomplete=[], stage="читання Lampa", count=0, sent=0, skipped=0, known=new Map(), series=new Map();
      function add(c,tag){
        if(libraryOnly) return;
        guard(owner);
        if(!F.check(c)[tag]){F.add(tag,c);count++;}
      }
      try{
        if(!kb.library || !T || !T.update || !T.view || !L.Utils.hash) throw Error('version');
        var local=libraryOnly?[]:(F.full().card || []).slice();
        var existing=new Map(local.map(function(c){return [String(c.id),c];}));
        for(var cfg of [[11,'book','watchlist'],[10,'like','favorite'],[27,'viewed','seenlist'],[51,'follow','follow']]){
          var page=1, seen=new Set();
          while(true){
            guard(owner);
            stage=({11:'закладки',10:'обране',27:'переглянуті',51:'підписки'})[cfg[0]]+' • стор. '+page;
            await before(owner);
            if(manual) step(owner,stage);
            var result=await kb.library(owner,'list',cfg[0],page);
            var rows=rowsOf(result);
            if(!rows){incomplete.push(stage);break;}
            var previousSize=seen.size;
            for(var row of rows){
              if(!row || !(+row.id>0)){skipped++;continue;}
              if(seen.has(row.id)) continue;
              seen.add(row.id);
              var flag={10:'myFavorite',11:'myWatchlist',27:'mySeenlist',51:'myFollow'}[cfg[0]];
              if(row[flag]===false || row[flag]===0){skipped++;continue;}
              if(libraryOnly && !Number(row.number_of_episodes) && L.Api.sources.kinobaza.titleCard){
                var brief=record(items,row,L.Api.sources.kinobaza.titleCard(row));
                brief[cfg[2]]=true;
                if(cfg[0]===27) brief.history=true;
                if(+row.myRating>0) brief.rating=brief.ratings=+row.myRating;
                continue;
              }
              if(!known.has(row.id)){
                await pause();guard(owner);
                stage='картка №'+Number(row.id);
                if(!row.slug){skipped++;continue;}
                await before(owner);
                try{var detail=await kb.details(row);}
                catch(err){if(err.message==='HTTP 404'){skipped++;continue;}throw err;}
                if(+detail.id!==+row.id || (!libraryOnly && !(+detail.themoviedb_id>0))){skipped++;continue;}
                known.set(row.id,detail);
              }
              stage="запис у Lampa";
              var d=known.get(row.id), c=card(d), old=existing.get(String(c.id));
              if(libraryOnly && L.Api.sources.kinobaza.titleCard) c=Object.assign(L.Api.sources.kinobaza.titleCard(d),{themoviedb_id:+d.themoviedb_id});
              var rec=record(items,d,c);
              rec[cfg[2]]=true;
              if(cfg[0]===27) rec.history=true;
              if(row.myStatus==='watching') rec.watching=true;
              if(+row.myRating>0) rec.rating=rec.ratings=+row.myRating;
              if(libraryOnly){
                if(kb.tv(c)) series.set(d.id,{c:c,d:d});
                continue;
              }
              if(old && (kb.tv(old)!==kb.tv(c) || (old.source && !['tmdb','cub'].includes(old.source)))){skipped++;continue;}
              if(old) c=Object.assign({},c,old,{kinobaza_id:d.id,slug:d.slug});
              existing.set(String(c.id),c);
              remember(owner,'kb_'+d.id+'_'+cfg[2]);
              if(cfg[0]===51) add(c,'history');
              else {
                if(cfg[0]!==11 || !F.check(c).wath) add(c,cfg[1]);
                if(cfg[0]===27) add(c,'history');
              }
              if(kb.tv(c)) series.set(d.id,{c:c,d:d});
            }
            if(previousSize===seen.size || seen.size>=Number(result.total) || !rows.length) break;
            page++;
          }
        }
        for(var show of local){
          if(!kb.tv(show) || !F.check(show).history || series.has(show.kinobaza_id)) continue;
          guard(owner);
          stage='пошук серіалу';
          var info=await kb.resolve(show,true,()=>before(owner));
          if(info && !series.has(info.id)) series.set(info.id,{c:show,d:info});
        }
        for(var pair of series.values()){
          var showCard=pair.c, meta=pair.d;
          var name=showCard.original_name || showCard.original_title;
          if(!name || !+meta.number_of_seasons){skipped++;continue;}
          var showRec=items['k'+meta.id], watched=0, nextEpisode=null;
          for(var season=1;season<=+meta.number_of_seasons;season++){
            await pause();guard(owner);
            stage='серіал №'+Number(meta.id)+' • сезон '+season;
            if(manual) step(owner,'Серіали • '+(Array.from(series.keys()).indexOf(meta.id)+1)+'/'+series.size+' • сезон '+season+'/'+meta.number_of_seasons);
            if(!meta.slug){skipped++;break;}
            await before(owner);
            try{var episodes=await kb.library(owner,'episodes',meta.slug,season);}
            catch(err){if(err.message==='HTTP 404' || err.message==='invalid'){skipped++;continue;}throw err;}
            var episodeRows=rowsOf(episodes);
            if(!episodeRows){incomplete.push(stage);continue;}
            for(var ep of episodeRows){
              if(!ep || !(+ep.id>0)){skipped++;continue;}
              if(+ep.season!==season || !(+ep.episode>0)) continue;
              var n=+ep.episode, hash=L.Utils.hash([season,season>10?':':'',n,name].join(''));
              var link=T.link ? T.link(showCard,season,n) : null;
              var road=T.view(hash,link), key='episode_'+ep.id;
              guard(owner);
              var seenHere=ep.my_watched===true || +ep.my_watched===1;
              if(seenHere || (!importOnly && road.percent>=90)) watched++;
              else if(!nextEpisode && ep.release_date && (+ep.release_date*1000 || Date.parse(ep.release_date))<=Date.now()) nextEpisode='S'+season+' E'+n;
              if(libraryOnly) continue;
              if(seenHere){
                if(!road.percent && !road.time && !road.updated){
                  T.update(Object.assign({hash:hash,percent:100,received:true,updated:1},link || {}));
                  count++;
                }
                add(showCard,'history');
                remember(owner,key);
              } else if(!importOnly && road.percent>=90 && !read(owner).done[key]){
                stage='позначка серії';await before(owner);
                await kb.library(owner,'watch',ep.id);
                remember(owner,key);sent++;
                await pause();
              }
            }
          }
          if(watched){
            showRec=showRec || record(items,meta,card(meta));
            showRec.history=true;
            if(nextEpisode){showRec.next=nextEpisode;showRec.watching=showRec.resume=true;}
          }
        }
        guard(owner);
        if(!incomplete.length || (libraryOnly && Object.keys(items).length && !snapshot(owner))) savePanel(owner,items);
        if(libraryOnly && !incomplete.length) return true;
        if(incomplete.length) kb.notify('Частково • додано '+count+' • невідомий формат: '+incomplete[0]+(incomplete.length>1?' та ще '+(incomplete.length-1):''));
        else if(importOnly) kb.notify('Імпорт завершено • додано в Lampa '+count+' • пропущено '+skipped);
        else if(manual || count || sent) kb.notify('Додано в Lampa '+count+' • надіслано серій '+sent+' • пропущено '+skipped);
        if(libraryOnly) return !!snapshot(owner);
      }catch(e){
        report(stage,e);
      }finally{busy=false;step(owner,'');}
    }
    async function both(manual){
      var owner=kb.owner();
      if(!owner) return manual && kb.notify('Увійдіть у Кінобазу');
      if(busy || draining) return manual && kb.notify('Синхронізація триває');
      if(!manual && !read(owner).both) return;
      if(await run(true)===false) return;
      if(owner===kb.owner() && (manual || read(owner).both)) await exchange(owner,manual);
    }
    kb.button('import','Кінобаза → Lampa','Імпортувати закладки, обране, переглянуті фільми та серії без експорту й видалень.',function(){
      var owner=kb.owner();
      if(!owner) return kb.notify('Спочатку увійдіть у Кінобазу');
      if(busy || draining) return kb.notify('Синхронізація триває');
      clearTimeout(timer);
      kb.notify('Імпорт із Кінобази розпочато');
      return exchange(owner,true,true);
    });
    kb.button('both','Синхронізувати','Обмін списками й серіями. Серіали з історії додаватимуться до відстежуваних, якщо ввімкнути відповідну опцію.',function(){return both(true);});
    kb.button('pair','Автообмін','Кожні 15 хвилин. Без видалень і перенесення секунд.',function(){toggle('both','Автообмін');});
    kb.button('follow','Відстежувати серіали з історії','Додавати серіали до підписок Кінобази для виявлення на інших пристроях.',function(){toggle('follow','Підписки');});
    setTimeout(function(){both(false);},7000);
    setInterval(function(){both(false);},900000);
    kb.button('sync','Експортувати зараз','Усі закладки, обране та переглянуті фільми. Без видалень.',function(){return run(true);});
    kb.button('auto','Перемкнути автоекспорт','Під час запуску та після додавання. Типово вимкнено.',function(){toggle('auto','Автоекспорт');});
    kb.button('history','Враховувати історію фільмів','Навіть незавершені фільми буде позначено переглянутими. Типово вимкнено.',function(){toggle('history','Історія');});
    kb.button('status','Стан синхронізації','Показати налаштування поточного профілю',function(){
      var owner=kb.owner(), s=owner && read(owner);
      kb.notify(s?'90% '+(s.live?'✓':'–')+' • черга '+queue(owner).length+' • Автообмін '+(s.both?'✓':'–')+' • підписки '+(s.follow?'✓':'–')+' • автоекспорт '+(s.auto?'✓':'–')+' • історія '+(s.history?'✓':'–'):'Вхід не виконано');
    });

    schedule();
    setInterval(function(){var o=kb.owner();if(o && !read(o).both) run(false);},900000);
  }
  window.addEventListener('kbd-ready',init);
  init();
})(Lampa);
