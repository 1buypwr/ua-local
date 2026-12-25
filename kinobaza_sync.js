// Кінобаза Direct Sync 1.0 • лише додавання, Lampa → Кінобаза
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
      if(state.auto) schedule();
    }
    function schedule(){
      clearTimeout(timer);
      timer=setTimeout(function(){run(false);},2000);
    }
    async function run(manual){
      var owner=kb.owner();
      if(!owner) return manual && kb.notify('Спочатку увійдіть у Кінобазу');
      if(busy) return manual && kb.notify('Синхронізація триває');
      var state=read(owner);
      if(!manual && !state.auto) return;
      busy=true;
      var sent=0, skipped=0, failed=false;
      try {
        var full=F.full(), cards=(full.card || []).slice();
        for(var c of cards){
          if(owner!==kb.owner()) return;
          var flags=F.check(c) || {};
          var lists=[];
          if(flags.book || flags.wath) lists.push('watchlist');
          if(flags.like) lists.push('favorite');
          if(!kb.tv(c) && (flags.viewed || (state.history && (flags.history || (full.history || []).some(function(h){return String(h.id || h)===String(c.id);}))))) lists.push('seenlist');
          if(!lists.length) continue;
          var key=(kb.tv(c)?'tv':'movie')+'_'+(c.kinobaza_id?'kb'+c.kinobaza_id:(c.source || 'tmdb')+'_'+(c.themoviedb_id || c.id));
          if(lists.every(function(l){return state.done[key+'_'+l];})) continue;
          var id=await kb.resolve(c);
          if(!id){skipped++;continue;}
          for(var list of lists){
            state=read(owner);
            if(owner!==kb.owner() || (!manual && !state.auto)) return;
            if(list==='seenlist' && !flags.viewed && !state.history) continue;
            var target='kb_'+id+'_'+list;
            if(!state.done[target]){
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
        kb.notify('Експорт зупинено • '+(/^HTTP \d+$/.test(e.message)?e.message:'Перевірте з’єднання та вхід'));
      } finally {
        busy=false;
        if(owner===kb.owner() && !failed && (manual || sent))
          kb.notify('Надіслано '+sent+' • без збігу '+skipped);
      }
    }
    kb.button('sync','Експортувати зараз','Усі закладки, обране та переглянуті фільми. Без видалень.',function(){return run(true);});
    kb.button('auto','Перемкнути автоекспорт','Під час запуску та після додавання. Типово вимкнено.',function(){toggle('auto','Автоекспорт');});
    kb.button('history','Враховувати історію фільмів','Навіть незавершені фільми буде позначено переглянутими. Типово вимкнено.',function(){toggle('history','Історія');});
    kb.button('status','Стан синхронізації','Показати налаштування поточного профілю',function(){
      var owner=kb.owner(), s=owner && read(owner);
      kb.notify(s?'Автоекспорт '+(s.auto?'✓':'–')+' • історія '+(s.history?'✓':'–'):'Вхід не виконано');
    });
    if(F.listener) ['add','added'].forEach(function(name){F.listener.follow(name,schedule);});
    schedule();
    setInterval(function(){run(false);},900000);
  }
  window.addEventListener('kbd-ready',init);
  init();
})(Lampa);
