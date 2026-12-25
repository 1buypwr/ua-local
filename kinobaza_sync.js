// Кінобаза Direct Sync 2.3.1 • обмін через акаунт Кінобази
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
      if(busy) return manual && kb.notify('Синхронізація триває');
      var state=read(owner);
      if(!manual && (!state.auto || state.both)) return;
      busy=true;
      var sent=0, skipped=0, failed=false, stage='читання Lampa';
      try {
        var full=F.full(), cards=(full.card || []).slice();
        for(var c of cards){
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
        busy=false;
        if(owner===kb.owner() && !failed && (manual || sent))
          kb.notify('Надіслано '+sent+' • без збігу '+skipped);
      }
    }
    var T=L.Timeline;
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
    async function exchange(owner,manual,importOnly){
      if(!owner || busy) return;
      busy=true;
      var incomplete=[], stage="читання Lampa", count=0, sent=0, skipped=0, known=new Map(), series=new Map();
      function add(c,tag){
        guard(owner);
        if(!F.check(c)[tag]){F.add(tag,c);count++;}
      }
      try{
        if(!kb.library || !T || !T.update || !T.view || !L.Utils.hash) throw Error('version');
        var local=(F.full().card || []).slice();
        var existing=new Map(local.map(function(c){return [String(c.id),c];}));
        for(var cfg of [[11,'book','watchlist'],[10,'like','favorite'],[27,'viewed','seenlist'],[51,'follow','follow']]){
          var page=1, seen=new Set();
          while(true){
            guard(owner);
            stage=({11:'закладки',10:'обране',27:'переглянуті',51:'підписки'})[cfg[0]]+' • стор. '+page;
            await before(owner);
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
              if(!known.has(row.id)){
                await pause();guard(owner);
                stage='картка №'+Number(row.id);
                if(!row.slug){skipped++;continue;}
                await before(owner);
                try{var detail=await kb.details(row);}
                catch(err){if(err.message==='HTTP 404'){skipped++;continue;}throw err;}
                if(+detail.id!==+row.id || !(+detail.themoviedb_id>0)){skipped++;continue;}
                known.set(row.id,detail);
              }
              stage="запис у Lampa";
              var d=known.get(row.id), c=card(d), old=existing.get(String(c.id));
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
          for(var season=1;season<=+meta.number_of_seasons;season++){
            await pause();guard(owner);
            stage='серіал №'+Number(meta.id)+' • сезон '+season;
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
              if(ep.my_watched===true || +ep.my_watched===1){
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
        }
        guard(owner);
        if(incomplete.length) kb.notify('Частково • додано '+count+' • невідомий формат: '+incomplete[0]+(incomplete.length>1?' та ще '+(incomplete.length-1):''));
        else if(importOnly) kb.notify('Імпорт завершено • додано в Lampa '+count+' • пропущено '+skipped);
        else if(manual || count || sent) kb.notify('Додано в Lampa '+count+' • надіслано серій '+sent+' • пропущено '+skipped);
      }catch(e){
        report(stage,e);
      }finally{busy=false;}
    }
    async function both(manual){
      var owner=kb.owner();
      if(!owner) return manual && kb.notify('Увійдіть у Кінобазу');
      if(busy) return manual && kb.notify('Синхронізація триває');
      if(!manual && !read(owner).both) return;
      if(await run(true)===false) return;
      if(owner===kb.owner() && (manual || read(owner).both)) await exchange(owner,manual);
    }
    kb.button('import','Кінобаза → Lampa','Імпортувати закладки, обране, переглянуті фільми та серії без експорту й видалень.',function(){
      var owner=kb.owner();
      if(!owner) return kb.notify('Спочатку увійдіть у Кінобазу');
      if(busy) return kb.notify('Синхронізація триває');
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
      kb.notify(s?'Автообмін '+(s.both?'✓':'–')+' • підписки '+(s.follow?'✓':'–')+' • автоекспорт '+(s.auto?'✓':'–')+' • історія '+(s.history?'✓':'–'):'Вхід не виконано');
    });
    if(F.listener) ['add','added'].forEach(function(name){F.listener.follow(name,schedule);});
    schedule();
    setInterval(function(){var o=kb.owner();if(o && !read(o).both) run(false);},900000);
  }
  window.addEventListener('kbd-ready',init);
  init();
})(Lampa);
