// Hikka UA 1.1 · Lampa / Siaivo
(function(L){
  'use strict';
  if(!L||window.HikkaUA)return;
  var source='hikka_ua',S=L.Storage,cache=new Map(),pending=new Map(),tail=Promise.resolve();
  var states={watching:'Дивлюся',completed:'Переглянуто',planned:'Заплановано',on_hold:'Відкладено',dropped:'Покинуто'};
  var tags={watching:'look',completed:'viewed',planned:'scheduled',on_hold:'wath',dropped:'thrown'};
  var lines={ongoing:'Зараз виходять',ua:'З українським перекладом',schedule:'Розклад виходу серій',top:'Високі оцінки',soon:'Анонси',library:'Мій список Hikka',franchise:'Франшиза',recommendations:'Схожі аніме'};
  function note(t){L.Noty.show('Hikka UA · '+t);}
  function device(){
    try{
      var a=L.Account&&L.Account.Permit&&L.Account.Permit.account;
      var d=JSON.parse(localStorage.getItem('sync_d1_'+(a&&a.profile&&a.profile.id||0)));
      if(d&&/^https:\/\/[\w.-]+(?::\d+)?\/?$/.test(d.url)&&/^[a-f0-9]{64}$/.test(d.token))return d;
    }catch(ignore){}
  }
  function send(q,d,job){
    var privateCall=['library','me','watch','save'].indexOf(q.action)>=0;
    if(privateCall&&!d)return Promise.reject(Error('Підключіть Sync і налаштуйте Worker'));
    var use=d&&(privateCall||S.get('hua_relay',true)!==false);
    var url='https://api.hikka.io/',body,headers={'Content-Type':'application/json'};
    if(use){
      url=d.url.replace(/\/$/,'')+'/hikka';headers.Authorization='Bearer '+d.token;body=JSON.stringify(q);
    }else if(q.action==='franchise'&&q.relations){
      url+='related/anime/'+encodeURIComponent(q.slug)+'/franchise';
    }else{
      if(q.action==='catalog'||q.action==='schedule'){
        url+=q.action==='catalog'?'anime':'schedule/anime';body=JSON.stringify(q.filter||{});
      }else url+='anime/'+encodeURIComponent(q.slug)+(q.action==='details'?'':'/'+q.action);
      if(q.action!=='details')url+='?page='+(q.page||1)+'&size=20';
    }
    var limit=q.action==='details'?8000:use?16000:12000;
    var net,x,timer,stop;
    var result=new Promise(function(resolve,reject){
      function fail(){reject(Error(use?'Перевірте Worker і доступ до Hikka':'API недоступний · спробуйте через Sync Worker'));}
      // Android may never call either callback. Always release the queue independently.
      stop=function(){
        fail();
        if(net&&net.clear)net.clear();
        if(x&&x.abort)x.abort();
      };
      if(job)job.cancel=stop;
      timer=setTimeout(stop,limit);
      function ok(data){
        try{
          if(typeof data==='string')data=JSON.parse(data);
          if(!data||data.error||q.action==='details'&&data.slug!==q.slug)return fail();
          if(q.relations&&Array.isArray(data.anime))data={list:data.anime,relations:data.relations};
          resolve(data);
        }catch(e){fail();}
      }
      if(!use&&window.AndroidJS&&L.Reguest){
        net=new L.Reguest();net.timeout(limit);
        return net.native(url,ok,fail,body||false,{headers:headers,dataType:'json',contentType:'application/json'});
      }
      x=new XMLHttpRequest();x.open(body?'POST':'GET',url,true);x.timeout=limit;
      Object.keys(headers).forEach(function(k){if(body)x.setRequestHeader(k,headers[k]);});
      x.onload=function(){if(x.status===200)ok(x.responseText);else if(use&&x.status===403)reject(Error('Перевірте HIKKA_TOKEN і прив’язку Sync'));else fail();};
      x.onerror=x.ontimeout=x.onabort=fail;x.send(body||null);
    });
    function finish(){clearTimeout(timer);if(job)job.cancel=null;}
    result.then(finish,finish);
    return result;
  }
  function request(q,job){
    var d=device(),key=JSON.stringify(q),shared=['catalog','schedule','details','episodes','franchise','recommendations'].includes(q.action);
    if(shared&&cache.has(key)&&cache.get(key).until>Date.now())return Promise.resolve(cache.get(key).value);
    // A visible card must not wait behind catalog, calendar or Sync jobs.
    if(!job&&shared&&pending.has(key))return pending.get(key);
    var run=job?send(q,d,job):tail.then(function(){
      if(d&&(!device()||device().token!==d.token))throw Error('Профіль змінено');
      return send(q,d);
    });
    if(!job)tail=run.then(function(){},function(){});
    if(shared){
      if(!job)pending.set(key,run);
      run.then(function(value){
        if(!job)pending.delete(key);
        if(cache.size>=25)cache.delete(cache.keys().next().value);
        cache.set(key,{value:value,until:Date.now()+300000});
      },function(){if(!job)pending.delete(key);});
    }
    return run;
  }
  function str(v){return String(v||'').replace(/<[^>]*>/g,'').replace(/[<>]/g,'').trim();}
  function date(t){return t>0&&t<253402300800?new Date(t*1000).toISOString().slice(0,10):'';}
  function rows(value){
    return Array.isArray(value)?value.filter(function(v){return v&&typeof v==='object';}):[];
  }
  // Each release has a unique slug, even when several seasons share a translated title.
  function slugOf(c){
    if(!c)return '';
    if(typeof c==='string')return c.replace(/^hua_/,'');
    return String(c.slug||c.id||'').replace(/^hua_/,'');
  }
  var previews=new Map();
  function rememberPreview(c){
    previews.delete(c.slug);
    previews.set(c.slug,Object.assign({},c));
    if(previews.size>100)previews.delete(previews.keys().next().value);
  }
  function releaseNumber(c){
    var values=[c.original_name,c.original_title,c.name,c.title,slugOf(c)];
    for(var i=0;i<values.length;i++){
      var value=String(values[i]||'').replace(/[_-]+/g,' ');
      var m=value.match(/(?:^|[\s:.(])(?:season|сезон|s)\s*0*([1-9]\d?)(?![\da-zа-яіїєґ])/i)||
        value.match(/(?:^|[\s:.(])0*([1-9]\d?)(?:st|nd|rd|th|\s*й)?\s+(?:season|сезон)(?![a-zа-яіїєґ])/i);
      if(m)return +m[1];
    }
    return 1;
  }
  function card(a){
    var title=str(a.title_ua||a.title_en||a.title_ja||a.slug),orig=str(a.title_en||a.title_ja||title);
    var film=a.media_type==='movie',start=date(a.start_date)||String(a.year||'');
    var c={id:'hua_'+a.slug,slug:a.slug,mal_id:a.mal_id,source:source,title:title,original_title:orig,
      method:film?'movie':'tv',media_type:film?'movie':'tv',original_language:'ja',origin_country:[],
      year:a.year,release_year:String(a.year||''),vote_average:Number(a.score||a.native_score||0),
      poster:a.image,img:a.image,background_image:a.background_image||a.cover||a.image,
      hua_media:a.media_type,hua_native:str(a.title_native),has_franchise:a.has_franchise,overview:str(a.synopsis_ua||a.synopsis_en),runtime:+a.duration||0,
      genres:rows(a.genres).map(function(g){return {id:g.slug,name:str(g.name_ua||g.name_en)};}),
      status:({finished:'Ended',ongoing:'Returning Series',announced:'Planned',discontinued:'Canceled'})[a.status]||a.status};
    if(a.nsfw)c.adult=true;
    if(a.title_ja)c.hua_romaji=str(a.title_ja);
    var art=+(a.tmdb_id||a.themoviedb_id||a.hua_art_id);
    rows(a.external).some(function(link){
      var m=String(link.url||'').match(/^https?:\/\/(?:www\.)?themoviedb\.org\/(tv|movie)\/(\d+)(?:[-/?#]|$)/i);
      if(!art&&m&&m[1]===c.method)art=+m[2];
      return !!art;
    });
    if(Number.isSafeInteger(art)&&art>0)c.hua_art_id=art;
    if(a.translated_ua)c.quality='UA';
    if(film)c.release_date=start;
    else{
      var total=+a.episodes_total||+a.episodes_released||0;
      var n=+a.episodes_released||(a.status==='finished'?total:0);
      Object.assign(c,{name:title,original_name:orig,first_air_date:start,number_of_seasons:1,number_of_episodes:total,
        episodes_released:n,seasons:[{season_number:1,episode_count:n,name:'Сезон 1'}]});
      if(n)c.last_episode_to_air={season_number:1,episode_number:n};
      var upcoming=rows(a.schedule).filter(function(x){return x.airing_at*1000>Date.now();}).sort(function(x,y){return x.airing_at-y.airing_at;})[0];
      if(upcoming)c.next_episode_to_air={season_number:1,episode_number:upcoming.episode,air_date:date(upcoming.airing_at)};
    }
    // Lampa and existing playback marks use local index 1 within this single release.
    if(!film)c.seasons[0].name='Сезон '+releaseNumber(c);
    return c;
  }
  function decode(q){try{return decodeURIComponent(q||'');}catch(e){return q;}}
  function list(p,ok,fail){
    var kind=p.url||'top',filter={},action='catalog',page=+p.page||1;
    if(['library','schedule','franchise','recommendations'].includes(kind))action=kind;
    if(kind==='ua')filter.only_translated=true;
    if(kind==='ongoing'||kind==='soon')filter.status=[kind==='soon'?'announced':'ongoing'];
    if(p.query)filter.query=decode(p.query);
    if(kind==='movie'||kind==='tv')filter.media_type=[kind];
    else if(p.huaType)filter.media_type=[p.huaType];
    request({action:action,page:page,filter:filter,slug:p.slug}).then(function(data){
      var seen=new Set(),results=[];
      rows(data.list).forEach(function(row){
        var a=row.anime||row;if(!a.slug||seen.has(a.slug))return;
        seen.add(a.slug);var c=card(a);rememberPreview(c);
        if(row.airing_at)c.promo=date(row.airing_at)+' · Серія '+row.episode;
        if(row.anime&&row.status)c.promo=states[row.status]||'';
        results.push(c);
      });
      var pg=data.pagination||{};
      ok({title:lines[kind]||'Hikka UA',results:results,total_pages:pg.pages||1,total_results:pg.total||results.length,
        source:source,page:page,url:kind,huaType:p.huaType,slug:p.slug,query:p.query});
    },function(e){if(fail)fail(e);else ok({results:[]});});
  }
  var defaults=['ongoing','ua','schedule','top','soon'];
  function homeLayout(){
    var stored=S.get('hua_channels_v1',{})||{},order=[];
    function keys(field){return Array.isArray(stored[field])?stored[field].filter(function(k){return defaults.includes(k);}):[];}
    keys('order').concat(defaults).forEach(function(k){
      if(defaults.includes(k)&&!order.includes(k))order.push(k);
    });
    var hidden=keys('hidden');
    if(order.every(function(k){return hidden.includes(k);}))hidden=[];
    return {order:order,hidden:hidden,shared:keys('shared')};
  }
  function manageChannels(){
    var prev=L.Controller.enabled().name,state=homeLayout();
    function back(){L.Controller.toggle(prev);}
    function save(key){S.set('hua_channels_v1',state);menu(key);}
    function menu(selected){
      var visible=state.order.filter(function(k){return !state.hidden.includes(k);});
      var items=state.order.map(function(k){
        var n=visible.indexOf(k);
        return {key:k,title:lines[k],selected:k===selected,subtitle:(n<0?'Вимкнено':'Позиція '+(n+1))+
          (state.shared.includes(k)?' · Також на інших головних':' · Лише Hikka')};
      });
      items.push({title:'Відновити початкові налаштування'});
      L.Select.show({title:'Канали Hikka UA',items:items,onBack:back,onSelect:function(item){
        var k=item.key,n=visible.indexOf(k),shared=state.shared.includes(k);
        function again(){menu(k);}
        if(!k)return L.Select.show({title:'Відновити канали Hikka?',items:[{title:'Скасувати'},{title:'Відновити',reset:true}],
          onBack:again,onSelect:function(x){
            if(!x.reset)return again();
            state={order:defaults.slice(),hidden:[],shared:[]};save();
          }});
        var actions=[{title:n<0?'Увімкнути':'Вимкнути'}];
        if(n>0)actions.push({title:'↑ Перемістити вище',step:-1});
        if(n>=0&&n<visible.length-1)actions.push({title:'↓ Перемістити нижче',step:1});
        if(n>=0)actions.push({title:shared?'Показувати лише в Hikka':'Показувати також на інших головних',share:true});
        L.Select.show({title:lines[k],items:actions,onBack:again,onSelect:function(a){
          if(a.step){
            var other=visible[n+a.step],idx=state.order.indexOf(other);
            state.order[state.order.indexOf(k)]=other;
            state.order[idx]=k;
          }else if(a.share){
            if(shared)state.shared.splice(state.shared.indexOf(k),1);
            else {state.shared.push(k);S.set('content_rows_hikka_ua_'+k,true);}
          }else if(n<0)state.hidden.splice(state.hidden.indexOf(k),1);
          else if(visible.length===1){note('Залиште хоча б один канал Hikka');return again();}
          else state.hidden.push(k);
          save(k);
        }});
      }});
    }
    menu();
  }
  function loader(url,type,shared){
    return function(cb){
      list({url:url,huaType:type},function(data){
        if(shared)data.title='Hikka UA · '+data.title;
        cb(data);
      },function(){cb(null);});
    };
  }
  function registerChannels(){
    if(!L.ContentRows||!L.ContentRows.add)return;
    var state=homeLayout();
    state.order.filter(function(k){return state.shared.includes(k)&&!state.hidden.includes(k);}).forEach(function(k,i){
      L.ContentRows.add({name:'hikka_ua_'+k,title:'Hikka UA · '+lines[k],index:4+i*3,screen:['main'],
        call:function(p){
          var target=p&&p.source||(S.field&&S.field('source'));
          if(target==='kbua_channels'&&/^(false|0)$/.test(String(S.get('kbua_channels_hikka',true))))return [];
          if(target&&!/^(tmdb|cub|kbua_channels)$/.test(target))return [];
          if(p&&p.component&&p.component!=='main'||L.Account&&L.Account.Permit&&L.Account.Permit.child)return [];
          return loader(k,null,true);
        }});
    });
  }
  function feed(p,ok,fail,main){
    // Dedicated anime feeds must never merge the global ContentRows registry.
    var type=!main&&['movie','tv'].includes(p.url)?p.url:null;
    var state=homeLayout();
    var keys=type?['top','ua','soon']:state.order.filter(function(k){return !state.hidden.includes(k);});
    var tasks=keys.map(function(k){return loader(k,type,false);});
    function next(done,empty){L.Api.partNext(tasks,3,done,empty||function(){done([]);});}
    next(ok,fail);return next;
  }
  var opening=new Set();
  function cancelFull(owner){
    opening.forEach(function(job){
      if(owner&&job.owner!==(owner.activity||owner))return;
      opening.delete(job);
      clearTimeout(job.previewTimer);
      if(job.cancel)job.cancel();
    });
  }
  // Lampa can carry an earlier activity ID/source alongside the selected catalogue card.
  function posterSlug(c){
    if(!c||typeof c!=='object')return '';
    if(/^hua_/.test(c.id||''))return slugOf({id:c.id});
    var slug=c.slug&&slugOf(c),preview=slug&&previews.get(slug);
    if(preview&&c.mal_id&&String(preview.mal_id)===String(c.mal_id))return slug;
    return c.source===source&&slug?slug:'';
  }
  function bindPoster(p){
    var selected=p.card||p.movie;
    var slug=posterSlug(selected);
    if(!slug&&(!selected||!selected.id)&&/^hua_/.test(p.id||''))slug=slugOf({id:p.id});
    if(!slug)return;
    var preview=previews.get(slug);
    p.source=source;
    p.id='hua_'+slug;
    p.slug=slug;
    var c=posterSlug(selected)?selected:preview;
    if(c)p.method=c.method||(c.name||c.media_type==='tv'?'tv':'movie');
  }
  function full(p,ok,fail){
    var selected=p.card||p.movie||p;
    var slug=posterSlug(selected)||(/^hua_/.test(p.id||'')?slugOf({id:p.id}):slugOf(selected)||slugOf(p));
    var preview=previews.get(slug);
    if(preview&&selected&&preview.mal_id&&selected.mal_id&&String(preview.mal_id)!==String(selected.mal_id))preview=null;
    var original=Object.assign({},preview||{});
    if(selected&&typeof selected==='object'&&!(selected===p&&preview)&&(!slugOf(selected)||slugOf(selected)===slug)){
      Object.keys(selected).forEach(function(k){
        if(selected[k]!=null&&selected[k]!==''&&k!=='activity'&&k!=='card'&&k!=='movie')original[k]=selected[k];
      });
    }
    var owner=p.activity||p;
    var duplicate=Array.from(opening).find(function(x){return x.owner===owner&&x.slug===slug;});
    if(duplicate){duplicate.ok=ok;duplicate.fail=fail;return;}
    var job={owner:owner,slug:slug,ok:ok,fail:fail};
    cancelFull(p);
    opening.add(job);
    function error(e){
      if(job.fail)job.fail(e);
      else if(L.Noty)note(e.message);
    }
    function show(movie){
      if(!opening.delete(job))return;
      clearTimeout(job.previewTimer);
      movie.id='hua_'+slug;
      movie.slug=slug;
      movie.source=source;
      movie.background_image=movie.background_image||movie.poster||movie.img;
      movie.method=movie.media_type=movie.name||movie.method==='tv'||movie.media_type==='tv'?'tv':'movie';
      movie.title=str(movie.title||movie.name||original.title||original.name||slug);
      movie.original_title=str(movie.original_title||movie.original_name||movie.title);
      movie.overview=str(movie.overview||original.overview||'').trim()||'Опис відсутній у Hikka.';
      movie.origin_country=Array.isArray(movie.origin_country)?movie.origin_country:[];
      if(movie.method==='tv'||movie.media_type==='tv'||movie.name){
        movie.name=movie.name||movie.title;
        movie.original_name=movie.original_name||movie.original_title;
        movie.seasons=rows(movie.seasons);
        if(!movie.seasons.length){
          movie.seasons=[{season_number:1,name:'Сезон '+releaseNumber(movie),
            episode_count:Math.max(0,+(movie.episodes_released==null?movie.number_of_episodes:movie.episodes_released)||0)}];
        }
        movie.number_of_seasons=1;
      }
      // Both Lampa Start and Description require these arrays, including on offline cards.
      movie.production_countries=rows(movie.production_countries);
      movie.production_companies=rows(movie.production_companies);
      movie.genres=rows(movie.genres);
      try{
        p.card=movie;p.id=movie.id;p.slug=slug;p.source=source;p.method=movie.method;
        job.ok({movie:movie,persons:{cast:[],crew:[]},videos:{results:[]},simular:{results:[]},recomend:{results:[]},
          collection:{results:[]},reactions:{result:[]},episodes:null,discuss:null});
      }catch(e){
        // A full/complite listener can throw after Lampa already mounted the card.
        var mounted=false;
        try{
          var root=p.activity&&p.activity.render&&p.activity.render();
          mounted=!!(root&&root.find&&root.find('.full-start-new__buttons,.full-start__buttons').length);
          if(mounted&&p.activity.loader)p.activity.loader(false);
        }catch(ignore){}
        if(L.Noty)note((mounted?'Помилка після відкриття':'Помилка картки')+' · '+str(e&&e.message).slice(0,120));
        if(!mounted&&job.fail)job.fail(e);
      }
    }
    function fallback(e){
      if(!opening.has(job))return;
      if(slug&&(original.title||original.name)){
        // Do not cache partial metadata. Retry details when the card is reopened.
        var copy=Object.assign({genres:[],overview:''},original,{source:source,slug:slug,id:'hua_'+slug});
        if(copy.seasons)copy.seasons=rows(copy.seasons);
        return show(copy);
      }
      opening.delete(job);
      error(e);
    }
    if(!slug)return fallback(Error('Немає ідентифікатора Hikka'));
    // A late response may populate the request cache, but must never open a second screen.
    if(preview&&preview.overview&&preview.title){
      job.previewTimer=setTimeout(function(){fallback(Error('Перевищено час очікування Hikka'));},2500);
    }
    request({action:'details',slug:slug},job).then(function(a){
      if(!opening.has(job))return;
      if(original.mal_id&&a.mal_id&&String(original.mal_id)!==String(a.mal_id)){
        cache.delete(JSON.stringify({action:'details',slug:slug}));
        return fallback(Error('Ідентифікатор MAL не збігається з постером'));
      }
      var merged=Object.assign({},a);
      if(!str(a.title_ua||a.title_en||a.title_ja).trim())merged.title_ua=original.title||original.name;
      if(!merged.title_en&&!merged.title_ja)merged.title_en=original.original_name||original.original_title;
      if(!merged.media_type)merged.media_type=original.media_type||original.method;
      if(!merged.image)merged.image=original.poster||original.img;
      if(!merged.background_image&&!merged.cover&&original.background_image&&original.background_image!==original.poster)
        merged.background_image=original.background_image;
      if(!merged.mal_id)merged.mal_id=original.mal_id;
      if(!merged.title_native)merged.title_native=original.hua_native;
      if(!merged.title_ja)merged.title_ja=original.hua_romaji;
      merged.hua_art_id=original.hua_art_id||original.tmdb_id||original.themoviedb_id;
      if(original.adult)merged.nsfw=true;
      if(!merged.year)merged.year=original.year;
      if(!merged.episodes_total)merged.episodes_total=original.number_of_episodes;
      if(merged.episodes_released==null)merged.episodes_released=original.episodes_released;
      var result=card(merged);
      if(!result.genres.length)result.genres=rows(original.genres);
      if(!result.overview.trim())result.overview=original.overview||'';
      rememberPreview(result);
      show(result);
    }).catch(fallback);
  }
  function seasons(c,ids,done){
    var slug=slugOf(c),requested=(Array.isArray(ids)?ids:[ids]).map(Number);
    var number=releaseNumber(Object.assign({},previews.get(slug)||{},typeof c==='object'?c:{},{slug:slug}));
    var target=requested.indexOf(number)>=0?number:requested.indexOf(1)>=0?1:0;
    if(!target||!slug)return done({});
    var list=[];
    function page(n){
      request({action:'episodes',slug:slug,page:n}).then(function(data){
        rows(data.list).forEach(function(x){
          if(+x.index>0)list.push({episode_number:+x.index,season_number:target,air_date:date(x.aired),name:str(x.title_ua||x.title_en||'Серія '+x.index)});
        });
        if(data.pagination&&n<data.pagination.pages&&n<100)return page(n+1);
        var result={};
        result[target]={season_number:target,episodes:list.sort(function(a,b){return a.episode_number-b.episode_number;})};
        done(result);
      },function(){done({});});
    }
    page(1);
  }
  function open(url,slug,query){
    L.Activity.push({component:'category_full',source:source,url:url,page:1,title:lines[url]||'Hikka UA',slug:slug,query:query});
  }
  function search(p,done){
    if(!p.query)return done([]);
    list({url:'search',query:p.query},function(row){row.title='Hikka UA';done(row.results.length?[row]:[]);},function(){done([]);});
  }
  function discovery(){
    return {title:'Hikka UA',params:{save:true},search:search,onCancel:function(){},
      onSelect:function(p,close){var c=p.element;if(close)close();L.Activity.push({component:'full',source:source,id:c.id,card:c,method:c.method,url:''});},
      onMore:function(p,close){if(close)close();open('search',null,p.query);}};
  }
  function actions(c,btn,root){
    var prev=L.Controller.enabled().name,slug=c.slug;
    function back(){L.Controller.toggle(prev);if(L.Controller.collectionFocus&&document.body.contains(btn[0]))L.Controller.collectionFocus(btn[0],root);}
    function choose(title,items){
      L.Select.show({title:title,items:items,onBack:back,onSelect:function(row){if(document.body.contains(btn[0]))row.run();else back();}});
    }
    function item(title,run){return {title:title,run:run};}
    function error(e){note(e.message);back();}
    function applyStatus(status){
      var f=L.Favorite,tag=tags[status];if(!tag)return;
      var flags=f.check(c)||{};
      Object.keys(tags).map(function(k){return tags[k];}).concat('continued').forEach(function(t){if(t!==tag&&flags[t])f.remove(t,c);});
      if(!flags[tag])f.add(tag,c);
    }
    function save(status,num){
      choose('Записати в Hikka · '+states[status]+' · '+num+' серій?',[
        item('Скасувати',back),item('Підтвердити',function(){
          request({action:'save',slug:slug,status:status,episodes:num}).then(function(){applyStatus(status);note('Статус збережено');back();},error);
        })]);
    }
    function edit(){
      choose('Статус Hikka',Object.keys(states).map(function(st){
        return item(states[st],function(){
          if(c.method==='movie')return save(st,st==='completed'?1:0);
          if(st==='completed'&&c.number_of_episodes&&c.status==='Ended')return save(st,c.number_of_episodes);
          L.Input.edit({title:'Переглянуто серій',value:'0',free:true},function(val){
            if(!/^\d{1,4}$/.test(val)||+val>c.episodes_released)return error(Error('Перевірте кількість серій'));
            save(st,+val);
          });
        });
      }));
    }
    var items=[item('Франшиза',function(){open('franchise',slug);}),item('Схожі аніме',function(){open('recommendations',slug);}),
      item('Мій статус у Hikka',function(){
        request({action:'watch',slug:slug}).then(function(x){
          choose((states[x.status]||'Без статусу')+' · '+x.episodes+' серій',[item('Застосувати статус у Lampa',function(){applyStatus(x.status);back();}),item('Назад',back)]);
        },error);
      }),item('Змінити статус у Hikka та Lampa',edit)];
    choose('Hikka UA',items);
  }
  // Preserve the Hikka slug, MAL ID and local episode numbering of each release.
  function relatedReleases(c,data){
    var types={tv:'Серіал',ona:'ONA',movie:'Фільм',ova:'OVA',special:'Спецвипуск',tv_special:'Спецвипуск'};
    var slug=slugOf(c),seen=new Set(),items=[];
    var entries=rows(data.list).map(function(row){return row.anime||row;});
    var current=entries.find(function(a){return a.slug===slug;})||c;
    // Older Sync Workers return a flat franchise, including crossovers and spin-offs.
    function names(a){
      return [a.title_en||a.original_title,a.title_ua||a.title,a.title_ja].map(function(name){
        return str(name).toLowerCase().split(/:\s+|：|\s+[-–—]\s+|\s+(?:(?:season|сезон|part|частина)\s*\d+|\d+(?:st|nd|rd|th|[ -]й)?\s*(?:season|сезон)|ova\b|special\b|the movie\b)/)[0]
          .replace(/\s+\d+$/,'').replace(/\s+/g,' ').trim();
      }).filter(Boolean);
    }
    var allowed=new Set([slug]);
    if(Array.isArray(data.relations)){
      var bySlug=new Map(entries.map(function(a){return [a.slug,a];}));
      var next=new Map(),parent=new Map();
      function link(a,b){
        if(!next.has(a))next.set(a,[]);
        next.get(a).push(b);
      }
      rows(data.relations).forEach(function(r){
        if(r.content_type!=='anime'||r.related_content_type!=='anime')return;
        var a=r.slug,b=r.related_slug;
        if(!bySlug.has(a)||!bySlug.has(b))return;
        if(r.relation_type==='sequel'){link(a,b);link(b,a);}
        else if(['summary','side_story','alternative_version'].includes(r.relation_type)&&
                ['movie','ova','special','tv_special'].includes(bySlug.get(b).media_type)){
          link(a,b);
          parent.set(b,parent.has(b)&&parent.get(b)!==a?null:a);
        }
      });
      // Only climb from the opened extra. A shared special must not join two series.
      var id=slug;
      while(parent.get(id)&&!allowed.has(parent.get(id))){
        id=parent.get(id);
        allowed.add(id);
      }
      // Set.forEach visits additions too, including specials attached to other specials.
      allowed.forEach(function(key){(next.get(key)||[]).forEach(function(other){allowed.add(other);});});
    }else{
      var keys=names(current);
      entries.forEach(function(a){
        if(names(a).some(function(name){return keys.includes(name);}))allowed.add(a.slug);
      });
    }
    entries.forEach(function(a){
      if(!a.slug||!allowed.has(a.slug)||seen.has(a.slug)||a.nsfw||!Object.prototype.hasOwnProperty.call(types,a.media_type))return;
      seen.add(a.slug);
      items.push(card(a));
    });
    if(!seen.has(slug))items.push(c);
    function stamp(x){return x.first_air_date||x.release_date||String(x.year||'9999');}
    items.sort(function(a,b){
      return stamp(a).localeCompare(stamp(b))||releaseNumber(a)-releaseNumber(b);
    });
    var at=items.findIndex(function(x){return slugOf(x)===slug;});
    var first=items.find(function(x){return x.hua_media==='tv'||x.hua_media==='ona';});
    var prefix=first&&first.title?first.title+': ':'';
    return items.map(function(x,i){
      var type=types[x.hua_media],num=releaseNumber(x);
      var label=prefix&&x.title.indexOf(prefix)===0?x.title.slice(prefix.length):x.title;
      if(['tv','ona'].includes(x.hua_media)&&(num>1||first===x))type='Сезон '+num;
      return {card:x,previous:i<at,type:type,label:label};
    }).filter(function(row){return slugOf(row.card)!==slug;});
  }
  var releaseController;
  // Follow this card's UA Local grid, including late searches and changes of scale.
  // When there is no grid, CSS uses the same breakpoints and 16:9 previews.
  function followTileSize(start,rail){
    var tile,resize,changes;
    function measure(){
      var rect=tile&&tile.getBoundingClientRect();
      if(rect&&rect.width&&rect.height){
        rail.style.setProperty('--hua-w',rect.width+'px');
        rail.style.setProperty('--hua-h',rect.height+'px');
        rail.style.fontSize=window.getComputedStyle(tile).fontSize;
      }else{
        rail.style.removeProperty('--hua-w');
        rail.style.removeProperty('--hua-h');
        rail.style.removeProperty('font-size');
      }
    }
    function find(){
      var next=start.querySelector('.ual-grid .ual-tile');
      if(next===tile)return;
      if(resize)resize.disconnect();
      tile=next;
      if(tile&&resize)resize.observe(tile);
      measure();
    }
    if(window.ResizeObserver)resize=new ResizeObserver(measure);
    if(window.MutationObserver){
      changes=new MutationObserver(find);
      changes.observe(start,{childList:true,subtree:true});
    }
    find();
    return function(){
      if(changes)changes.disconnect();
      if(resize)resize.disconnect();
    };
  }
  function appendReleaseRow(full,rail,nearest,start){
    var stopSizing;
    var C=L.Controller,last=nearest;
    var section=$('<div class="hua-releases"><div class="hua-releases__title">Сезони та інші релізи</div></div>').append(rail);
    function shift(dir){
      var next=dir<0?last.previousElementSibling:last.nextElementSibling;
      if(next)C.collectionFocus(next,rail);
      else if(dir<0)full.emit('left');
    }
    var row={
      render:function(js){return js?section[0]:section;},
      destroy:function(){
        if(releaseController===row){C.add('hua_releases',{});releaseController=null;}
        if(stopSizing)stopSizing();
        section.remove();
      },
      toggle:function(){
        releaseController=row;
        full.active=full.items.indexOf(row);
        full.scroll.update(section[0]);
        C.add('hua_releases',{link:row,toggle:function(){
          C.collectionSet(rail);
          C.collectionFocus(last,rail);
        },left:function(){shift(-1);},right:function(){shift(1);},
        up:function(){full.emit('up');},back:function(){full.emit('back');}});
        C.toggle('hua_releases');
      }
    };
    rail.children().on('hover:focus focus',function(){last=this;});
    // Lampa uses items.length as the cursor for lazy loading its own rows.
    var pending;
    function append(){
      if(full.rows&&full.items.length<full.rows.length)return;
      if(full.unuse&&pending)full.unuse(pending);
      if(full.items.indexOf(row)!==-1)return;
      if(start)stopSizing=followTileSize(start,rail[0]);
      full.scroll.append(section[0]);
      full.items.push(row);
      rail[0].scrollLeft=Math.max(0,nearest.offsetLeft-rail[0].offsetLeft-rail[0].clientWidth/3);
    }
    if(full.rows&&full.items.length<full.rows.length){pending={onScroll:append};full.use(pending);}
    else append();
  }
  function seasonRail(root,c,bar,activity,full){
    var slug=slugOf(c);
    if(!slug||c.has_franchise===false||bar.data('hua-rail'))return;
    bar.data('hua-rail',true);
    request({action:'franchise',slug:slug,relations:true}).then(function(data){
      if(!document.body.contains(bar[0])||root.find('.hua-seasons').length)return;
      var links=relatedReleases(c,data);
      if(!links.length)return;
      if(!document.getElementById('hua-season-style')){
        $('<style id="hua-season-style"></style>').text([
          '.hua-releases{padding:0 1.5em 2em}.hua-releases__title{font-size:1.3em;font-weight:600;margin:0 0 .6em .2em}',
          '.hua-seasons{display:grid;grid-auto-flow:column;grid-auto-columns:var(--hua-w,calc((100% - 3.44em)/5));grid-column-gap:.86em;overflow-x:auto;max-width:100%;padding:.25em .47em;margin:.35em 0 .6em;scrollbar-width:none}',
          '@media(max-width:950px){.hua-seasons{grid-auto-columns:var(--hua-w,calc((100% - 2.58em)/4))}}',
          '@media(max-width:720px),(orientation:portrait){.hua-seasons{grid-auto-columns:var(--hua-w,calc((100% - .86em)/2))}}',
          '.hua-seasons::-webkit-scrollbar{display:none}',
          '.hua-season{display:block;min-width:0;height:var(--hua-h,auto);overflow:hidden;border-radius:.8em;box-sizing:border-box;color:#fff;cursor:pointer}',
          '.hua-season__view{position:relative;padding-top:56.25%;overflow:hidden;border-radius:.8em;background:linear-gradient(135deg,#315963,#172234)}',
          '.hua-season img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%}',
          '.hua-season__view span{position:absolute;top:.52em;left:.55em;background:#0a1326d9;color:#fff;font-weight:600;padding:.19em .5em;border-radius:.55em;font-size:.95em}',
          '.hua-season small,.hua-season b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
          '.hua-season b{font-size:1em;margin:.62em .16em .56em;font-weight:600}',
          '.hua-season small{font-size:.85em;margin:0 .2em .55em;padding-top:.62em;border-top:.29em solid #ffffff35;color:#d5dce5}',
          '.hua-season.focus,.hua-season:focus{outline:0;background:#ffffff12;box-shadow:0 0 0 .16em var(--sk-a,#fff)}'
        ].join('')).appendTo('head');
      }
      var rail=$('<div class="hua-seasons" role="group" aria-label="Сезони, фільми та спецвипуски"></div>');
      var nearest;
      links.forEach(function(row){
        var x=row.card,last=0;
        rememberPreview(x);
        var tile=$('<div class="hua-season selector" role="button"></div>').attr('aria-label',row.type+' · '+x.title).appendTo(rail);
        if(!nearest||row.previous)nearest=tile[0];
        var view=$('<div class="hua-season__view"></div>').appendTo(tile);
        var picture=x.background_image||x.poster;
        if(/^https:\/\//i.test(picture))$('<img alt="" loading="lazy" decoding="async">').on('error',function(){
          if(this.getAttribute('src')!==x.poster&&/^https:\/\//i.test(x.poster))this.src=x.poster;
          else this.remove();
        }).attr('src',picture).appendTo(view);
        $('<span></span>').text(row.type).appendTo(view);
        $('<b></b>').text(row.label).appendTo(tile);
        var when=x.year|| (x.status==='Planned'?'Анонс':'');
        $('<small></small>').text((row.previous?'‹ Попередній':'Наступний ›')+(when?' · '+when:'')).appendTo(tile);
        tile.on('hover:focus focus',function(){
          var r=rail[0].getBoundingClientRect(),b=this.getBoundingClientRect();
          if(b.left<r.left)rail[0].scrollLeft+=b.left-r.left-4;
          else if(b.right>r.right)rail[0].scrollLeft+=b.right-r.right+4;
        }).on('hover:enter click',function(){
          if(Date.now()-last<350)return;
          last=Date.now();
          L.Activity.push({component:'full',source:source,method:x.method,id:x.id,slug:x.slug,card:x,url:''});
        });
      });
      var start=bar.closest('.full-start-new,.full-start');
      if(full&&Array.isArray(full.items)&&full.scroll&&full.scroll.append&&full.emit&&full.use){
        return appendReleaseRow(full,rail,nearest,start[0]);
      }
      // Older layouts have a single scrollable detail container.
      (start.length?start:root).append(rail);
      if(nearest)rail[0].scrollLeft=Math.max(0,nearest.offsetLeft-rail[0].offsetLeft-rail[0].clientWidth/3);
      var active=L.Activity.active&&L.Activity.active();
      if((!active||active.activity===activity)&&L.Controller.collectionAppend&&L.Controller.enabled().name==='full_start'){
        L.Controller.collectionAppend(rail.children());
      }
    }).catch(function(){ /* A missing franchise must not block the title. */ });
  }
  // Bundled in both standalone catalogs. One lookup per TMDB identity, even
  // when the banner, the native card and Skin request it at the same time.
  function tmdbArt(){
    if(L.Api.uaBackdropV1)return L.Api.uaBackdropV1;
    var saved=new Map(),jobs=new Map();
    function paths(primary,gallery,poster){
      var out=[];
      function file(p){
        return typeof p==='string'&&/^\/?[\w-]+\.(jpe?g|webp|png|avif)$/i.test(p)?'/'+p.replace(/^\//,''):'';
      }
      var cover=file(poster);
      function add(p){
        var url=file(p);
        if(url&&url!==cover&&out.length<3&&out.indexOf(url)<0)out.push(url);
      }
      primary.forEach(add);
      if(Array.isArray(gallery)&&out.length<3){
        var ranked=[];
        gallery.forEach(function(f,i){
          if(!f)return;
          var p=file(typeof f==='string'?f:f.file_path);
          var ratio=f.width&&f.height?f.width/f.height:+f.aspect_ratio;
          if(!p||p===cover||ratio&&ratio<1.3)return;
          var score=(!f.iso_639_1?40:f.iso_639_1==='uk'?20:0)+
            (ratio&&Math.abs(ratio-16/9)<0.1?15:0)+Math.min(+f.width||0,1920)/120+(+f.vote_average||0);
          ranked.push({path:p,score:score,index:i});
        });
        ranked.sort(function(a,b){return b.score-a.score||a.index-b.index;});
        ranked.forEach(function(f){add(f.path);});
      }
      return out;
    }
    function once(key,work,done){
      var hit=saved.get(key);
      if(hit&&hit.until>Date.now())return done(hit.paths[0]||'',hit.paths.slice(1));
      if(jobs.has(key))return jobs.get(key).push(done);
      var callbacks=[done],timer=setTimeout(function(){finish([]);},8500);
      jobs.set(key,callbacks);
      function active(){return jobs.get(key)===callbacks;}
      function finish(list){
        if(!active())return;
        clearTimeout(timer);
        jobs.delete(key);
        if(saved.size>=80)saved.delete(saved.keys().next().value);
        saved.set(key,{paths:list,until:Date.now()+(list.length?3600000:15000)});
        callbacks.forEach(function(cb){try{cb(list[0]||'',list.slice(1));}catch(ignore){}});
      }
      function get(url,params,receive){
        if(!active())return;
        var settled=false;
        function reply(data){
          if(settled||!active())return;
          settled=true;
          try{receive(data);}catch(ignore){finish([]);}
        }
        try{L.Api.sources.tmdb.get(url,params,reply,function(){reply(null);});}
        catch(ignore){reply(null);}
      }
      try{work(get,finish);}catch(ignore){finish([]);}
    }
    function resolve(type,id,done,season,year){
      if(!Number.isSafeInteger(id)||id<=0||!L.Api.sources.tmdb||!L.Api.sources.tmdb.get)return done('',[]);
      var url=type+'/'+id,langs='null,uk,en,ja';
      once(url+(season?'/s'+season+'/'+year:''),function(get,finish){
        function valid(data){return data&&+data.id===id&&!data.adult&&(!data.media_type||data.media_type===type);}
        get(url,{filter:{append_to_response:'images',include_image_language:langs}},function(data){
          if(!valid(data))return finish([]);
          if(season&&!(Array.isArray(data.seasons)&&data.seasons.some(function(s){
            return s&&+s.season_number===season&&+String(s.air_date).slice(0,4)===year;
          })))return finish([]);
          var gallery=data.images&&data.images.backdrops;
          var list=paths([data.backdrop_path],gallery,data.poster_path);
          if(list.length||Array.isArray(gallery))return finish(list);
          // Some Lampa builds omit appended images from the detail response.
          get(url+'/images',{filter:{include_image_language:langs}},function(images){
            finish(valid(images)?paths([],images.backdrops,data.poster_path):[]);
          });
        });
      },done);
    }
    function upgrade(img,c,lookup){
      if(!img||img.__uaBackdrop===c||!L.TMDB||!L.TMDB.image)return;
      img.__uaBackdrop=c;
      var old=img.src;
      function active(){
        return img.__uaBackdrop===c&&document.body.contains(img)&&
          (img.src===old||/img_broken\.svg/.test(img.src));
      }
      lookup(c,function(path,other){
        var list=[path].concat(other||[]);
        function next(){
          if(!active()||!list.length)return;
          var p=list.shift();
          if(!p)return;
          var url=L.TMDB.image('t/p/w1280'+p);
          if(!url||url===old)return next();
          var probe=new Image();
          probe.referrerPolicy='no-referrer';
          probe.onerror=next;
          probe.onload=function(){
            if(!active())return;
            if(probe.naturalWidth<=probe.naturalHeight)return next();
            img.style.display='';
            img.src=url;
          };
          probe.src=url;
        }
        next();
      });
    }
    return L.Api.uaBackdropV1={paths:paths,once:once,resolve:resolve,upgrade:upgrade};
  }
  // Identity is used only to fetch artwork. Never replace the Hikka card or its season.
  function artId(c){
    var explicit=Number(c.hua_art_id||c.tmdb_id||c.themoviedb_id);
    if(Number.isSafeInteger(explicit)&&explicit>0)return explicit;
    if(c.method==='movie'||c.media_type==='movie'||!c.mal_id)return 0;
    var mal=+c.mal_id,known={52299:127532,58567:127532,52211:204832,55813:204832,
      54492:220542,58514:220542,61987:220542,34572:73223,61967:73223};
    if(known[mal])return known[mal];
    var plans=S.get('ua_verified_seasons_v1',[]);
    var hits=Array.isArray(plans)?plans.filter(function(p){
      return p&&Number.isSafeInteger(p.tm)&&p.tm>0&&Array.isArray(p.mal)&&p.mal.indexOf(mal)>=0;
    }):[];
    return hits.length===1?hits[0].tm:0;
  }
  function artName(title){
    var value=str(title).toLowerCase();
    if(value.normalize)value=value.normalize('NFKC');
    return value.replace(/['’‘`]/g,'').replace(/[\s.:,!?~"–—_()\[\]・。、「」-]+/g,' ').trim();
  }
  function getBackdrop(c,done){
    var tm=L.Api.sources.tmdb;
    if(!tm||!tm.get||!c||c.source!==source||c.adult)return done('');
    var art=tmdbArt(),id=artId(c),type=c.method==='movie'||c.media_type==='movie'?'movie':'tv',year=+c.year;
    if(id)return art.resolve(type,id,done);
    if(!year||!slugOf(c)||!['movie','tv','ona'].includes(c.hua_media))return done('');
    var names=[],queries=[],season=type==='tv'?releaseNumber(c):1;
    function add(title,lang){
      var name=artName(title);
      if(name.length<2||names.indexOf(name)>=0)return;
      names.push(name);
      queries.push({query:encodeURIComponent(str(title)),langs:lang});
    }
    add(c.hua_native,'ja-JP');
    var english=c.original_title||c.original_name;
    if(season>1){
      // A later season can be part of an older TMDB show. Only remove an
      // explicit season suffix, then verify its season number AND air year.
      var base=str(english).replace(/\s*[:–-]?\s+(?:season\s*\d+|\d+(?:st|nd|rd|th)\s+season|s\d+)$/i,'');
      if(base!==english)add(base,'en-US');
    }
    add(english,'en-US');
    add(c.title||c.name,'uk-UA');
    add(c.hua_romaji,'en-US');
    if(!queries.length)return done('');
    art.once('hua/'+type+'/'+slugOf(c)+'/'+year,function(get,finish){
      var index=0;
      function search(){
        if(index>=Math.min(queries.length,3))return finish([]);
        get('search/'+type,queries[index++],function(data){
          if(!data||!Array.isArray(data.results))return finish([]);
          var matches=rows(data.results).filter(function(x){
            var start=+String(x.release_date||x.first_air_date||'').slice(0,4);
            return !x.adult&&(!x.media_type||x.media_type===type)&&x.original_language==='ja'&&
              Array.isArray(x.genre_ids)&&x.genre_ids.indexOf(16)>=0&&
              (start===year||season>1&&start>0&&start<year)&&
              [x.original_title||x.original_name,x.title||x.name].some(function(n){return names.indexOf(artName(n))>=0;});
          });
          if(!matches.length)return search();
          if(matches.length!==1)return finish([]);
          var row=matches[0],check=season>1&&(+String(row.first_air_date).slice(0,4)<year||
            (base!==english&&artName(row.name||row.original_name)===artName(base)));
          var list=art.paths([row.backdrop_path],null,row.poster_path);
          if(!check&&list.length)return finish(list);
          art.resolve(type,+row.id,function(path,others){
            finish(path?[path].concat(others):[]);
          },check?season:0,year);
        });
      }
      search();
    },done);
  }
  // Lampa refreshes the active source on Home if its component is already
  // "main". Only the configured home source should use that component.
  function openTab(){
    L.Activity.push({component:'category',source:source,url:'',title:'Hikka UA',page:1});
  }
  function legacyHome(e){
    // Older sidebar scripts and saved sessions can still open Hikka as main.
    if(!e||e.type!=='action'||e.action!=='main'||typeof e.abort!=='function')return;
    var current=L.Activity.active();
    if(!current||current.component!=='main'||current.source!==source)return;
    var home=S.field('source');
    if(!home||home===source)return;
    var title=L.Lang.translate('title_main')+' - '+home.toUpperCase();
    e.abort();
    L.Activity.push({component:'main',source:home,url:'',title:title,page:1});
  }
  function init(){
    if(!L.Api||!L.Api.sources||L.Api.sources[source])return;
    var provider={main:function(p,ok,fail){return feed(p,ok,fail,true);},category:feed,list:list,full:full,seasons:seasons,getBackdrop:getBackdrop,search:search,discovery:discovery,
      clear:function(){cancelFull();},menu:function(p,ok){ok([]);},menuCategory:function(p,ok){ok([]);}};
    L.Api.sources[source]=provider;
    L.Listener.follow('menu',legacyHome);
    registerChannels();
    var choices=L.Params.values.source||{tmdb:'TMDB'};
    choices[source]='Hikka UA';L.Params.select('source',choices,(L.Params.defaults||{}).source||'tmdb');
    var icon='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 3h5v7h8V3h5v18h-5v-7H8v7H3z"/></svg>';
    var A=L.SettingsApi;
    A.addComponent({component:source,name:'Hikka UA',icon:icon});
    function button(key,title,fn){
      A.addParam({component:source,param:{name:'hua_'+key,type:'button'},field:{name:title},onChange:fn});
    }
    A.addParam({component:source,param:{name:'kbua_channels_hikka',type:'trigger',default:true},
        field:{name:'Інтеграція Hikka UA',description:'Показувати вибрані канали Hikka на головній КіноБази. Потрібен плагін КіноБаза.'}});
    A.addParam({component:source,param:{name:'hua_channels_edit',type:'button'},
      field:{name:'Канали Hikka UA',description:'Змініть порядок або видимість. Для інших головних перезапустіть Lampa. Штатний порядок має пріоритет.'},
      onChange:manageChannels});
    ['ongoing','ua','schedule','top','soon','library'].forEach(function(k){button(k,lines[k],function(){open(k);});});
    button('account','Перевірити акаунт Hikka',function(){
      request({action:'me'}).then(function(x){note(str(x.username));},function(e){note(e.message);});
    });
    button('source','Основне джерело',function(){
      var prev=L.Controller.enabled().name;
      function back(){L.Controller.toggle(prev);}
      L.Select.show({title:'Основне джерело',items:Object.keys(choices).map(function(k){return {title:choices[k],value:k,selected:S.get('source')===k};}),
        onBack:back,onSelect:function(x){S.set('source',x.value);back();note('Відкрийте головну сторінку заново');}});
    });
    A.addParam({component:source,param:{name:'hua_relay',type:'trigger',default:true},
      field:{name:'Каталог через підключений Sync Worker',description:'Для акаунта потрібен Worker із секретом HIKKA_TOKEN.'},
      onChange:function(){cache.clear();}});
    L.Listener.follow('activity',function(e){
      if(!e||!e.object)return;
      if(e.type==='init'&&(e.component||e.object.component)==='full')bindPoster(e.object);
      if(e.type==='destroy')cancelFull(e.object);
    });
    L.Listener.follow('full',function(e){
      var c=e.data&&e.data.movie;
      if(!/^(complite|complete)$/.test(e.type)||!c||c.source!==source||!e.object||!e.object.activity)return;
      var root=e.object.activity.render(),bar=root.find('.full-start-new__buttons,.full-start__buttons').first();
      if(!c.adult&&!c.backdrop_path)tmdbArt().upgrade(root.find('img.full-start__background')[0],c,getBackdrop);
      if(!bar.length||bar.find('.hua-actions').length)return;
      seasonRail(root,c,bar,e.object.activity,e.link||e.object.activity.component);
      var btn=$('<div class="full-start__button selector hua-actions">'+icon+'<span>Hikka</span></div>').appendTo(bar),last=0;
      btn.on('hover:enter click',function(){if(Date.now()-last>300){last=Date.now();actions(c,btn,root);}});
    });
  }
  // A Hikka part is its own title, not necessarily a complete TMDB season.
  async function release(c,future){
    var a=await request({action:'details',slug:slugOf(c)});
    var n=+a.episodes_released,latest;
    rows(a.schedule).forEach(function(x){
      if(!(x.episode>0&&x.airing_at>0))return;
      var ep={season_number:1,episode_number:+x.episode,air_date:date(x.airing_at)};
      if(x.airing_at*1000>Date.now()){if(future)future(ep);}
      else if(ep.episode_number===n)latest=ep;
    });
    if(!latest&&n>0){
      var page=await request({action:'episodes',slug:a.slug,page:1});
      var first=rows(page.list)[0],number=first&&+first.index===1?Math.ceil(n/20):1;
      if(number>1)page=await request({action:'episodes',slug:a.slug,page:number});
      var item=rows(page.list).find(function(e){return +e.index===n&&e.aired>0&&e.aired*1000<=Date.now();});
      if(item)latest={season_number:1,episode_number:n,air_date:date(item.aired)};
    }
    return latest?{name:c.name,slug:a.slug,provider:'Hikka UA',last_episode_to_air:latest}:null;
  }
  window.HikkaUA={version:'1.1',release:release,manageChannels:manageChannels,open:openTab};
  if(window.appready)init();else L.Listener.follow('app',function(e){if(e.type==='ready')init();});
})(window.Lampa);
