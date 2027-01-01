// Sync 1.7.5 — Lampa / Siaivo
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
  function read(k){
    var d=JSON.parse(localStorage.getItem(k)||'null');
    if(d){d.meta=d.meta||{};if(!d.v11)d.cursor=0;}
    return d;
  }
  function save(k,d){localStorage.setItem(k,JSON.stringify(d));}
  function setting(key){return !/^(false|0)$/.test(String(S.get('sync_'+key,key!=='ua_audio')));}
  function allowed(k){if(k.indexOf('m:')===0)return setting('progress');if(k.indexOf('a:')===0)return true;if(k.indexOf('s:')===0)return setting('stats_cloud');return setting(k.indexOf('t:')===0?'progress':k.indexOf('f:history:')===0?'history':'bookmarks');}
  function api(d,path,body){
    return new Promise(function(resolve,reject){
      var xhr=new XMLHttpRequest();
      xhr.open('POST',d.url+'/'+path,true);
      xhr.timeout=18000;
      xhr.setRequestHeader('Content-Type','application/json');
      if(d.token)xhr.setRequestHeader('Authorization','Bearer '+d.token);
      xhr.onload=function(){
        if(xhr.status!==200)return reject(Error(xhr.status===426?'оновіть плагін до 1.1':xhr.status===401?'пристрій відключено':xhr.status===403?'код недійсний або прострочений':'HTTP '+xhr.status));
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
    if(!/^-?\d{1,20}$/.test(hash)||!+hash||!t||!(t.duration>=0&&t.duration<1e8&&(t.duration||t.percent===100||t.percent===0))||!isFinite(t.time))return;
    var time=Math.max(0,Math.min(t.duration,+t.time));
    var r={key:'t:'+hash,time:Math.round(time),duration:Math.round(t.duration),
      percent:Math.min(100,Math.max(0,+t.percent||(t.duration?time*100/t.duration:0))),updated:stamp};
    if(typeof t.card==='string'&&t.card.length<200)r.card=t.card;
    ['season','episode'].forEach(function(k){if(t[k]!=null&&isFinite(t[k]))r[k]=+t[k];});
    return r;
  }
  function favorite(tag,c,stamp){
    if(tags.indexOf(tag)<0||!c||c.id==null||!/^[-\w.]{1,100}$/.test(c.id))return;
    var card={};
    'id source title name original_title original_name release_date first_air_date poster_path backdrop_path vote_average media_type method imdb_id slug kinobaza_id themoviedb_id tmdb_id mal_id myanimelist_id format year'.split(' ').forEach(function(k){
      if(typeof c[k]==='string')card[k]=c[k].slice(0,180);
      else if(typeof c[k]==='number')card[k]=c[k];
    });
    if(c.source==='hikka_ua'){
      ['mal_id','poster','img','number_of_seasons','number_of_episodes','episodes_released'].forEach(function(k){
        if(typeof c[k]==='number'||typeof c[k]==='string'&&/^https:\/\/cdn\.hikka\.io\//.test(c[k]))card[k]=c[k];
      });
    }
    var key=['f',tag,String(c.source||'tmdb').slice(0,40),c.name?'tv':'movie',c.id].join(':');
    if(JSON.stringify(card).length<5400)return {key:key,card:card,updated:stamp};
  }
  function collect(d){
    if(d.episodeMaps)Object.values(rules()).forEach(function(r){queue(d,r);});
    if(T&&T.filename&&setting('progress')){
      var all=S.get(T.filename(),{})||{};
      Object.keys(all).forEach(function(h){
        var t=all[h];if(t)queue(d,position(h,t,+t.updated||1));
      });
    }
    if(F&&F.full){
      var full=F.full();
      (full.card||[]).forEach(function(c){
        var flags=F.check(c)||{};
        tags.forEach(function(tag){
          if(!flags[tag])return;
          var r=favorite(tag,c,1);
          if(!r||d.meta[r.key])return;
          r.rank=-(full[tag]||[]).indexOf(c.id);
          queue(d,r);
        });
      });
    }
  }
  function order(d){
    if(!F||!F.full||!F.read||L.Account&&L.Account.Permit&&L.Account.Permit.sync)return;
    var full=F.full(),changed=false,ranks={};
    Object.keys(d.meta).forEach(function(k){
      var m=d.meta[k];
      if(k.indexOf('f:')===0&&!m.deleted&&allowed(k))ranks[k.split(':')[1]+':'+m.id]=m.rank;
    });
    tags.forEach(function(tag){
      var ids=full[tag];if(!Array.isArray(ids))return;
      var before=ids.join(',');
      ids.sort(function(a,b){
        var x=ranks[tag+':'+a],y=ranks[tag+':'+b];
        return (y==null?-Infinity:y)-(x==null?-Infinity:x);
      });
      if(before!==ids.join(','))changed=true;
    });
    if(changed){S.set('favorite',full);F.read();}
  }
  function remember(d,r){
    if(r.key.indexOf('f:')===0){
      d.meta[r.key]={updated:r.updated,id:r.card.id,added:r.added||0,rank:r.rank==null?r.updated:r.rank,deleted:!!r.deleted};
    }else d.meta[r.key]=r;
  }
  function apply(r,d){
    if(r.key.indexOf('s:')===0){d.meta[r.key]=r;return;}
    if(!allowed(r.key)||d.pending[r.key]&&d.pending[r.key].updated>r.updated)return;
    if(r.key.indexOf('m:')===0){saveMapping(r);remember(d,r);return;}
    if(r.key.indexOf('t:')===0){
      var h=r.key.slice(2);
      if(!T||!T.update||!/^[-]?\d+$/.test(h))return;
      if(playing&&String(playing.hash)===h)return;
      var current=T.view(h);
      if(current&&current.updated>=r.updated)return;
      T.update(Object.assign({},r,{hash:h,received:true}));
    }else{
      var old=d.meta[r.key];
      if(old&&old.updated>r.updated)return;
      remember(d,r);
      if(r.key.indexOf('f:')!==0)return;
      var tag=r.key.split(':')[1],c=r.card;
      if(!F||!favorite(tag,c,1))return;
      if(states[tag]){
        if(!r.deleted&&r.updated>+S.get(cardKey(c)+'_date',0))S.set(cardKey(c)+'_date',r.updated);
        repaint();
      }
      var present=(F.check(c)||{})[tag];
      if(r.deleted){
        if(present&&F.remove){
          F.remove(tag,c);
          if(states[tag]&&!status(c))S.set(cardKey(c)+'_cleared',true);
        }
      }
      else if(states[tag]&&setting('exclusive')&&F.remove){
        var winner=tag,stamp=r.updated;
        Object.keys(states).forEach(function(other){
          var entry=d.meta[favorite(other,c,1).key];
          if(entry&&!entry.deleted&&(entry.updated>stamp||entry.updated===stamp&&other>winner)){
            stamp=entry.updated;winner=other;
          }
        });

        var flags=F.check(c)||{};
        Object.keys(states).forEach(function(other){
          if(other!==winner&&flags[other])F.remove(other,c);
        });
        if(!(F.check(c)||{})[winner])F.add(winner,c);
        S.set(cardKey(c)+'_cleared',false);
      }else if(!present)F.add(tag,c);
    }
  }
  function later(){
    if(scheduled)return;
    scheduled=setTimeout(function(){scheduled=null;sync(false);},1500);
  }
  var lastPosition=Object.create(null);
  function enqueue(r){
    if(applying||!r||!allowed(r.key))return;
    var k=profile(),d=manualBatch?batchDevice:read(k);if(!d)return;
    if(r.key.indexOf('t:')===0){
      // Some cores round all updates of an episode to the same minute.
      var id=k+':'+r.key,previous=Math.max(lastPosition[id]||0,d.pending[r.key]&&d.pending[r.key].updated||0);
      r.updated=Math.max(previous+1,Date.now(),r.updated);
      lastPosition[id]=r.updated;
    }else{
      var old=d.pending[r.key]||d.meta[r.key];
      if(old&&r.updated<=old.updated)r.updated=old.updated+1;
      r.added=old&&!old.deleted?old.added||0:r.updated;
      r.rank=r.updated;
      remember(d,r);
    }
    try{queue(d,r);if(!manualBatch){save(k,d);later();}}
    catch(e){note('не вдалося зберегти чергу · перевірте вільне місце');}
  }
  async function sync(manual,restore){
    var k=profile(),d=read(k);
    if(!d||busy||restoring){if(manual)note(busy||restoring?'обмін триває':'спочатку підключіть Telegram');return;}
    busy=true;
    try{
      if(!d.v11||d.episodeMaps==null||!d.cloud14||!d.audioRules||manual||Object.keys(d.pending).length){
        var health=await api({url:d.url},'health',{});
        if(health.version!=='1.1')throw Error('оновіть сервер Sync до 1.1');
        var fresh=read(k);
        if(profile()!==k||!fresh||fresh.token!==d.token)return;
        d=fresh;d.episodeMaps=!!health.episodeMaps;
        if(d.episodeMaps)Object.values(rules()).forEach(function(r){
          if(!d.meta[r.key]||d.meta[r.key].updated<r.updated)queue(d,r);
        });
        d.audioRules=!!health.audioRules;d.cloud14=health.release==="1.4";save(k,d);
      }
      if(d.cloud14){uploadTime(d);save(k,d);}
      if(manual||restore){
        d.cursor=0;
        if(!restore)collect(d);
        save(k,d);
      }
      function sendable(key){return allowed(key)&&(d.episodeMaps||key.indexOf('m:')!==0);}
      var count=0,more=true;
      while(more){
        var audio=d.cloud14&&setting('ua_audio')?Object.values(d.audio||{}).slice(0,12):[];
        var batch=Object.keys(d.pending).filter(sendable).slice(0,30).map(function(key){return d.pending[key];});
        var page=await api(d,'sync',{version:'1.1',cursor:d.cursor,items:batch,audio:audio});
        if(page.version!=='1.1')throw Error('оновіть сервер Sync до 1.1');
        var latest=read(k);
        if(k!==profile()||!latest||latest.token!==d.token)return;
        d=latest;
        if(page.release==='1.4'&&page.audioEnabled)audio.forEach(function(x){
          d.reported=d.reported||{};d.reported[x.key]=x.height;
          if(d.audio&&d.audio[x.key]&&d.audio[x.key].height===x.height)delete d.audio[x.key];
        });
        batch.forEach(function(r){if(d.pending[r.key]&&d.pending[r.key].updated===r.updated)delete d.pending[r.key];});
        applying=true;
        try{
          var merged={};
          page.items.concat(page.winners||[]).forEach(function(r){
            if(!preferenceRecord(r.key))merged[r.key]=r;
          });
          Object.keys(merged).forEach(function(key){apply(merged[key],d);});
          if(Object.keys(merged).some(function(key){return key.indexOf('f:')===0;}))order(d);
        }finally{applying=false;}
        count+=page.items.length;
        d.v11=true;d.cursor=page.cursor;d.last=Date.now();d.error='';save(k,d);
        more=page.more||Object.keys(d.pending).some(sendable);
      }
      if(count){calendarSoon();posterChecks.clear();refreshPosters();repaint();}
      if(manual)note('обмін завершено · отримано '+count);
    }catch(e){
      var now=read(k);
      if(now&&now.token===d.token){now.error=e.message;try{save(k,now);}catch(ignore){}}
      if(manual)note(e.message);
    }finally{busy=false;}
  }
  function follow(obj,event,fn){if(obj&&obj.listener)obj.listener.follow(event,fn);}
  // Status and episode controls use Lampa's own lists and Timeline, even before pairing.
  var states={look:'Дивлюся',scheduled:'Заплановано',viewed:'Переглянуто',wath:'Відкладено',thrown:'Покинуто',continued:'Очікую продовження'};
  var panel,redrawTimer,playInfo,batchDevice,manualBatch=false;
  function threshold(){return Math.min(100,Math.max(1,Number(S.get('sync_threshold',90))||90));}
  function series(c){return c.method!=='movie'&&c.media_type!=='movie'&&!!(c.original_name||c.name||c.method==='tv'||c.media_type==='tv'||c.number_of_seasons);}
  function cardKey(c){return profile()+':show:'+(c.source||'tmdb')+':'+(series(c)?'tv':'movie')+':'+c.id;}
  // Only use a confirmed Kinobaza → TMDB reference of the same media type.
  function relatedCard(c){
    var kb=+c.kinobaza_id||+String(c.id).replace(/^kb_/,'');
    if(!kb||(!c.kinobaza_id&&!/^kb_/.test(c.id)))return;
    var ref=(S.get('kbua_title_refs_v1',{})||{})['kb_'+kb],type=series(c)?'tv':'movie';
    if(ref&&ref.type&&ref.type!==type)return;
    var tm=+(c.tmdb_id||c.themoviedb_id||ref&&ref.tm);
    if(!(tm>0)||ref&&ref.tm&&+ref.tm!==tm)return;
    if(String(c.id)==='kb_'+kb)return Object.assign({},c,{id:tm,source:'tmdb',method:type});
    if(+c.id===tm)return Object.assign({},c,{id:'kb_'+kb,source:'kbua_channels',method:type});
  }
  function status(c){
    function readTag(card){
      var flags=F.check(card)||{};
      return Object.keys(states).find(function(tag){return flags[tag];})||'';
    }
    var local=readTag(c),alias=relatedCard(c);
    if(!alias)return local;
    if(+alias.id>0)return readTag(alias)||local;
    return local||readTag(alias);
  }
  function repaint(){
    if(!panel||manualBatch||redrawTimer)return;
    redrawTimer=setTimeout(function(){redrawTimer=null;if(panel&&document.body.contains(panel.button[0]))panel.draw();},120);
  }
  function change(c,tag){
    if(!c||!c.id||!F||!F.check||!F.remove)return;
    var flags=F.check(c)||{};
    var alias=relatedCard(c);
    if(alias&&+alias.id>0){c=alias;alias=relatedCard(c);flags=F.check(c)||{};}
    if(alias){
      var old=F.check(alias)||{};
      Object.keys(states).forEach(function(t){if(old[t]&&(!tag||setting('exclusive')||tag===t||tag==='viewed'&&t==='look'))F.remove(t,alias);});
    }
    S.set(cardKey(c)+'_cleared',!tag);
    Object.keys(states).forEach(function(other){
      var replace=!tag||setting('exclusive')||tag==='viewed'&&other==='look';
      if(replace&&other!==tag&&flags[other])F.remove(other,c);
    });
    if(tag==='viewed'){
      if(flags.like&&!setting('keep_like'))F.remove('like',c);
      if(flags.book&&!setting('keep_book'))F.remove('book',c);
    }
    if(tag&&!(F.check(c)||{})[tag])F.add(tag,c);
    repaint();
  }
  function afterStatus(c,tag){
    if(!states[tag]||!F.remove)return;
    var key=cardKey(c);
    // Favorite.add notifies before committing the card. Wait for its write to finish.
    setTimeout(function(){
      if(key===cardKey(c)&&F.check(c)[tag]&&S.get(key+'_last','')===tag)change(c,tag);
    },0);
  }
  function code(s,n){return 'S'+(s<10?'0':'')+s+'E'+(n<10?'0':'')+n;}
  // Hikka numbers episodes locally within each release. Never infer a season from a year, part or cour.
  function seasonHint(value){
    var text=String(value||'').replace(/[_-]+/g,' ');
    var m=text.match(/(?:^|[\s:.(])(?:season|сезон|s)\s*0*([1-9]\d?)(?![\da-zа-яіїєґ])/i)||
      text.match(/(?:^|[\s:.(])0*([1-9]\d?)(?:st|nd|rd|th|\s*й)?\s+(?:season|сезон)(?![a-zа-яіїєґ])/i);
    return m?+m[1]:0;
  }
  function hikkaPart(c){
    return c.source==='hikka_ua'&&series(c)&&!(+c.number_of_seasons>1)&&!(c.seasons&&c.seasons.length>1);
  }
  function displaySeason(c,s){
    if(+s!==1||!hikkaPart(c))return s;
    var plan=releasePlan(c);
    if(plan)return plan.mal.indexOf(+c.mal_id)+1;
    return seasonHint(c.original_name)||seasonHint(c.original_title)||seasonHint(c.name)||seasonHint(c.title)||
      seasonHint(c.slug||String(c.id).replace(/^hua_/,''))||s;
  }
  // Keep Timeline and the v1 D1 numeric timecode format. The two independent
  // accumulators keep the resulting decimal string within Number.MAX_SAFE_INTEGER.
  function syncHash(text){
    var a=2166136261,b=5381;
    for(var i=0;i<text.length;i++){
      var x=text.charCodeAt(i);
      a=Math.imul(a^x,16777619);
      b=Math.imul(b,33)^x;
    }
    return String(7000000000000000+(a>>>0)*262144+((b>>>0)&262143));
  }
  function partHint(c){
    var m=[c.original_name,c.name,c.slug].join(' ').replace(/[_-]/g,' ').match(/(?:^|\s)(?:part|cour|частина|кур)\s*([1-9]\d?)(?!\d)/i);
    return m?+m[1]:0;
  }
  function showId(c){
    var source=String(c.source||'tmdb').toLowerCase();
    var tm=Number(c.themoviedb_id||c.tmdb_id||(/^(tmdb|cub|lnum|num)$/.test(source)&&c.id));
    var imdb=String(c.imdb_id||(c.external_ids||{}).imdb_id||'').replace(/^tt/i,'');
    var mal=Number(c.mal_id||c.myanimelist_id);
    // A MAL release can be one cour of a larger series. No guessed offsets.
    if(hikkaPart(c)&&mal>0)return 'mal:'+mal;
    var plan=series(c)&&releasePlan(c);
    if(plan)return 'tmdb:'+plan.tm;
    if(hikkaPart(c)&&(partHint(c)||/^(ova|ona|special)$/i.test(c.format||c.media_type)))return 'hikka:'+c.id;
    if(tm>0)return 'tmdb:'+tm;
    if(/^\d+$/.test(imdb)&&+imdb)return 'imdb:'+Number(imdb);
    if(mal>0)return 'mal:'+mal;
    if(+c.kinobaza_id>0)return 'kb:'+c.kinobaza_id;
    if(c.id||c.slug)return source+':'+(c.id||c.slug);
    return 'title:'+String(c.original_name||c.name||'').trim().toLowerCase()+':'+String(c.first_air_date||c.year||'').slice(0,4);
  }
  var mapCache=Object.create(null),legacyFile;
  function mapKey(c,s){
    return 'm:'+syncHash(JSON.stringify([c.source||'tmdb',String(c.id||c.slug||showId(c)),+s]));
  }
  function mapStore(){return profile()+'_episode_rules';}
  function rules(){
    var k=mapStore();
    if(!mapCache[k])mapCache[k]=S.get(k,{})||{};
    return mapCache[k];
  }
  function saveMapping(r){
    var db=rules(),old=db[r.key];
    if(old&&old.updated>=r.updated)return;
    db[r.key]=r;S.set(mapStore(),db);
    if(!r.auto)undoEntry=null;
    repaint();
  }
  function ruleFor(c,s){
    var r=rules()[mapKey(c,s)];
    if(!r&&s===1&&hikkaPart(c)&&+c.mal_id)r=rules()[malKey(c.mal_id)];
    return r&&!r.deleted?r:null;
  }
  function malKey(mal){return 'm:'+syncHash('mal-release:'+mal);}
  function learnRelease(c,s,n,it){
    if(!it||!it.syncVerified||!(it.mal>0&&it.malEpisode>0)||!s||ruleFor(c,s))return;
    var id=showId(c),key=malKey(it.mal),offset=n-it.malEpisode;
    if(!/^tmdb:\d+$/.test(id)||offset<0||offset>9999||rules()[key])return;
    // Only a verified MAL mapping on the first episode can establish an offset.
    if(it.malEpisode!==1||s>999||!Number.isInteger(offset))return;
    var r={key:key,to:s,offset:offset,tmdb:Number(id.slice(5)),lengths:[],auto:true,updated:Date.now()};
    saveMapping(r);
    var d=read(profile());
    if(d&&d.episodeMaps&&setting('progress'))enqueue(r);
  }
  function coords(c,s,n){
    var r=ruleFor(c,s),id=showId(c),number=+n,season=+displaySeason(c,s);
    if(id.indexOf('mal:')===0&&hikkaPart(c)&&s===1)season=1;
    // Explicit user rules take precedence over the verified release table.
    var plan=s>0&&releasePlan(c);
    if(plan&&(!r||r.auto)){
      id='tmdb:'+plan.tm;
      if(hikkaPart(c))season=plan.mal.indexOf(+c.mal_id)+1;
      else if(season===1){
        var local=absoluteEpisode(plan,number);
        if(local){season=local.s;number=local.n;}
      }
    }else if(r){
      if(r.tmdb)id='tmdb:'+r.tmdb;
      season=r.to;number+=r.offset;
      for(var i=0;i<r.lengths.length&&number>r.lengths[i];i++){
        number-=r.lengths[i];season++;
      }
    }
    return {id:id,s:season,n:number};
  }
  function localEpisode(c,s,n){
    if(!Number.isInteger(n)||n<1)return null;
    c=releaseCard(c);
    var rows=(c.seasons||[]).filter(function(r){return +r.season_number>0;}).slice()
      .sort(function(a,b){return a.season_number-b.season_number;});
    if(s==null||s===''||!isFinite(s)){
      var selected=ruleFor(c,-1);
      if(selected)s=selected.to;
      else if((+c.number_of_seasons===1&&rows.length<=1)||!c.number_of_seasons&&rows.length===1)s=rows.length?rows[0].season_number:1;
      else return null;
    }
    s=Number(s);
    if(!Number.isInteger(s)||s<0)return null;
    // S01 can contain absolute numbers. Later seasons use local numbers only.
    var plan=releasePlan(c);
    if(plan&&s>0&&!ruleFor(c,s)){
      if(hikkaPart(c)&&n>plan.sizes[plan.mal.indexOf(+c.mal_id)])return null;
      if(c.syncSplit&&s>1&&(!plan.sizes[s-1]||n>plan.sizes[s-1]))return null;
    }
    if(hikkaPart(c)&&s>1){
      if(s!==+displaySeason(c,1)&&(!ruleFor(c,1)||ruleFor(c,1).to!==s))return null;
      s=1;
    }
    // Only split absolute numbers when a complete, contiguous season prefix is known.
    if(s===1&&rows.length>1&&!ruleFor(c,1)){
      for(var i=0;i<rows.length;i++){
        var size=+rows[i].episode_count;
        if(+rows[i].season_number!==s||!Number.isInteger(size)||size<=0)return i?null:{s:s,n:n};
        if(n<=size)break;
        n-=size;s++;
      }
      if(i===rows.length)return null;
    }
    return {s:s,n:n};
  }
  function rawView(hash,link){return T.view(hash,link)||{};}
  function legacyRoad(hash,link){
    if(!T.filename)return rawView(hash);
    var file=T.filename();
    if(!legacyFile||legacyFile.file!==file)legacyFile={file:file,data:S.get(file,{})||{}};
    var saved=legacyFile.data[hash];
    if(saved&&saved.card&&link&&(saved.card!==link.card||
       saved.season!=null&&+saved.season!==+link.season||saved.episode!=null&&+saved.episode!==+link.episode))return {};
    // Never resolve a missing legacy hash via the card index: it may point at
    // a different mapping. Existing unlinked history remains readable.
    return saved?rawView(hash):{};
  }
  function point(c,s,n){
    var name=c.original_name||c.original_title||c.name||c.title||String(c.id);
    if(!n){
      var film=L.Utils.hash('ua:film:'+showId(c)),meta=T.link?T.link(c,null,null):null,road=rawView(film,meta);
      // The card index can recover a legacy position without sharing a title-only hash.
      if(!T.filename&&!road.updated&&!road.percent&&!road.time){
        var prev=rawView(L.Utils.hash(name));
        if(meta&&prev.card&&prev.card===meta.card)road=prev;
      }
      return {s:s,n:n,hash:film,link:meta,t:road,done:+road.percent>=threshold()};
    }
    var pos=coords(c,s,n),hash=syncHash(JSON.stringify(['tv',pos.id,pos.s,pos.n]));
    var link=T.link?T.link(c,s,n):null;
    var t=rawView(hash);
    var mapping=ruleFor(c,s);
    var plan=releasePlan(c);
    if(plan&&(!mapping||mapping.auto)&&pos.s>0&&plan.mal[pos.s-1]){
      // Read older MAL, KB and continuous TMDB timecodes without rewriting history.
      var previous=[['tv','mal:'+plan.mal[pos.s-1],1,pos.n]];
      if(plan.kb)previous.push(['tv','kb:'+plan.kb,pos.s,pos.n]);
      if(pos.s>1)previous.push(['tv','tmdb:'+plan.tm,1,releaseOffset(plan,pos.s)+pos.n]);
      previous.forEach(function(parts){
        var saved=rawView(syncHash(JSON.stringify(parts)));
        if((+saved.updated||0)>(+t.updated||0)||(!t.updated&&!t.percent&&!t.time&&saved.percent))t=saved;
      });
    }
    if(!plan&&mapping&&mapping.auto&&hikkaPart(c)&&+c.mal_id){
      var prior=rawView(syncHash(JSON.stringify(['tv','mal:'+Number(c.mal_id),1,n])));
      if((prior.updated||0)>(t.updated||0))t=prior;
    }
    if(!mapping||mapping.auto){
      var scoped=t;
      var actual=displaySeason(c,s);
      function old(k,number){
        number=number||n;
        var h=L.Utils.hash([k,k>10?':':'',number,name].join(''));
        return legacyRoad(h,T.link?T.link(c,k,number):null);
      }
      t=old(actual);
      if(plan&&pos.s>1&&pos.s<=plan.sizes.length&&!hikkaPart(c)){
        var flat=old(1,releaseOffset(plan,pos.s)+pos.n);
        if((+flat.updated||0)>(+t.updated||0)||(!t.updated&&!t.percent&&!t.time&&flat.percent))t=flat;
      }
      if(actual!==s&&seasonHint(name)===actual){
        var local=old(s);
        if((+local.updated||0)>(+t.updated||0)||(+local.updated||0)===(+t.updated||0)&&+local.percent>+t.percent)t=local;
      }
      if((+scoped.updated||0)>=(+t.updated||0)&&(scoped.updated||scoped.percent||scoped.time))t=scoped;
    }
    return {s:s,n:n,hash:hash,link:link,t:t,done:+t.percent>=threshold()};
  }
  function playerTimeline(c,s,n,it){
    var local=series(c)?localEpisode(c,s,+n):{s:0,n:0};
    if(!local)return {stop_recording:true,syncUnknown:true,percent:0,time:0,duration:0,handler:function(){}};
    if(local.n&&!releasePlan(c))learnRelease(c,local.s,local.n,it);
    var p=point(c,local.s,local.n);
    var timeline=Object.assign({time:0,percent:0,duration:0},p.t,p.link||{},{hash:p.hash,season:local.s,episode:local.n});
    timeline.handler=function(percent,time,duration){
      T.update(Object.assign({hash:p.hash,percent:percent,time:time,duration:duration},p.link||{}));
    };
    return timeline;
  }
  function seasons(c,special){
    c=releaseCard(c);
    var rows=Array.isArray(c.seasons)?c.seasons.slice():[];
    if(!rows.length&&+c.number_of_episodes>0&&(+c.number_of_seasons===1||!c.number_of_seasons&&c.last_episode_to_air&&+c.last_episode_to_air.season_number===1))
      rows=[{season_number:1,episode_count:c.number_of_episodes,air_date:c.first_air_date}];
    var last=c.last_episode_to_air,next=c.next_episode_to_air,today=new Date().toISOString().slice(0,10);
    return rows.filter(function(s){return +s.season_number>0||special&&s.season_number!=null&&+s.season_number===0;}).sort(function(a,b){return a.season_number-b.season_number;}).map(function(row){
      var s=+row.season_number,list=[],count=+row.episode_count||0;
      if(Array.isArray(row.episodes)&&row.episodes.length){
        row.episodes.forEach(function(ep){if(+ep.episode_number>0&&(!ep.air_date||ep.air_date<=today))list.push(+ep.episode_number);});
      }else if(!row.air_date||row.air_date<=today){
        for(var i=1;i<=Math.min(count,5000);i++)list.push(i);
      }
      if(s>0&&last&&last.season_number>0)list=list.filter(function(n){
        return s<last.season_number||s===+last.season_number&&n<=last.episode_number;
      });
      if(s>0&&next&&next.air_date>today&&next.season_number>0&&next.episode_number>0)
        list=list.filter(function(n){return s<next.season_number||s===+next.season_number&&n<next.episode_number;});
      if(s>0&&c.source==='hikka_ua'&&c.episodes_released!=null)list=list.filter(function(n){return n<=+c.episodes_released;});
      return {s:s,episodes:list.map(function(n){return point(c,s,n);})};
    });
  }
  // Verified regular releases only. Counts exclude recaps, specials and announcements.
  // Keep both standalone plugins in sync (checked by the release tests).
  function releasePlan(c){
    if(!c||c.method==='movie'||c.media_type==='movie')return null;
    var tm=+(c.tmdb_id||c.themoviedb_id||(/^(tmdb|cub|lnum|num)$/i.test(c.source||'tmdb')&&c.id));
    var kb=+(c.kinobaza_id||(/^kb_/.test(c.id)&&c.id.slice(3)));
    var imdb=+String(c.imdb_id||(c.external_ids||{}).imdb_id||'').replace(/^tt/i,'');
    if(!releasePlan.list)releasePlan.list=[
      {tm:127532,kb:301053,imdb:21209876,slug:'solo-leveling',mal:[52299,58567],sizes:[12,13]},
      {tm:204832,kb:319653,imdb:21209804,slug:'mashle-magic-and-muscles',mal:[52211,55813],sizes:[12,12]},
      {tm:220542,kb:326638,imdb:26743760,slug:'the-apothecary-diaries',mal:[54492,58514,61987],sizes:[24,24,12]},
      {tm:73223,kb:142116,imdb:7441658,slug:'black-clover',mal:[34572,61967],sizes:[170,13]}
    ];
    if(!releasePlan.cache){
      releasePlan.cache=[];
      try{
        var saved=window.Lampa.Storage.get('ua_verified_seasons_v1',[]);
        if(Array.isArray(saved))saved.slice(-64).forEach(function(p){rememberPlan(p,false);});
      }catch(ignore){}
    }
    var plans=releasePlan.list;
    for(var i=0;i<plans.length;i++){
      var p=plans[i];
      if(c.source==='hikka_ua'){
        if(p.mal.indexOf(+c.mal_id)>=0)return p;
      }else if(tm>0?tm===p.tm:kb>0?kb===p.kb:imdb===p.imdb)return p;
    }
    // Learned layouts are bound to exact identifiers, never to a similar name.
    if(c.source==='hikka_ua')return releasePlan.cache.find(function(r){return r.mal.indexOf(+c.mal_id)>=0;})||null;
    if(tm>0)return releasePlan.cache.find(function(r){return r.tm===tm;})||null;
    return null;
  }
  function rememberPlan(p,save){
    if(!p||!Number.isSafeInteger(p.tm)||p.tm<1||!Array.isArray(p.mal)||!Array.isArray(p.sizes)||
       p.mal.length<2||p.mal.length>10||p.sizes.length!==p.mal.length||
       !p.mal.every(function(m,i){return Number.isSafeInteger(m)&&m>0&&p.mal.indexOf(m)===i;})||
       !p.sizes.every(function(n){return Number.isInteger(n)&&n>0&&n<=500;}))return false;
    if(!releasePlan.cache)releasePlan({});
    var cache=releasePlan.cache;
    if(releasePlan.list.concat(cache).some(function(r){
      return r.tm===p.tm||r.mal.some(function(m){return p.mal.indexOf(m)>=0;});
    }))return false;
    cache.push({tm:p.tm,mal:p.mal.slice(),sizes:p.sizes.slice()});
    if(cache.length>64)cache.shift();
    if(save)try{window.Lampa.Storage.set('ua_verified_seasons_v1',cache.slice());}catch(ignore){}
    return true;
  }
  function releaseOffset(p,s){
    var n=0;
    for(var i=0;i<s-1&&i<p.sizes.length;i++)n+=p.sizes[i];
    return n;
  }
  function absoluteEpisode(p,n){
    if(!Number.isInteger(n)||n<1)return null;
    for(var i=0;i<p.sizes.length;i++){
      if(n<=p.sizes[i])return {s:i+1,n:n};
      n-=p.sizes[i];
    }
    return null;
  }
  function releaseCard(c){
    if(!c||c.source==='hikka_ua'||c.syncSplit||!(c.name||c.original_name||c.method==='tv'||c.media_type==='tv'||c.number_of_seasons))return c;
    var p=releasePlan(c);
    if(!p)return c;
    var rows=Array.isArray(c.seasons)?c.seasons:[],last=c.last_episode_to_air;
    var count=p.sizes.length,total=releaseOffset(p,count+1);
    // Do not mask a newly aired continuation or overwrite a newer provider layout.
    if(+c.number_of_seasons>count||rows.some(function(r){return +r.season_number>count;}))return c;
    var end=last&&+last.season_number===1?absoluteEpisode(p,+last.episode_number):null;
    if(last&&last.season_number>0&&!end){
      if(+last.episode_number>p.sizes[last.season_number-1]||+last.season_number>count)return c;
      end={s:+last.season_number,n:+last.episode_number};
    }
    if(!end)end={s:count,n:p.sizes[count-1]};
    var normalized=p.sizes.map(function(size,i){
      var row=rows.find(function(r){return +r.season_number===i+1;});
      return row&&+row.episode_count===size?row:{season_number:i+1,episode_count:size};
    });
    return Object.assign({},c,{syncSplit:true,number_of_seasons:count,number_of_episodes:total,
      seasons:rows.filter(function(r){return +r.season_number===0;}).concat(normalized),
      last_episode_to_air:Object.assign({},last,{season_number:end.s,episode_number:end.n})});
  }
  function summary(c){
    c=releaseCard(c);
    var rows=seasons(c),all=[];
    rows.forEach(function(r){all=all.concat(r.episodes);});
    var count=all.filter(function(p){return p.done;}).length;
    return {rows:rows,all:all,count:count,next:all.find(function(p){return !p.done;}),
      complete:!!all.length&&count===all.length&&(!+c.number_of_episodes||count>=+c.number_of_episodes)&&
        (!+c.number_of_seasons||rows.length>=+c.number_of_seasons)&&rows.every(function(r){return r.episodes.length;})};
  }
  function ended(c){return /^(ended|canceled|cancelled|завершено)$/i.test(c.status||'');}
  function statsId(){
    var key=profile()+'_sid',id=localStorage.getItem(key);
    if(!id){
      var a=new Uint8Array(8);window.crypto.getRandomValues(a);
      id=Array.from(a,function(v){return ('0'+v.toString(16)).slice(-2);}).join('');
      localStorage.setItem(key,id);
    }
    return id;
  }
  function uploadTime(d){
    if(!setting('stats_cloud')||!window.crypto||!window.crypto.getRandomValues)return;
    var db=S.get(profile()+'_stats',{})||{},id=statsId();
    Object.keys(db).forEach(function(day){
      var key='s:'+id+':'+day,old=d.meta[key];
      if(!/^\d{8}$/.test(day)||!(db[day]>0)||old&&old.seconds>=db[day])return;
      queue(d,{key:key,updated:Math.max(Date.now(),old?old.updated+1:0),seconds:Math.min(100000,Math.floor(db[day]))});
    });
  }
  function audioReport(c,height,s,n){
    if(!c||!c.id||!setting('ua_audio')||height<720)return;
    var k=profile(),d=read(k);if(!d)return;
    var key=(series(c)?'tv':'movie')+':'+(c.themoviedb_id||c.id)+(s&&n?':'+s+':'+n:'');
    var h=height>=2160?2160:height>=1080?1080:720;
    d.audio=d.audio||{};d.reported=d.reported||{};
    if(d.reported[key]>=h||d.audio[key]&&d.audio[key].height>=h)return;
    d.audio[key]={key:key,title:(c.name||c.title||String(c.id))+(s&&n?' · '+code(displaySeason(c,s),n):''),language:'uk',height:h};
    save(k,d);later();
  }
  function inspectAudio(){
    var p=playInfo;
    if(!p||p.key!==cardKey(p.c)||!setting('ua_audio')||!L.PlayerVideo.video)return;
    if(p.checkedAt&&Date.now()-p.checkedAt<15000)return;
    p.checkedAt=Date.now();
    var video=L.PlayerVideo.video();
    if(!video||!video.audioTracks||!video.videoHeight)return;
    var uk=Array.prototype.some.call(video.audioTracks,function(a){
      return /^(uk|ukr)(-|$)/i.test(a.language||'')||/україн|ukrainian/i.test(a.label||'');
    });
    if(uk)audioReport(p.c,video.videoHeight,p.s,p.n);
  }
  function inspectVoices(ctx){
    if(!setting('ua_audio'))return;
    ctx.root.find('.ual-voice').each(function(){
      var el=$(this),voice=el.find('span').first().text(),quality=el.find('.ual-quality').first().text();
      if(!/україн|ukrainian|\b(ukr|uk)\b/i.test(voice)||/субтит|subtitles|\b(cam|ts|hdts)\b/i.test(voice))return;
      audioReport(ctx.c,({'HD':720,'FHD':1080,'4K':2160})[quality]||0);
    });
  }

  var calendarTimer;
  // Share compact series metadata across cards, calendar and startup checks.
  var tvCache=new Map(),tvQueue=[],tvRunning=false;
  function tvInfo(id,priority){
    var key=profile()+':'+id,old=tvCache.get(key);
    if(old&&(!old.until||old.until>Date.now()))return old.promise;
    var entry={};
    entry.promise=new Promise(function(resolve){
      function job(){
        var api=L.Api&&L.Api.sources&&L.Api.sources.tmdb;
        var finished=false,timer=setTimeout(function(){end(null);},8000);
        function end(info){
          if(finished)return;
          finished=true;clearTimeout(timer);
          var compact=null;
          if(info&&(!info.id||+info.id===+id)){
            compact={};
            ['id','name','original_name','seasons','number_of_seasons','number_of_episodes','last_episode_to_air','next_episode_to_air'].forEach(function(k){
              if(info[k]!=null)compact[k]=info[k];
            });
          }
          entry.until=Date.now()+(compact?300000:15000);
          resolve(compact);
          if(tvCache.size>80)tvCache.forEach(function(v,k){if(tvCache.size>80&&v.until)tvCache.delete(k);});
          setTimeout(function(){tvRunning=false;pumpTv();},180);
        }
        if(!api||!api.get||key!==profile()+':'+id)return end(null);
        try{api.get('tv/'+id,{},end,function(){end(null);});}catch(e){end(null);}
      }
      tvQueue[priority?'unshift':'push'](job);
    });
    tvCache.set(key,entry);pumpTv();return entry.promise;
  }
  function pumpTv(){
    if(!tvRunning&&tvQueue.length){tvRunning=true;tvQueue.shift()();}
  }
  var posterTimer,posterChecks=new Map(),posterQueue=Promise.resolve(),calendarBusy=false;
  function refreshPosters(){
    if(posterTimer||typeof document==='undefined'||!document.querySelectorAll)return;
    posterTimer=setTimeout(function(){
      posterTimer=null;
      document.querySelectorAll('.card').forEach(function(el){
        var c=el.card_data;
        if(!c||!c.id||!F||!F.check)return;
        var tag=status(c),view=el.querySelector('.card__view');
        if(!view)return;
        var marker=view.querySelector('.card__marker');
        if(tag&&tag!=='wath'){
          if(!marker){
            marker=document.createElement('div');marker.className='card__marker';
            marker.appendChild(document.createElement('span'));view.appendChild(marker);
          }
          if(!marker.classList.contains('card__marker--'+tag)){
            Object.keys(states).forEach(function(t){marker.classList.remove('card__marker--'+t);});
            marker.classList.add('card__marker--'+tag);
            var label=marker.querySelector('span');if(label)label.textContent=states[tag];
          }
        }else if(marker&&Object.keys(states).some(function(t){return marker.classList.contains('card__marker--'+t);}))marker.remove();
        if(!series(c)||tag&&tag!=='look'||!setting('auto')||!setting('series')||!L.Utils||!T)return;
        var key=cardKey(c);
        if(S.get(key+'_cleared',false)||posterChecks.get(key)>Date.now())return;
        posterChecks.set(key,Date.now()+60000);
        if(posterChecks.size>500)posterChecks.delete(posterChecks.keys().next().value);
        // Never fetch metadata for every poster in a catalog.
        if(!point(c,1,1).done)return;
        var id=+(c.themoviedb_id||c.tmdb_id||((!c.source||/^(tmdb|cub|lnum|num)$/i.test(c.source))&&c.id));
        function check(data){
          if(!data||key!==cardKey(c))return;
          var show=Object.assign({},c,data,{id:c.id});
          reconcileFinished(show,summary(show));
        }
        if((c.seasons&&c.seasons.length)||(c.source==='hikka_ua'&&+c.number_of_episodes))check(c);
        else if(id>0&&S.get('sync_news_source','both')!=='kb')tvInfo(id,true).then(check);
        else if(c.slug&&c.kinobaza_id){
          posterQueue=posterQueue.then(function(){
            if(key===cardKey(c)&&document.body.contains(el))return loadEpisodes(c).then(check);
          }).catch(function(){});
        }
        else check(c);
      });
    },180);
  }
  if(typeof document!=='undefined'&&document.body&&typeof MutationObserver!=='undefined'){
    new MutationObserver(function(changes){
      if(changes.some(function(m){return Array.prototype.some.call(m.addedNodes,function(n){
        return n.nodeType===1&&(n.classList.contains('card')||n.querySelector('.card'));
      });}))refreshPosters();
    }).observe(document.body,{childList:true,subtree:true});
    document.addEventListener('focusin',refreshPosters);
    if(L.Listener&&L.Listener.follow)L.Listener.follow('state:changed',function(e){if(e&&e.target==='favorite')refreshPosters();});
    refreshPosters();
  }
  function calendarSoon(){
    if(!L.TimeTable||!L.TimeTable.all||calendarTimer)return;
    calendarTimer=setTimeout(function(){calendarTimer=null;calendar();},1200);
  }
  function calendar(){
    if(calendarBusy){calendarSoon();return;}
    var table=L.TimeTable,owner=profile(),today=new Date().toISOString().slice(0,10);
    if(!table||!table.all||!F||!F.full||!setting('calendar'))return;
    var cards=(F.full().card||[]).filter(function(c){
      var flags=F.check(c)||{};
      return series(c)&&(flags.like||flags.book||Object.keys(states).some(function(k){return flags[k];}));
    });
    var mode=S.get('sync_news_source','both');
    var list=table.all(),key=owner+'_calendar_'+mode,cache=S.get(key,{})||{};
    if(!Array.isArray(list))return;
    function merge(c,episodes){
      if(profile()!==owner||!episodes||!episodes.length)return;
      var entry=list.find(function(r){return String(r.id)===String(c.id);});
      if(!entry){entry={id:c.id,season:episodes[0].season_number,episodes:[],ssn:Date.now(),sync14:true};list.push(entry);}
      entry.episodes=entry.episodes||[];
      episodes.forEach(function(ep){
        if(ep.air_date<today)return;
        var found=entry.episodes.find(function(a){return +a.season_number===ep.season_number&&+a.episode_number===ep.episode_number;});
        if(!found)entry.episodes.push(ep);
        else if(found.sync14)Object.assign(found,ep);
      });
    }
    for(var j=list.length-1;j>=0;j--){
      var item=list[j];
      if(item.sync14&&!cards.some(function(c){return c.id===item.id;}))list.splice(j,1);
      else if(item.episodes)item.episodes=item.episodes.filter(function(ep){return !ep.sync14;});
    }
    var native=cards.filter(function(c){return +c.id>0&&!list.some(function(r){return r.id===c.id;});});
    if(native.length&&table.add)table.add(native,'Sync');
    cards.forEach(function(c){if(cache[c.id])merge(c,cache[c.id].episodes);});
    var pending=cards.filter(function(c){return !cache[c.id]||Date.now()-cache[c.id].at>21600000;});
    async function load(c){
      var episodes={},id=Number(c.themoviedb_id||c.tmdb_id||(!c.source||/^(tmdb|cub|lnum|num)$/i.test(c.source)?c.id:0));
      function add(s,n,date,name){
        if(!(s>0&&n>0)||!date||date<today||!/^\d{4}-\d\d-\d\d$/.test(date))return;
        episodes[s+'_'+n]={season_number:+s,episode_number:+n,air_date:date,name:String(name||code(s,n)).replace(/[<>]/g,''),sync14:true};
      }
      var api=L.Api&&L.Api.sources&&L.Api.sources.tmdb;
      if(c.source==='hikka_ua'&&window.HikkaUA){
        try{await window.HikkaUA.release(c,function(ep){add(1,ep.episode_number,ep.air_date,c.name);});}catch(ignore){}
      }
      if(mode!=='kb'&&id>0&&api&&api.get){
        var tv=await tvInfo(id);
        var next=tv&&tv.next_episode_to_air;
        if(next)add(next.season_number,next.episode_number,next.air_date,next.name);
      }
      if(mode!=='tmdb'&&c.source!=='hikka_ua'){
        try{
          await kbRelease(c,id>0?id:0,function(ep){add(ep.season_number,ep.episode_number,ep.air_date,ep.name);});
        }catch(ignore){}
      }
      if(owner!==profile())return;
      var rows=Object.values(episodes);
      if(rows.length||!cache[c.id])cache[c.id]={at:Date.now(),episodes:rows};
      else cache[c.id].at=Date.now();
      S.set(key,cache);merge(c,rows);
    }
    async function run(){
      while(pending.length&&owner===profile()){
        try{await load(pending.shift());}catch(ignore){}
      }
    }
    calendarBusy=true;
    run().then(function(){calendarBusy=false;},function(){calendarBusy=false;});
  }

  function suggestions(done){
    var api=L.Api&&L.Api.sources&&L.Api.sources.tmdb;
    if(!api||!api.get||!F||!F.get)return done();
    var history=F.get({type:'history'})||[],owner=profile(),seen=new Set(),rank=new Map();
    function kind(c){return series(c)?'tv':'movie';}
    function id(c){return Number(c.themoviedb_id||c.tmdb_id||(!c.source||/^(tmdb|cub|lnum|num)$/i.test(c.source)?c.id:0));}
    history.forEach(function(c){seen.add(kind(c)+':'+id(c));});
    var seeds=history.filter(function(c){return id(c)>0&&!F.check(c).thrown;}).slice(0,5);
    if(!seeds.length)return done();
    var left=seeds.length,closed=false;
    function finish(){
      if(closed)return;closed=true;
      var results=Array.from(rank.values()).sort(function(a,b){return b.score-a.score;}).slice(0,20).map(function(v){return v.card;});
      done(owner===profile()&&results.length?{title:'Рекомендації за моєю історією',results:results}:undefined);
    }
    setTimeout(finish,4000);
    seeds.forEach(function(c,i){
      var type=kind(c),weight=(F.check(c).like?2:1)/(1+i*0.25);
      function complete(data){
        if(closed)return;
        (data&&data.results||[]).forEach(function(x,j){
          var k=type+':'+x.id,flags=F.check(x)||{};
          if(!x.id||x.adult||seen.has(k)||flags.viewed||flags.thrown)return;
          if(!rank.has(k))rank.set(k,{score:0,card:Object.assign({},x,{source:'tmdb',method:type})});
          rank.get(k).score+=weight/(1+j*0.1);
        });
        if(!--left)finish();
      }
      try{api.get(type+'/'+id(c)+'/recommendations',{},complete,function(){complete();},{life:360});}
      catch(ignore){complete();}
    });
  }
  function homePage(p){
    return !p||(!p.component||p.component==='main')&&(!p.source||/^(tmdb|cub|kbua_channels)$/.test(p.source));
  }
  if(L.ContentRows&&L.ContentRows.add)L.ContentRows.add({name:'sync14_picks',title:'Рекомендації за моєю історією',
    index:4,screen:['main'],call:function(p){if(homePage(p)&&setting('picks'))return suggestions;}});
  calendarSoon();
  setInterval(calendarSoon,21600000);

  // Playback statistics count elapsed viewing time, not seek distance.
  var clock=null,seconds=0;
  function dayKey(date){return date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();}
  function storeTime(){
    if(clock&&seconds>=1){
      var db=S.get(clock.key,{})||{},n=Math.floor(seconds);
      db[clock.day]=(db[clock.day]||0)+n;
      var keys=Object.keys(db).sort();
      keys.slice(0,Math.max(0,keys.length-370)).forEach(function(k){delete db[k];});
      S.set(clock.key,db);seconds-=n;
    }
  }
  function resetClock(){storeTime();clock=null;seconds=0;}
  function measure(e){
    if(!e||!playInfo||!(e.duration>0)||playInfo.key!==cardKey(playInfo.c))return;
    var now=Date.now(),day=dayKey(new Date()),key=profile()+'_stats';
    if(clock&&clock.day!==day)resetClock();
    if(clock&&clock.key===key){
      var dt=(now-clock.at)/1000,delta=e.current-clock.pos;
      if(dt>0&&dt<=10&&delta>0&&delta<=dt*4+1)seconds+=dt;
      if(seconds>=15)storeTime();
    }
    clock={at:now,pos:e.current,key:key,day:day};
  }
  function statistics(){
    storeTime();
    var db=Object.assign({},S.get(profile()+'_stats',{})),now=new Date(),mon=new Date(now),prev=L.Controller.enabled().name;
    var d=read(profile()),shared=d&&d.cloud14&&setting('stats_cloud');
    if(shared){
      var mine=statsId();
      Object.keys(d.meta).forEach(function(k){
        if(!/^s:[a-f0-9]{16}:[0-9]{8}$/.test(k))return;
        var parts=k.split(':'),day=parts[2],value=+d.meta[k].seconds||0;
        if(parts[1]!==mine)db[day]=(db[day]||0)+value;
      });
    }
    mon.setDate(now.getDate()-(now.getDay()+6)%7);
    function entry(title,start){
      var sum=Object.keys(db).reduce(function(total,k){return total+(+k>=dayKey(start)&&+k<=dayKey(now)?db[k]:0);},0);
      return {title:title,subtitle:Math.floor(sum/3600)+' год '+Math.floor(sum/60)%60+' хв '+sum%60+' с'};
    }
    function back(){L.Controller.toggle(prev);}
    L.Select.show({title:shared?'Перегляд на всіх пристроях':'Перегляд на цьому пристрої',items:[entry('Цей тиждень',mon),
      entry('Цей місяць',new Date(now.getFullYear(),now.getMonth(),1)),
      entry('Цей рік',new Date(now.getFullYear(),0,1))],onBack:back,onSelect:back});
  }

  var undoEntry,undoing=false;
  function statusSnapshot(c){
    var key=cardKey(c);
    return {key:key,card:c,flags:Object.assign({},F.check(c)),date:S.get(key+'_date',0),points:[]};
  }
  function snapshot(c,points,previous){
    undoEntry=previous||statusSnapshot(c);
    undoEntry.points=(points||[]).map(function(p){
      return Object.assign({hash:p.hash,percent:p.t.percent||0,time:p.t.time||0,duration:p.t.duration||0},p.link||{});
    });
  }
  function undo(){
    var u=undoEntry;
    if(!u||u.key!==cardKey(u.card))return note('Немає останньої зміни у цьому профілі');
    var c=u.card;
    undoing=true;manualBatch=true;batchDevice=read(profile());
    try{
      u.points.forEach(function(t){T.update(t);});
      var flags=F.check(c)||{};
      Object.keys(states).concat(setting('keep_book')?[]:['book'],setting('keep_like')?[]:['like']).forEach(function(tag){
        if(u.flags[tag]&&!flags[tag])F.add(tag,c);
        else if(!u.flags[tag]&&flags[tag])F.remove(tag,c);
      });
      S.set(u.key+'_cleared',!Object.keys(states).some(function(t){return u.flags[t];}));
      S.set(u.key+'_date',u.date);undoEntry=null;
    }finally{
      undoing=false;manualBatch=false;
      if(batchDevice){save(profile(),batchDevice);batchDevice=null;later();}
      repaint();
    }
    note('Останню зміну скасовано');
  }

  // Let the native ended handler advance once, using the current provider's playlist.
  function skipWatched(e){
    var p=playInfo,pl=L.PlayerPlaylist;
    if(!p||p.key!==cardKey(p.c)||p.filtered||!p.s||!p.n||!pl||!pl.get||!pl.set||!pl.position||
       !e||!(e.duration>0&&e.current>0&&e.duration-e.current<=8)||!setting('next')||
       !S.field||!S.field('playlist_next'))return;
    var list=pl.get(),index=pl.position(),current=list&&list[index];
    if(!current||+current.season!==p.s||+current.episode!==p.n)return;
    var i=index+1;
    for(;i<list.length;i++){
      var x=list[i],c=x.card||x.movie;
      if(!(+x.season>0&&+x.episode>0)||c&&cardKey(c)!==p.key)return;
      if(+x.season<p.s||+x.season===p.s&&+x.episode<=p.n)return;
      if(!(x.timeline&&+x.timeline.percent>=threshold())&&!point(p.c,+x.season,+x.episode).done)break;
    }
    p.filtered=true;
    if(i>index+1)pl.set(list.slice(0,index+1).concat(list.slice(i)));
  }

  // Shared by the standalone client and Worker. Never send account credentials here.
  async function kbRelease(c,id,future){
    async function get(path){
      const res=await fetch('https://kinobaza.com.ua/api/v1/titles'+path,{credentials:'omit',redirect:'error'});
      if(!res.ok)throw Error('КіноБаза '+res.status);
      return res.json();
    }
    let row;
    const name=c.original_name||c.name||c.original_title;
    const candidates=c.slug?[c]:(id&&name?((await get('?q='+encodeURIComponent(name))).data||[])
      .filter(x=>x.number_of_episodes>0).slice(0,2):[]);
    for(const x of candidates){
      if(!x.slug)continue;
      const d=await get('/'+encodeURIComponent(x.slug));
      if(!(d.number_of_episodes>0)||c.kinobaza_id&&+d.id!==+c.kinobaza_id)continue;
      if(id&&+d.themoviedb_id!==+id)continue;
      if(!id&&!c.kinobaza_id)continue;
      row=d;break;
    }
    if(!row)return null;
    const today=new Date().toISOString().slice(0,10);
    const start=Number(row.number_of_seasons);
    for(let s=start;s>=1&&s>=start-1;s--){
      const page=await get('/'+encodeURIComponent(row.slug)+'/episodes?season='+s);
      const eps=(page.data||[]).filter(x=>x.release_date>0&&+x.season===s&&+x.episode>0)
        .map(x=>({season_number:s,episode_number:+x.episode,name:x.title,
          air_date:new Date((Number(x.release_date)+43200)*1000).toISOString().slice(0,10)}))
        .filter(x=>{if(future&&x.air_date>=today)future(x);return x.air_date<=today;}).sort((a,b)=>b.episode_number-a.episode_number);
      if(eps.length)return {name:row.name_uk,slug:row.slug,kinobaza_id:row.id,tmdb:row.themoviedb_id,last_episode_to_air:eps[0]};
    }
    return null;
  }
  function mergedRelease(tm,kb){
    const today=new Date().toISOString().slice(0,10);
    function valid(ep){return ep&&ep.season_number>0&&ep.episode_number>0&&ep.air_date&&ep.air_date<=today?ep:null;}
    const a=valid(tm&&tm.last_episode_to_air),b=valid(kb&&kb.last_episode_to_air);
    if(!a&&!b)return null;
    const same=a&&b&&a.season_number===b.season_number&&a.episode_number===b.episode_number;
    const ep=same?Object.assign({},a,{name:b.name||a.name}):!b||a&&a.air_date>=b.air_date?a:b;
    return {name:kb&&kb.name||tm&&tm.name,slug:kb&&kb.slug,kinobaza_id:kb&&kb.kinobaza_id,
      provider:same?'КіноБаза + TMDB':ep===a?'TMDB':'КіноБаза',last_episode_to_air:ep};
  }
  function tracked(){
    var unique={},out=[];
    if(!F||!F.full)return out;
    (F.full().card||[]).forEach(function(c){
      if(!series(c)||!['look','continued','viewed'].includes(status(c)))return;
      if(c.source==='hikka_ua'){
        if(typeof window!=='undefined'&&window.HikkaUA&&!unique[c.id]){unique[c.id]=true;out.push({id:c.id,c:c});}
        return;
      }
      if(!c.kinobaza_id&&/^kb_[0-9]+$/.test(c.id))c=Object.assign({},c,{kinobaza_id:Number(c.id.slice(3))});
      var id=Number(c.themoviedb_id||c.tmdb_id||((!c.source||/^(tmdb|cub|lnum|num)$/i.test(c.source))&&c.id)||-c.kinobaza_id);
      if(Number.isSafeInteger(id)&&id&&!unique[id]){unique[id]=true;out.push({id:id,c:c});}
    });
    return out;
  }
  function releaseNumbering(c,s,n){
    var p=+s===1&&c.source!=='hikka_ua'&&releasePlan(c);
    return p&&absoluteEpisode(p,+n)||{s:+s,n:+n};
  }
  function startupEnabled(){
    return setting('auto')&&setting('series')&&setting('startup_series');
  }
  function checkRelease(c,ep){
    if(!startupEnabled()||status(c)!=='viewed'||!ep)return;
    var key=cardKey(c),marked=+S.get(key+'_date',0);
    var pos=releaseNumbering(c,ep.season_number,ep.episode_number);
    var air=Date.parse(ep.air_date),s=pos.s,n=pos.n;
    if(!Number.isFinite(air)||air>Date.now()||!(s>0&&n>0))return;
    var prev=S.get(key+'_baseline',null);
    prev=prev&&prev.marked===marked?releaseNumbering(c,prev.s,prev.n):null;
    var newer=prev?(s>prev.s||s===prev.s&&n>prev.n):marked>0&&air>marked;
    if(!prev||newer)S.set(key+'_baseline',{marked:marked,s:s,n:n});
    if(!newer||point(c,s,n).done)return;
    change(c,'look');
    if(!setting('exclusive')&&F.check(c).viewed&&F.check(c).look)F.remove('viewed',c);
  }
  function news(done,startup){
    startup=startup===true;
    var owner=profile(),mode=S.get('sync_news_source','both'),cacheKey=owner+'_releases_'+mode;
    var cache=S.get(cacheKey,{})||{},now=Date.now(),items=tracked();
    var api=L.Api&&L.Api.sources&&L.Api.sources.tmdb,closed=false;
    if(startup)items=items.filter(function(x){return status(x.c)==='viewed';});
    function finish(){
      if(closed)return;closed=true;
      if(startup)return;
      if(owner!==profile())return done();
      var results=items.filter(function(item){
        var ep=cache[item.id];
        if(!ep||!ep.s||!ep.n||ep.air>now||ep.air<now-30*86400000)return false;
        return !point(item.c,ep.s,ep.n).done;
      }).sort(function(a,b){return cache[b.id].air-cache[a.id].air;}).slice(0,20).map(function(item){
        var ep=cache[item.id],pos=releaseNumbering(item.c,ep.s,ep.n);
        return Object.assign({},item.c,{name:ep.name||item.c.name,slug:ep.slug||item.c.slug,kinobaza_id:ep.kb||item.c.kinobaza_id,promo:code(displaySeason(item.c,pos.s),pos.n)+' · '+ep.provider});
      });
      done(results.length?{title:'Нові серії моїх серіалів',results:results}:undefined);
    }
    if(!items.length)return finish();
    var queue=items.filter(function(x){return startup||!cache[x.id]||now-cache[x.id].at>6*3600000;})
      .sort(function(a,b){return ((cache[a.id]||{}).at||0)-((cache[b.id]||{}).at||0);});
    var offset=Number(S.get(cacheKey+'_offset',0))||0;
    if(!startup&&queue.length>6){
      offset%=queue.length;
      queue=queue.slice(offset).concat(queue.slice(0,offset)).slice(0,6);
      S.set(cacheKey+'_offset',offset+6);
    }
    function put(item,data){
      if(owner!==profile()||!data)return;
      var ep=data.last_episode_to_air,air=Date.parse(ep.air_date);
      if(startup)checkRelease(item.c,ep);
      var fresh=S.get(cacheKey,{})||{},old=fresh[item.id];
      if(old&&(old.air>air||old.at>now))return;
      fresh[item.id]={at:now,name:data.name,provider:data.provider,slug:data.slug,kb:data.kinobaza_id,
        s:ep.season_number,n:ep.episode_number,air:air};
      cache=fresh;S.set(cacheKey,cache);
    }
    if(!queue.length)return finish();
    var left=queue.length;
    setTimeout(finish,3500);
    function run(){
      if(startup&&(owner!==profile()||!startupEnabled()))return;
      var item=queue.shift();if(!item)return;
      var completed=false;
      function receive(data){
        if(completed)return;completed=true;
        put(item,data);
        if(!--left)finish();else run();
      }
      if(item.c.source==='hikka_ua'){
        window.HikkaUA.release(item.c).then(receive,function(){receive(null);});return;
      }
      var tm=mode==='kb'||item.id<0||!api||!api.get?Promise.resolve(null):tvInfo(item.id);
      var kb=mode==='tmdb'?Promise.resolve(null):kbRelease(item.c,item.id>0?item.id:0).catch(function(){return null;});
      var quick=new Promise(function(resolve){setTimeout(function(){resolve(null);},2500);});
      Promise.all([tm,Promise.race([kb,quick])]).then(function(data){
        receive(mergedRelease(data[0],data[1]));
        kb.then(function(late){
          if(!late||data[1]||owner!==profile())return;
          put(item,mergedRelease(data[0],late));
        });
      });
    }
    run();
  }
  if(L.ContentRows&&L.ContentRows.add)L.ContentRows.add({name:'sync13_news',title:'Нові серії моїх серіалів',index:2,screen:['main'],
    call:function(p){if(homePage(p)&&setting('news'))return news;}});
  if(L.Listener&&L.Listener.follow)L.Listener.follow('line',function(e){
    if(!e||e.type!=='create'||!e.data||!L.Lang||!setting('resume'))return;
    var active=L.Activity&&L.Activity.active&&L.Activity.active();
    if(!active||active.component!=='main'||!homePage(active))return;
    var row=e.data;
    if(row.title!==L.Lang.translate('title_continue')||!Array.isArray(row.results))return;
    for(var i=row.results.length-1;i>=0;i--){
      var f=F.check(row.results[i])||{};
      if(f.viewed||f.thrown)row.results.splice(i,1);
    }
    if(!F.get)return;
    var extra=(F.get({type:'history'})||[]).filter(function(c){
      var flags=F.check(c)||{};
      return flags.look&&!flags.viewed&&!flags.thrown&&!row.results.some(function(x){return cardKey(c)===cardKey(x);});
    });
    row.results.push.apply(row.results,extra.slice(0,Math.max(0,20-row.results.length)));
  });
  function onlySeason(c,row){
    var rows=seasons(c),last=c.last_episode_to_air,today=new Date().toISOString().slice(0,10);
    if(+c.number_of_seasons>rows.length&&!(last&&+last.season_number===row.s&&+last.episode_number>0))return false;
    return rows.some(function(r){return r.s===row.s&&r.episodes.length;})&&rows.every(function(r){
      if(r.s===row.s)return true;
      if(r.episodes.length)return r.episodes.every(function(p){return p.done;});
      var raw=(c.seasons||[]).find(function(x){return +x.season_number===r.s;});
      return !!(last&&+last.season_number>0&&r.s>+last.season_number||
        raw&&(raw.air_date>today||raw.episodes&&raw.episodes.length&&raw.episodes.every(function(ep){return ep.air_date>today;})));
    });
  }
  function allAvailable(c,info){
    return info.complete||!!info.all.length&&!info.next&&onlySeason(c,info.rows.find(function(r){return r.episodes.length;}));
  }
  function reconcileFinished(c,info){
    var current=status(c);
    if(!setting('auto')||!setting('series')||!allAvailable(c,info))return;
    if(current==='look'||(!current&&!S.get(cardKey(c)+'_cleared',false)))change(c,'viewed');
  }
  function mark(c,points,on,whole,previous){
    snapshot(c,points.filter(function(p){return p.done!==on;}),previous);
    batchDevice=read(profile());manualBatch=true;
    try{
      points.forEach(function(p){
        if(p.done===on)return;
        var length=+p.t.duration||0;
        T.update(Object.assign({hash:p.hash,time:on?length:0,duration:length,percent:on?100:0},p.link||{}));
      });
    }finally{
      manualBatch=false;
      if(batchDevice){
        try{save(profile(),batchDevice);later();}catch(e){note('Позначки локальні · недостатньо місця для черги');}
        batchDevice=null;
      }
    }
    var info=summary(c);
    posterChecks.delete(cardKey(c));refreshPosters();
    S.set(cardKey(c)+'_date',Date.now());
    if(!points.some(function(p){return p.s>0;})){repaint();return;}
    if(on&&whole){
      change(c,'viewed');
    }
    else if(setting('auto')&&setting('series'))change(c,allAvailable(c,info)?'viewed':info.count||on?'look':'');
    else if(!on&&status(c)==='viewed')change(c,'look');
    if(on&&whole)S.set(cardKey(c)+'_total',info.all.length);
    repaint();
  }
  function startStatus(e,external){
    if(!external)playInfo=null;
    if(!e||e.trailer||e.youtube||e.iptv)return;
    var c=e.card&&e.card.id?e.card:e.movie;
    if((!c||!c.id)&&L.Activity&&L.Activity.active){
      var a=L.Activity.active();c=a&&(a.movie&&a.movie.id?a.movie:a.card);
    }
    if(!c||!c.id)return;
    if(panel&&cardKey(panel.c)===cardKey(c))c=panel.c;
    var t=e&&e.timeline||{};
    // Android sends external after handing off the URL and may never send
    // timeupdate. The title is known even when the episode cannot be mapped.
    var history=!e.no_history&&!e.noHistory&&!e.stop_recording&&(!t.stop_recording||t.syncUnknown);
    if(external&&history)recordHistory(c);
    var ep=series(c)?localEpisode(c,e.season!=null?e.season:t.season,+(e.episode||t.episode)):null;
    // External players can open an episode without sending any timeupdate.
    if(ep&&ep.s>0&&!t.syncUnknown&&!t.stop_recording&&setting('auto')&&setting('series')&&!status(c)){
      change(c,'look');
    }
    if(external)return;
    if(series(c)&&(!ep||t.syncUnknown)){
      note('Не вдалося визначити сезон або серію');
      if(playing)playing.stop_recording=true;
      playing=null;return;
    }
    playInfo={c:c,s:ep?ep.s:0,n:ep?ep.n:0,key:cardKey(c),history:history};
    if(ep&&playing&&!playing.stop_recording&&!playing.waiting_for_user){
      var scoped=playerTimeline(c,ep.s,ep.n);
      if(playing.hash!==scoped.hash&&Object.isExtensible(playing))Object.assign(playing,scoped);
    }
  }
  function recordHistory(c){
    if(!setting('history')||!F||!F.add)return;
    var cloud=L.Account&&L.Account.Permit&&L.Account.Permit.sync;
    var ids=!cloud&&F.full&&(F.full()||{}).history;
    // Another player plugin may already have inserted the same title.
    if(Array.isArray(ids)){
      if(ids.length&&String(ids[0])===String(c.id))return;
      var existing=ids.find(function(id){return String(id)===String(c.id);});
      if(existing!=null&&existing!==c.id)c=Object.assign({},c,{id:existing});
    }else if(F.check&&(F.check(c)||{}).history)return;
    var limit=Number(S.get('history_limit',0));
    // Only pass an explicit cap. Older cores have no history_limit setting.
    if(Number.isSafeInteger(limit)&&limit>0&&Array.isArray(ids)&&ids.length<=limit)F.add('history',c,limit);
    else F.add('history',c);
  }
  function track(e){
    var p=playInfo;
    if(!p||p.key!==cardKey(p.c)||p.finished||!(e.duration>0&&e.current>0))return;
    if(playing&&(playing.stop_recording||playing.waiting_for_user))return;
    var tv=series(p.c);
    if(tv&&p.s===0)return;
    if(!p.started){
      p.started=true;
      if(p.history)recordHistory(p.c);
      if(!tv&&setting('auto')&&status(p.c)!=='viewed')change(p.c,'look');
    }
    if(!setting('auto')||tv&&!setting('series'))return;
    if(e.current*100/e.duration<threshold())return;
    p.finished=true;
    if(!tv)return change(p.c,'viewed');
    if(!(p.s>0&&p.n>0))return;
    var ep=point(p.c,p.s,p.n);
    T.update(Object.assign({hash:ep.hash,time:e.current,duration:e.duration,percent:e.current*100/e.duration},ep.link||{}));
    var info=summary(p.c);
    if(allAvailable(p.c,info))change(p.c,'viewed');
    else if(!status(p.c))change(p.c,'look');
    repaint();
  }
  function audioMenu(c,back){
    var owner=profile(),d=read(owner);
    if(!d||!d.audioRules){note('Оновіть Worker і синхронізуйте пристрій');return back();}
    var key='a:'+(series(c)?'tv':'movie')+':'+(c.themoviedb_id||c.id);
    var current=d.meta[key];
    function saveRule(s,n,off,reset){
      var row=favorite('book',c,Date.now());
      if(!row||owner!==profile()||!/^a:(movie|tv):[\w-]{1,80}$/.test(key))return back();
      enqueue({key:key,updated:Date.now(),card:row.card,s:s||0,n:n||0,off:!!off,deleted:!!reset});
      note('Правило в черзі · перевірте /watchlist після синхронізації');back();
    }
    function menu(title,items,cancel){
      L.Select.show({title:title,items:items,onBack:cancel,onSelect:function(i){i.run();}});
    }
    function main(){
      var options=[{title:'Стежити за всією карткою',run:function(){saveRule();}}];
      seasons(c).forEach(function(r){
        if(!r.episodes.length)return;
        options.push({title:'Сезон '+displaySeason(c,r.s)+'…',run:function(){
          menu('Озвучка · дані програвача або JSON',[{title:'Усі серії сезону',run:function(){saveRule(r.s);}}].concat(
            r.episodes.map(function(p){return {title:code(displaySeason(c,p.s),p.n),run:function(){saveRule(p.s,p.n);}};})),main);
        }});
      });
      options.push({title:'Не стежити',run:function(){saveRule(0,0,true);}},
        {title:'За статусом картки',run:function(){saveRule(0,0,false,true);}});
      var mode=!current||current.deleted?'За статусом':current.off?'Вимкнено':current.s?'S'+displaySeason(c,current.s)+(current.n?'E'+current.n:''):'Уся картка';
      menu('Озвучка · '+mode,options,back);
    }
    main();
  }
  function audioSettings(){
    var prev=L.Controller.enabled().name,owner=profile();
    function show(){
      var d=read(owner);
      if(!d||!d.audioRules)return note('Оновіть Worker та виконайте синхронізацію');
      var labels=Object.assign({book:'Закладки',like:'Обране'},states);
      var all=['look','scheduled','continued','wath','book','like'];
      var selected=(d.meta['a:tags']||{}).tags||all;
      L.Select.show({title:'Озвучка · автоматичне відстеження',items:all.map(function(t){
        return {title:(selected.includes(t)?'✓ ':'○ ')+labels[t],tag:t};
      }),onBack:function(){L.Controller.toggle(prev);},onSelect:function(i){
        if(owner!==profile())return;
        enqueue({key:'a:tags',updated:Date.now(),tags:selected.includes(i.tag)?selected.filter(function(t){return t!==i.tag;}):selected.concat(i.tag)});
        show();
      }});
    }
    show();
  }
  function cardMenu(ctx){
    var c=ctx.c,prev=L.Controller.enabled().name,key=cardKey(c);
    function back(){
      L.Controller.toggle(prev);
      if(L.Controller.collectionFocus&&document.body.contains(ctx.button[0]))L.Controller.collectionFocus(ctx.button[0],ctx.root);
    }
    function opt(title,run,subtitle){return {title:title,run:run,subtitle:subtitle||''};}
    function choose(title,items,cancel){
      L.Select.show({title:title,items:items,onBack:cancel||back,onSelect:function(it){
        if(key===cardKey(c)&&document.body.contains(ctx.button[0]))it.run();else back();
      }});
    }
    function confirm(text,items,on,whole,cancel){
      choose(text,[opt('Скасувати',cancel),opt('Підтвердити',function(){mark(c,items,on,whole);back();},
        on?'Позначити переглянутими':'Скинути прогрес переглянутих серій')],cancel);
    }
    function rowName(row){
      var r=ruleFor(c,row.s),name=row.s===0?'Спецвипуски':'Сезон '+displaySeason(c,row.s);
      if(/^(ova|ona|special)$/i.test(c.format||c.media_type))name=String(c.format||c.media_type).toUpperCase()+' · '+name;
      if(hikkaPart(c)&&partHint(c))name+=' · Частина '+partHint(c);
      return name+(r?' → S'+r.to+'E'+(r.offset+1)+(r.lengths.length?' · наскрізна':''):'');
    }
    function mappingMenu(){
      var rows=seasons(c,true);
      if(!rows.length)rows=Array.from({length:Math.min(100,+c.number_of_seasons||1)},function(_,i){return {s:i+1,episodes:[]};});
      var options=rows.map(function(row){
        var r=ruleFor(c,row.s),key=mapKey(c,row.s);
        function store(rule){
          var old=rules()[key];
          rule.key=key;rule.updated=Math.max(Date.now(),(old&&old.updated||0)+1);
          saveMapping(rule);
          var d=read(profile());
          if(d&&d.episodeMaps&&setting('progress'))enqueue(rule);
          note(d&&d.episodeMaps&&setting('progress')?'Зіставлення збережено':'Зіставлення збережено на пристрої');
          back();
        }
        function pick(){
          var list=Array.from({length:Math.min(100,Math.max(12,+c.number_of_seasons||0,+displaySeason(c,row.s)))},function(_,i){
            return opt('Сезон '+(i+1),function(){store({to:i+1,offset:0,tmdb:r&&r.tmdb||0,lengths:[]});});
          });
          choose('Номер сезону без зсуву',list,mappingMenu);
        }
        function edit(){
          var owner=profile();
          L.Input.edit({title:'Сезон, зсув, TMDB ID, довжини сезонів',value:r?[r.to,r.offset,r.tmdb].concat(r.lengths).join(' '):displaySeason(c,row.s)+' 0 0',free:true,nosave:true},function(value){
            if(profile()!==owner||!document.body.contains(ctx.button[0]))return back();
            if(!value)return mappingMenu();
            var text=String(value).trim(),v=text.split(/[ ,+]+/).map(Number);
            if(!/^\d+(?:[ ,+]+\d+)*$/.test(text)||v.length>103||v[0]>999||v[1]>9999||v[2]>2147483647||
               v.slice(3).some(function(x){return x<1||x>5000;})){
              note('Перевірте числа у правилі');return mappingMenu();
            }
            var next={to:v[0],offset:v[1]||0,tmdb:v[2]||0,lengths:v.slice(3)};
            choose('Застосувати до '+rowName(row)+'?',[
              opt('Скасувати',mappingMenu),
              opt('Застосувати',function(){store(next);},'Перша серія → S'+next.to+'E'+(next.offset+1)+' · '+(next.tmdb?'TMDB '+next.tmdb:showId(c))+' · попередні записи залишаться')
            ],mappingMenu);
          });
        }
        return opt(rowName(row),function(){
          var items=[opt('Вибрати сезон',pick,'Зіставити без зсуву серій'),opt('Змінити нумерацію',edit,'2 0 123 — сезон 2 серіалу TMDB 123. 1 12 0 — почати із серії 13.'),
            opt('Наскрізна нумерація',edit,'1 0 123 12 13 — розділити на сезони по 12 і 13 серій, далі сезон 3.')];
          if(r||rules()[key])items.push(opt('Повернути локальну нумерацію',function(){store({deleted:true});}));
          choose(rowName(row),items,mappingMenu);
        },r&&r.tmdb?'TMDB '+r.tmdb:showId(c));
      });
      var fallback=ruleFor(c,-1);
      options.push(opt('Якщо плеєр не вказує сезон…',function(){
        function setFallback(n){
          var k=mapKey(c,-1),old=rules()[k];
          var r=n==null?{deleted:true}:{to:n,offset:0,tmdb:0,lengths:[]};
          r.key=k;r.updated=Math.max(Date.now(),(old&&old.updated||0)+1);
          saveMapping(r);
          var d=read(profile());
          if(d&&d.episodeMaps&&setting('progress'))enqueue(r);
          note('Збережено · відкрийте список серій знову');back();
        }
        var list=[opt('Автоматично',function(){setFallback(null);},'Кілька сезонів без номера — пропустити запис')];
        rows.forEach(function(row){
          list.push(opt((fallback&&fallback.to===row.s?'✓ ':'')+rowName(row),function(){setFallback(row.s);}));
        });
        choose('Сезон для плеєра без номера',list,mappingMenu);
      },fallback?'Сезон '+displaySeason(c,fallback.to):'Автоматично'));
      choose('Зіставлення сезонів',options,main);
    }
    function pickSeason(episodes){
      var rows=seasons(c,true).filter(function(r){return r.episodes.length;});
      if(!rows.length){note('Немає даних про доступні серії');return main();}
      choose(episodes?'Серії · виберіть сезон':'Позначити окремий сезон',rows.map(function(row){
        var number=displaySeason(c,row.s),list=row.episodes,n=list.filter(function(p){return p.done;}).length;
        return opt((n===list.length?'✓ ':'') +rowName(row),function(){
          function again(){pickSeason(episodes);}
          if(!episodes)return confirm((n===list.length?'Зняти позначку · ':'Переглянуто · ')+'сезон '+number+'?',list,n!==list.length,onlySeason(c,row),again);
          choose(rowName(row),list.map(function(p){
            return opt((p.done?'✓ ':'')+'Серія '+p.n,function(){
              if(p.done)return confirm('Скинути '+code(number,p.n)+'?',[p],false,false,again);
              mark(c,[p],true,false);back();
            },p.done?'Переглянуто':p.t.percent?Math.round(p.t.percent)+'%':'');
          }),again);
        },n+' з '+list.length+' · '+Math.round(n*100/list.length)+'%');
      }),main);
    }
    function main(){
      var items=[],info=summary(c);
      if(series(c)){
        if(info.next)items.push(opt('✓ Позначити '+code(displaySeason(c,info.next.s),info.next.n),function(){mark(c,[info.next],true,false);back();},'Наступна непереглянута серія'));
        if(info.all.length||seasons(c,true).some(function(r){return r.episodes.length;})){
          items.push(opt('Позначити серію…',function(){pickSeason(true);}),opt('Позначити сезон…',function(){pickSeason(false);}));
          if(info.all.length&&!hikkaPart(c))items.push(opt('Весь серіал переглянуто',function(){confirm('Позначити всі доступні серії?',info.all,true,true,main);},info.count+' з '+info.all.length+' серій'));
        }else items.push(opt('Повторити завантаження серій',function(){back();ctx.open(false);},'Немає даних про серії, що вже вийшли'));
      }
      if(series(c))items.push(opt('Зіставлення сезонів…',mappingMenu,'Номер сезону, зсув серій та ID TMDB'));
      var active=status(c);
      Object.keys(states).forEach(function(tag){
        var complete=tag==='viewed'&&series(c);
        items.push(opt((active===tag?'✓ ':'')+states[tag],function(){
          if(complete&&info.all.length)mark(c,summary(c).all,true,true);
          else{
            snapshot(c);change(c,tag);
            if(complete)note('Статус збережено. Немає даних про доступні серії.');
          }
          back();
        },complete&&info.all.length?'Позначити всі доступні серії · '+info.all.length:''));
      });
      if(active)items.push(opt('Зняти статус',function(){snapshot(c);change(c,'');back();},'Прогрес залишиться'));
      if(undoEntry&&undoEntry.key===key)items.push(opt('↩ Скасувати останню зміну',function(){undo();back();}));
      choose('Sync · Статус перегляду',items);
    }
    main();
  }
  function requestEpisodes(run){
    return new Promise(function(resolve){
      var timer=setTimeout(function(){resolve(null);},5000);
      function done(v){clearTimeout(timer);resolve(v);}
      try{run(done);}catch(e){done(null);}
    });
  }
  function seasonRows(data){
    var rows=data&&data.seasons||data||{},groups={};
    if(Array.isArray(rows.episodes)&&rows.season_number!=null)rows=[rows];
    Object.keys(rows).forEach(function(k){
      var r=rows[k];if(!r||typeof r!=='object')return;
      var n=Number(r.season_number!=null?r.season_number:r.season!=null?r.season:!Array.isArray(rows)?k:NaN);
      if(!Number.isInteger(n)||n<0)return;
      var eps=Array.isArray(r)?r:r.episodes||[r];
      if(!Array.isArray(eps))return;
      var row=groups[n]||(groups[n]={season_number:n,episode_count:+r.episode_count||0,air_date:r.air_date,episodes:[]});
      eps.forEach(function(ep){
        var num=ep&&+(ep.episode_number||ep.episode);
        if(num>0&&!row.episodes.some(function(x){return x.episode_number===num;}))
          row.episodes.push({episode_number:num,air_date:ep.air_date||(+ep.release_date>0?new Date(+ep.release_date*1000).toISOString().slice(0,10):'')});
      });
    });
    return Object.values(groups).map(function(r){r.episodes.sort(function(a,b){return a.episode_number-b.episode_number;});return r;});
  }
  async function loadEpisodes(c,extra){
    c=releaseCard(c);
    if(c.syncSplit)return c;
    var api=L.Api||{},tm=api.sources&&api.sources.tmdb;
    var id=+(c.themoviedb_id||c.tmdb_id||((!c.source||/^(tmdb|cub|lnum|num)$/i.test(c.source))&&c.id));
    var count=+c.number_of_seasons||0;
    function usable(rows){
      if(!rows.length||count&&rows.filter(function(r){return r.season_number>0;}).length<count)return false;
      if(!rows.some(function(r){return r.season_number===0;}))rows=rows.concat((c.seasons||[]).filter(function(r){return r.season_number===0;}));
      var copy=Object.assign({},c,{seasons:rows});
      return summary(copy).all.length?copy:false;
    }
    var found=usable(seasonRows(extra));
    if(found)return found;
    if(id>0&&tm&&tm.get){
      var info=await tvInfo(id,true);
      if(info&&(!info.id||+info.id===id)){
        c=Object.assign({},c);
        ['number_of_seasons','number_of_episodes','last_episode_to_air','next_episode_to_air','seasons'].forEach(function(k){if(info[k]!=null)c[k]=info[k];});
        count=+c.number_of_seasons||count;
        var complete=summary(c);
        if(complete.all.length&&(!count||complete.rows.length>=count))return c;
      }
    }
    if(!count&&c.slug&&c.kinobaza_id){
      var detail=await requestEpisodes(function(done){
        fetch('https://kinobazaua.com/api/v1/titles/'+encodeURIComponent(c.slug)).then(function(r){return r.json();}).then(done).catch(function(){done(null);});
      });
      if(detail&&+detail.id===+c.kinobaza_id)count=+detail.number_of_seasons;
    }
    if(!Number.isInteger(count)||count<1||count>100)return null;
    var ids=Array.from({length:count},function(_,i){return i+1;});
    async function bySource(source,card){
      if(!source||!source.seasons)return null;
      var rows=[];
      for(var i=0;i<ids.length;i+=2){
        var batch=ids.slice(i,i+2);
        var data=await requestEpisodes(function(done){source.seasons(card,batch,done);});
        if(!data)return null;
        rows=rows.concat(seasonRows(data));
      }
      return usable(rows);
    }
    found=await bySource(api,c);
    if(!found&&id>0&&c.source!=='tmdb')found=await bySource(tm,Object.assign({},c,{id:id,source:'tmdb'}));
    if(!found&&c.slug&&c.kinobaza_id&&count<=30){
      var pages=[];
      for(var i=0;i<ids.length;i+=2){
        var pair=await requestEpisodes(function(done){
          Promise.all(ids.slice(i,i+2).map(function(n){
          return fetch('https://kinobazaua.com/api/v1/titles/'+encodeURIComponent(c.slug)+'/episodes?season='+n)
            .then(function(res){return res.json();}).then(function(page){
              return {season_number:n,episodes:page.data.filter(function(ep){return +ep.season===n;})};
            });
        })).then(done).catch(function(){done(null);});
        });
        if(!pair)return null;
        pages=pages.concat(pair);
      }
      found=usable(seasonRows(pages));
    }
    return found||null;
  }
  function attach(e){
    if(!e||e.type!=='complite'||!e.data||!e.data.movie||!e.object||!e.object.activity)return;
    var c=releaseCard(e.data.movie),root=e.object.activity.render(),bar=root.find('.full-start-new__buttons,.full-start__buttons').first();
    if(!bar.length||bar.find('.sync12-button').length||!c.id)return;
    var button=$('<div class="full-start__button selector sync12-button" role="button" aria-label="Sync · Статус перегляду"><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M12 5a7 7 0 0 0 0 14Z"/></svg><span>Sync</span></div>');
    var play=bar.find('.button--play').first();
    if(play.length)button.insertAfter(play);else bar.prepend(button);
    var bell=$('<div class="full-start__button selector sync-audio-button" role="button" aria-label="Стежити за озвучкою"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 20h4"/></svg><span>Озвучка</span></div>');
    bell.insertAfter(button);
    bell.on('hover:enter click',function(){
      if(Date.now()-last<300)return;
      last=Date.now();
      openMenu(true);
    });
    var line=$('<div class="sync12-line" style="font-size:1.06em;font-weight:500;line-height:1.4;margin:.55em 0;color:#fff;text-shadow:0 1px 4px #000"></div>');
    var rating=root.find('.full-start-new__rate-line,.full-start__rate-line').first();
    if(rating.length)line.insertAfter(rating);else line.insertBefore(bar);
    var ctx=panel={c:c,root:root,button:button,draw:draw,open:openMenu},last=0,pending,waiting;
    button.on('hover:enter click',function(){if(Date.now()-last>300){last=Date.now();openMenu(false);}});
    function draw(){
      var info=summary(c),active=status(c),name=states[active]||'Без статусу';
      var parts=[(active?'✓  ':'◐  ')+name],key=cardKey(c);
      var date=+S.get(key+'_date',0);
      if(series(c)){
        if(hikkaPart(c))parts.push('Сезон '+displaySeason(c,info.rows.length?info.rows[0].s:1));
        else if(c.syncSplit)parts.push(c.number_of_seasons+(c.number_of_seasons<5?' сезони':' сезонів'));
        var total=info.all.length||+c.number_of_episodes;
        if(info.all.length)parts.push(info.count+' з '+total+' серій');
        else if(total)parts.push('Серій: '+total);
        info.all.forEach(function(p){date=Math.max(date,+p.t.updated||0);});
      }else{
        var t=point(c,0,0).t;
        if(t.percent)parts.push(Math.round(t.percent)+'%');
        date=Math.max(date,+t.updated||0);
      }
      if(date>1)parts.push(new Date(date).toLocaleDateString('uk-UA'));
      line.text(parts.join('   •   ')).css('white-space','pre-wrap');
      button.attr('title','Sync · '+name);
    }
    function ready(){
      if(ctx!==panel)return;
      if(series(c)){
        var info=summary(c),key=cardKey(c)+'_total',previous=+S.get(key,0);
        if(previous&&info.all.length>previous&&info.next&&status(c)==='viewed'&&setting('auto')&&setting('series'))change(c,'look');
        reconcileFinished(c,info);
        if(info.all.length)S.set(key,info.all.length);
      }
      draw();
    }
    ctx.refreshLayout=function(){
      if(ctx!==panel||!document.body.contains(button[0]))return;
      var updated=releaseCard(c);
      if(updated!==c){ctx.c=c=updated;ready();}
    };
    ready();
    if(setting('ua_audio'))[1500,5000,15000].forEach(function(ms){setTimeout(function(){
      if(panel===ctx&&document.body.contains(button[0]))inspectVoices(ctx);
    },ms);});
    ctx.fetchEpisodes=function(){return loadEpisodes(c,e.data.episodes);};
    ctx.setEpisodes=function(data){
      if(data&&panel===ctx){ctx.c=c=data;ready();}
    };
    function load(){
      if(!pending)pending=ctx.fetchEpisodes().catch(function(){return null;}).then(function(data){
        pending=null;
        ctx.setEpisodes(data);
      });
      return pending;
    }
    function openMenu(audio){
      if(waiting)return;
      var prev=L.Controller.enabled().name,owner=profile();
      function show(){
        waiting=false;
        if(panel!==ctx||profile()!==owner||!document.body.contains(button[0])||L.Controller.enabled().name!==prev)return;
        if(!audio)return cardMenu(ctx);
        audioMenu(c,function(){L.Controller.toggle(prev);if(L.Controller.collectionFocus)L.Controller.collectionFocus(bell[0],root);});
      }
      var info=series(c)&&summary(c);
      if(!info||info.all.length&&(!+c.number_of_seasons||info.rows.length>=+c.number_of_seasons))return show();
      waiting=true;note('Завантажую серії…');load().then(show);
    }
    // Missing metadata is loaded only on explicit menu access.
  }
  function registerLayout(data){
    rememberPlan(data,false);
    if(panel&&panel.refreshLayout)panel.refreshLayout();
  }
  window.SyncEpisodes={registerLayout:registerLayout,version:'1.7.5',timeline:playerTimeline,releaseCard:releaseCard,displaySeason:displaySeason};
  if(L.Listener&&L.Listener.follow)L.Listener.follow('full',attach);
  function flush(){
    if(playerProfile!==profile()||!playing||!dirty||playing.stop_recording||playing.waiting_for_user)return;
    enqueue(position(playing.hash,playing,Date.now()));dirty=false;
    sync(false);
  }
  follow(L.Player,'start',function(e){resetClock();flush();playing=e&&e.timeline;playerProfile=profile();dirty=false;startStatus(e);});
  follow(L.Player,'external',function(e){startStatus(e,true);});
  follow(L.PlayerVideo,'timeupdate',function(e){
    if(e){inspectAudio();measure(e);track(e);skipWatched(e);}
    if(playing&&e&&e.duration&&e.current>0&&!playing.waiting_for_user&&!playing.stop_recording){
      if(playInfo&&playInfo.n>0){playing.time=e.current;playing.duration=e.duration;playing.percent=Math.min(100,e.current*100/e.duration);}
      dirty=true;
    }
  });
  follow(L.PlayerVideo,'pause',function(){resetClock();flush();});
  follow(L.Player,'destroy',function(){resetClock();flush();playing=null;playInfo=null;dirty=false;repaint();});
  follow(T,'update',function(e){
    legacyFile=null;var p=e&&e.data;repaint();
    if(playing&&playerProfile!==profile())return;
    if(p&&p.road){
      enqueue(position(p.hash,p.road,+p.road.updated||Date.now()));
      if(!manualBatch&&p.road.percent>=threshold()){posterChecks.clear();refreshPosters();}
    }
  });
  // The stock bookmark and poster menus call Favorite.toggle. Favorite.add is
  // also used for cloud imports and metadata refreshes, which must never mark
  // newly released episodes just because an older "viewed" tag was restored.
  if(F&&F.toggle&&F.check&&T&&T.update){
    var originalToggle=F.toggle;
    F.toggle=function(tag,card){
      if(tag!=='viewed'||!card||!card.id||applying||undoing||!series(card)||(F.check(card)||{}).viewed)
        return originalToggle.apply(this,arguments);
      var ctx=panel&&cardKey(panel.c)===cardKey(card)?panel:null;
      var c=ctx?ctx.c:releaseCard(card),before=statusSnapshot(c);
      var result=originalToggle.apply(this,arguments);
      if(!(F.check(card)||{}).viewed)return result;
      undoEntry=before;
      var info=summary(c);
      if(info.all.length&&(!+c.number_of_seasons||info.rows.length>=+c.number_of_seasons)){
        mark(c,info.all,true,true,before);
      }else{
        // A compact poster may have no season list. Re-check the profile,
        // current selection and undo token after the asynchronous lookup.
        (ctx?ctx.fetchEpisodes():loadEpisodes(c)).then(function(data){
          if(undoEntry!==before||before.key!==cardKey(c)||!(F.check(card)||{}).viewed)return;
          var points=summary(data||c).all;
          if(!points.length)return note('Статус збережено. Немає даних про доступні серії.');
          mark(data||c,points,true,true,before);
          if(ctx&&data)ctx.setEpisodes(data);
        }).catch(function(){if(undoEntry===before)note('Не вдалося оновити позначки серій');});
      }
      return result;
    };
  }
  // Siaivo emits synchronous 'add' events for existing tags while enriching a card.
  // Real adds also fire after insertion, so capture membership before refresh only.
  var refreshingFavorite=null;
  if(F&&typeof F.refresh==='function'&&typeof F.check==='function'){
    var originalRefresh=F.refresh;
    F.refresh=function(card){
      var previous=refreshingFavorite;
      try{
        refreshingFavorite=null;
        if(card&&card.id!=null){
          refreshingFavorite={id:String(card.id),flags:Object.assign({},F.check(card))};
        }
        return originalRefresh.apply(this,arguments);
      }finally{refreshingFavorite=previous;}
    };
  }
  ['add','added','remove'].forEach(function(type){follow(F,type,function(e){
    if(!e||applying||e.method==='card'||!e.card)return;
    var c=e.card;
    if(type==='add'&&refreshingFavorite&&refreshingFavorite.id===String(c.id)&&refreshingFavorite.flags[e.where])return;
    refreshPosters();
    if(e.where!=='history')calendarSoon();
    if(type==='remove'&&F.full)c=(F.full().card||[]).find(function(x){return String(x.id)===String(c.id);})||c;
    if(states[e.where]&&F.remove){
      if(type==='remove'&&!status(c))S.set(cardKey(c)+'_cleared',true);
      if(type!=='remove'){
        S.set(cardKey(c)+'_cleared',false);
        S.set(cardKey(c)+'_last',e.where);
        S.set(cardKey(c)+'_date',Date.now());
        if(!undoing)afterStatus(c,e.where);
      }
      repaint();
    }
    var r=favorite(e.where,c,Date.now());
    if(r&&type==='remove')r.deleted=true;
    enqueue(r);
  });});
  window.addEventListener('pagehide',function(){resetClock();flush();});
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
        if((await api({url:url},'health',{})).version!=='1.1')throw Error('оновіть сервер Sync до 1.1');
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
  param('calendar','Мої серіали в календарі Lampa','trigger',calendarSoon);
  param('picks','Рекомендації за історією','trigger');
  param('stats_cloud','Обмін статистикою між пристроями','trigger');
  A.addParam({component:'sync_d1',param:{name:'sync_ua_audio',type:'trigger',default:false},field:{name:'Повідомляти про українську доріжку HD',description:'Підтвердіть у Telegram командою /ua 1080. Надсилає назву, ID та якість власному Worker.'}});
  param('audio_tags','Статуси для моніторингу озвучки','button',audioSettings,'Статус має пріоритет над закладками. Переглянуте й покинуте пропускаються.');
  param('stats','Статистика переглядів','button',statistics);
  param('undo','Скасувати останню зміну позначок Sync','button',undo);
  param('resume','Інтеграція з «Продовжити перегляд»','trigger');
  A.addParam({component:'sync_d1',param:{name:'sync_news_source',type:'select',default:'both',
    values:{both:'КіноБаза + TMDB',kb:'КіноБаза',tmdb:'TMDB'}},
    field:{name:'Джерело нових серій',description:'Для головної сторінки. У Telegram виберіть /source kb, /source tmdb або /source both.'}});
  param('news','Нові серії моїх серіалів','trigger');
  param('next','Пропускати переглянуті серії','trigger',null,'Увімкніть також автоматичний перехід у налаштуваннях плеєра Lampa.');
  param('alerts','Сповіщення Telegram','button',function(){note('Команди бота · /alerts_on та /alerts_off');},'Worker із розкладом · КіноБаза та TMDB (із TMDB_TOKEN).');
  param('auto','Автоматична зміна статусів','trigger');
  param('exclusive','Взаємовиключні статуси','trigger');
  param('series','Автостатус серіалів','trigger',null,'При запуску серії серіал або аніме без статусу отримає позначку «Дивлюся».');
  A.addParam({component:'sync_d1',param:{name:'sync_threshold',type:'select',default:'90',values:{80:'80%',85:'85%',90:'90%',95:'95%',100:'100%'}},field:{name:'Поріг перегляду'},onChange:repaint});
  param('keep_like','Зберігати «Подобається»','trigger',null,'Якщо вимкнути, завершення перегляду зніме позначку.');
  param('keep_book','Зберігати закладки','trigger',null,'Якщо вимкнути, завершення перегляду прибере картку із закладок.');
  param('server','Адреса Worker','input',null,'https://…workers.dev');
  param('progress','Позиція перегляду','trigger');
  param('history','Історія','trigger',null,'Додавати картку при передачі відео зовнішньому програвачу або на початку відтворення у Lampa. Працює окремо від «Продовжити перегляд».');
  param('bookmarks','Закладки','trigger');
  param('startup','Синхронізація при запуску','trigger');
  param('pair','Підключити Telegram','button',pair,'Надішліть боту /pair. Після прив’язки почнеться обмін увімкненими даними.');
  param('status','Статус','button',function(){
    var d=read(profile());note(!d?'не підключено':'№'+d.id+' · '+(d.error||(d.last?new Date(d.last).toLocaleString():'очікування')));
  });
  param('now','Синхронізувати зараз','button',function(){return sync(true);});
  param('restore','Повторно отримати дані','button',function(){return sync(true,true);});
  // Keep backups separate from device credentials, playback and the ordinary sync cursor.
  var prefGroup='53796e6350726566',prefPart='u:'+prefGroup+':settings.',restoring=false,transferring=false;
  function preferenceRecord(key){return key==='g:'+prefGroup||key.indexOf(prefPart)===0;}
  function protectedName(key){
    return !key||key in Object.prototype||key==='prototype'||
      /password|passwd|secret|token|authoriz|credential|cookie|session|api[._-]?key|private[._-]?key|parental|pincode|passphrase|account|device[._-]?id/i.test(key)||
      /(^|[.:\s_-])(auth|bearer|login|email|pin|pass|pwd|key|sid|jwt|oauth|uuid|mac|profile|profiles|user|users|credentials?)([.:\s_-]|$)/i.test(key);
  }
  function preferenceName(key){
    if(key==='cache_images'||key==='history_limit'||key==='sync_history')return true;
    return typeof key==='string'&&key.length<=240&&!protectedName(key)&&!/[<>\x00-\x1f]/.test(key)&&
      !/^(sync_d1|sync_server|sync_ua_audio|sync_stats_cloud|plugins$|plugins_blacklist|app\.js|testsize|device_name|setting_member|cub_domain|adult_content|favorite(?:$|_)|timeline|timecode|ua_local_time_|kbua_title_refs|ua_verified_seasons|online_view|torrents_view|user_clarifys|storage_worker|cloud_|player_nw_path)/i.test(key)&&
      !/(^|[.:\s_-])(cache|logs?|temp|history|recent|queue|progress|watchtime|searches|blacklist|runtime|statistics|debug)([.:\s_-]|$)|\.js$/i.test(key);
  }
  function privateText(value){
    return /(?:\/\/[^/\s]*@|[?&](?:\w*(?:token|secret|pass|key|auth|sign|session)\w*|email|login|sid|user|pin)=|bearer\s+|^eyJ[\w-]+\.[\w-]+\.|^[^:/@\s]+@[^/@\s]+\.[^/@\s]+$|\{storage_|^\s*(?:javascript:|data:|<script))/i.test(value);
  }
  // Preserve raw strings (including leading zeroes). Redact mixed configuration objects
  // recursively and keep the receiving device's private fields on a restore.
  function cleanPreference(raw,previous){
    function clean(value,old,depth){
      if(depth>20)return;
      if(typeof value==='string')return privateText(value)?undefined:value;
      if(!value||typeof value!=='object')return value;
      if(Array.isArray(value)){
        var list=[];
        for(var i=0;i<value.length;i++){
          var child=clean(value[i],null,depth+1);
          if(child===undefined||JSON.stringify(child)!==JSON.stringify(value[i]))return;
          list.push(child);
        }
        return list;
      }
      var result=Object.create(null);
      if(old&&typeof old==='object'&&!Array.isArray(old))Object.keys(old).forEach(function(k){
        if(!(k in Object.prototype)&&k!=='prototype')result[k]=old[k];
      });
      Object.keys(value).forEach(function(k){
        if(protectedName(k))return;
        var item=clean(value[k],result[k],depth+1);
        if(item!==undefined)result[k]=item;
      });
      return result;
    }
    if(typeof raw!=='string')return;
    if(!/^\s*[\[{]/.test(raw))return privateText(raw)?undefined:raw;
    var value,old;
    try{value=JSON.parse(raw);}catch(e){return;}
    if(previous)try{old=JSON.parse(previous);}catch(ignore){}
    var filtered=clean(value,old,0);
    if(filtered===undefined)return;
    var json=JSON.stringify(filtered);
    return json===JSON.stringify(value)?raw:json;
  }
  function rawSetting(key,known){
    var value=localStorage.getItem(key);
    if(value!=null)return value;
    if(known&&known.has(key)&&S.value)return S.value(key);
    return null;
  }
  function pluginList(raw){
    var list=raw?JSON.parse(raw):[];
    if(!Array.isArray(list))throw Error('не вдалося прочитати список плагінів');
    return list.map(function(p){return typeof p==='string'?{url:p,status:1}:p;});
  }
  function portablePlugin(p){
    if(!p||typeof p.url!=='string'||p.url.length>2048||privateText(p.url)||
       !/^https?:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[^\s<>"'{}\\]*)?$/i.test(p.url))return;
    var entry={url:p.url,status:/^(1|true)$/.test(String(p.status))?1:0};
    if(typeof p.name==='string'&&!/[<>]/.test(p.name)&&!privateText(p.name))entry.name=p.name.slice(0,120);
    return entry;
  }
  function capturePreferences(){
    var data=Object.create(null),known=new Set(S.keys?S.keys():Object.keys(localStorage));
    Array.from(known).sort().forEach(function(key){
      if(!preferenceName(key))return;
      var value=cleanPreference(rawSetting(key,known));
      if(value!==undefined)data[key]=value;
    });
    var plugins=pluginList(rawSetting('plugins',known)).map(portablePlugin).filter(Boolean);
    if(!Object.keys(data).length&&!plugins.length)throw Error('немає налаштувань для копії');
    return {v:1,created:Date.now(),data:data,plugins:plugins};
  }
  function checkPreferences(copy){
    if(!copy||copy.v!==1||!Number.isSafeInteger(copy.created)||!copy.data||typeof copy.data!=='object'||
       Array.isArray(copy.data)||!Array.isArray(copy.plugins)||copy.plugins.some(function(p){return !portablePlugin(p);})||
       Object.keys(copy.data).some(function(k){
         return !preferenceName(k)||typeof copy.data[k]!=='string'||cleanPreference(copy.data[k])!==copy.data[k];
       }))throw Error('некоректна копія налаштувань');
  }
  function preferenceSummary(copy){
    return Object.keys(copy.data).length+' налаштувань · плагінів '+copy.plugins.length;
  }
  // Keep the snapshot and its auto-save switch together. A full localStorage
  // must not prevent either action. Wait for the transaction, not just put().
  function indexedBackup(path,copy){
    return new Promise(function(resolve,reject){
      var open=window.indexedDB.open('lampa-sync-settings',1),expired=false;
      var timeout=setTimeout(unavailable,5000);
      function unavailable(){
        expired=true;
        clearTimeout(timeout);
        reject(Error('IndexedDB недоступна'));
      }
      open.onblocked=open.onerror=unavailable;
      open.onupgradeneeded=function(){
        if(expired)open.transaction.abort();
        else open.result.createObjectStore('profiles');
      };
      open.onsuccess=function(){
        clearTimeout(timeout);
        var db=open.result;
        if(expired){db.close();return;}
        try{
          var tx=db.transaction('profiles',copy?'readwrite':'readonly'),store=tx.objectStore('profiles');
          var request=copy?store.put(copy,path):store.get(path);
          tx.oncomplete=function(){resolve(request.result);};
          tx.onabort=function(){reject(tx.error||Error('транзакцію скасовано'));};
        }catch(e){reject(e);}
        finally{db.close();}
      };
    });
  }
  async function localBackup(key){
    var path=key+':settings',copy,legacy,dbError,invalid;
    try{if(window.indexedDB)copy=await indexedBackup(path);}
    catch(e){dbError=e;}
    // 1.7.3 wrote JSON directly. A TV can also temporarily lose access to
    // IndexedDB, so prefer the most recent successful write across both stores.
    try{legacy=JSON.parse(localStorage.getItem(path)||'null');}
    catch(e){invalid=true;}
    function stamp(item){
      var time=item&&(item.savedAt||item.created);
      return Number.isSafeInteger(time)&&time>0?time:0;
    }
    if(stamp(legacy)>stamp(copy))copy=legacy;
    var enabled=copy&&typeof copy.auto==='boolean'?copy.auto:localStorage.getItem(path+':auto')==='1';
    return {copy:copy,enabled:enabled,stamp:stamp(copy),dbError:dbError,invalid:invalid||legacy&&!stamp(legacy)};
  }
  function storageFull(e){
    return e&&(e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'||e.code===22||e.code===1014);
  }
  async function storeBackup(path,copy,dbError){
    if(!dbError){
      try{
        if(window.indexedDB){
          await indexedBackup(path,copy);
          return 'IndexedDB';
        }
      }catch(e){dbError=e;}
    }
    var raw=JSON.stringify(copy);
    try{
      localStorage.setItem(path,raw);
      return 'localStorage';
    }catch(e){
      if(!storageFull(dbError)&&!storageFull(e))throw Error('пристрій не дозволив запис локальної копії');
      var bytes=typeof TextEncoder==='undefined'?0:new TextEncoder().encode(raw).length;
      var size=bytes?' ('+Math.ceil(bytes/1024)+' КіБ)':'';
      throw Error('немає місця для локальної копії'+size+' · попередні дані не змінено');
    }
  }
  var savingLocal=false,autoFailure='';
  async function saveLocalPreferences(key,action){
    if(savingLocal||restoring){
      if(action==='timer')return;
      throw Error('зачекайте завершення роботи з копією');
    }
    savingLocal=true;
    try{
      var state=await localBackup(key),old=state.copy,path=key+':settings';
      if(action==='timer'&&(!state.enabled||playing||profile()!==key))return;
      if(profile()!==key)throw Error('профіль змінено');
      var copy=action==='disable'?old:capturePreferences();
      if(!copy){localStorage.removeItem(path+':auto');note('локальну автокопію вимкнено');return;}
      if(action==='timer'&&old&&JSON.stringify(old.data)===JSON.stringify(copy.data)&&
         JSON.stringify(old.plugins)===JSON.stringify(copy.plugins))return;
      copy.auto=action==='enable'||action!=='disable'&&state.enabled;
      copy.savedAt=Math.max(Date.now(),state.stamp+1);
      var location=await storeBackup(path,copy,state.dbError);
      autoFailure='';
      if(action==='now')note('збережено на пристрої · '+location+' · '+preferenceSummary(copy));
      if(action==='enable'||action==='disable')note('локальну автокопію '+(copy.auto?'увімкнено':'вимкнено'));
    }finally{savingLocal=false;}
  }
  function mergedPlugins(previous,plugins){
    var list=pluginList(previous);
    plugins.forEach(function(p){
      var entry=portablePlugin(p),syncUrl=/\/sync\.js(?:[?#]|$)/i;
      if(syncUrl.test(entry.url)&&list.some(function(x){return x&&syncUrl.test(x.url);}))return;
      var found=list.find(function(x){return x&&x.url===entry.url;});
      if(found)found.status=entry.status;
      else list.push(entry);
    });
    return JSON.stringify(list);
  }
  async function writePreference(key,value){
    if(value===null){
      if(S.erase)S.erase(key);
      else localStorage.removeItem(key);
    }else if(S.restore){
      if(!await S.restore(key,value))throw Error('запис не вдався');
    }else{
      localStorage.setItem(key,value);
      if(S.set)S.set(key,value,true);
    }
  }
  async function restorePreferences(copy,withPlugins,check){
    if(busy||restoring||savingLocal||playing)throw Error('дочекайтеся завершення обміну та закрийте плеєр');
    checkPreferences(copy);
    var undo=[],keys=Object.keys(copy.data),known=S.keys?new Set(S.keys()):null;
    if(withPlugins&&copy.plugins.length)keys.push('plugins');
    restoring=true;
    try{
      for(var i=0;i<keys.length;i++){
        check();
        var key=keys[i],before=rawSetting(key,known);
        // Never replace a local credential or a protected array with a plain value.
        if(key!=='plugins'&&before!==null){
          var filtered=cleanPreference(before);
          if(filtered===undefined||filtered!==before&&!/^\s*\{/.test(copy.data[key]))continue;
        }
        var next=key==='plugins'?mergedPlugins(before,copy.plugins):cleanPreference(copy.data[key],before);
        if(next===before)continue;
        undo.push([key,before]);
        await writePreference(key,next);
      }
      check();
      note('відновлено · змінено '+undo.length+' записів. Перезапустіть Lampa');
    }catch(e){
      var failed=false;
      while(undo.length){
        var pair=undo.pop();
        try{await writePreference(pair[0],pair[1]);}catch(ignore){failed=true;}
      }
      throw Error(failed?'частину налаштувань не вдалося повернути':'відновлення скасовано · перевірте профіль і вільне місце');
    }finally{restoring=false;}
  }
  // One private user collection per Worker owner. Its manifest and all numbered
  // entries fit in a single D1 batch (30 records, each below 6000 characters).
  function preferenceCrypto(){
    if(!window.crypto||!window.crypto.subtle||typeof TextEncoder==='undefined'||typeof TextDecoder==='undefined')
      throw Error('для хмари потрібен Web Crypto. Відкрийте Lampa через HTTPS або збережіть копію на пристрої');
    return window.crypto;
  }
  async function preferenceKey(password,salt,usage){
    var subtle=preferenceCrypto().subtle;
    var base=await subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
    return subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:600000,hash:'SHA-256'},base,
      {name:'AES-GCM',length:256},false,[usage]);
  }
  async function packPreferences(copy,password){
    var crypto=preferenceCrypto(),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    var plain=new TextEncoder().encode(JSON.stringify(copy));
    if(plain.length+44>29*4200)throw Error('копія завелика для хмари · збережіть на пристрої');
    var key=await preferenceKey(password,salt,'encrypt');
    var cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,plain);
    var bytes=new Uint8Array(28+cipher.byteLength),parts=[];
    bytes.set(salt);bytes.set(iv,16);bytes.set(new Uint8Array(cipher),28);
    for(var i=0;i<bytes.length;i+=4200)parts.push(btoa(String.fromCharCode.apply(null,bytes.subarray(i,i+4200))));
    return parts;
  }
  async function unpackPreferences(parts,password){
    var crypto=preferenceCrypto(),plain;
    try{
      var binary=atob(parts.join('')),bytes=new Uint8Array(binary.length);
      for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
      var key=await preferenceKey(password,bytes.subarray(0,16),'decrypt');
      plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(16,28)},key,bytes.subarray(28));
    }catch(e){throw Error('невірний пароль або пошкоджена копія');}
    var copy=JSON.parse(new TextDecoder().decode(plain));
    checkPreferences(copy);
    return copy;
  }
  async function uploadPreferences(device,copy,password,check){
    var parts=await packPreferences(copy,password),stamp=Date.now();
    var rows=[{key:'g:'+prefGroup,name:'Налаштування Lampa · Sync',updated:stamp,format:'sync-preferences-1',parts:parts.length}];
    parts.forEach(function(part,i){
      rows.push({key:prefPart+i,updated:stamp,card:{id:'settings.'+i,title:'Sync · частина '+(i+1)},payload:part});
    });
    check();
    var result=await api(device,'sync',{version:'1.1',cursor:device.cursor||0,items:rows});
    check();
    if(!result.winners||!rows.every(function(r){
      return result.winners.some(function(w){
        return w.key===r.key&&w.updated===stamp&&w.payload===r.payload&&w.parts===r.parts&&w.format===r.format;
      });
    }))throw Error('запис не підтверджено · перевірте годинник пристрою та повторіть');
    note('зашифровано й збережено у Sync · '+preferenceSummary(copy));
  }
  async function downloadPreferences(device,password,check){
    // A read-only cursor also works when bookmark sync is disabled. Never advance
    // the playback cursor, or keep a duplicate of the ciphertext in d.meta.
    var cursor=0,rows=Object.create(null),page;
    do{
      check();
      page=await api(device,'sync',{version:'1.1',cursor:cursor,items:[]});
      check();
      if(page.version!=='1.1'||!Array.isArray(page.items)||page.more&&!(page.cursor>cursor))throw Error('помилка обміну');
      page.items.forEach(function(row){
        if(preferenceRecord(row.key)&&!row.deleted)rows[row.key]=row;
      });
      cursor=page.cursor;
    }while(page.more);
    var head=rows['g:'+prefGroup],parts=[];
    if(!head)throw Error('хмарної копії налаштувань ще немає');
    if(head.format!=='sync-preferences-1'||!Number.isInteger(head.parts)||head.parts<1||head.parts>29)throw Error('невідомий формат копії');
    for(var i=0;i<head.parts;i++){
      var row=rows[prefPart+i];
      if(!row||row.updated!==head.updated||typeof row.payload!=='string'||row.payload.length>5600)throw Error('неповна копія · повторіть обмін');
      parts.push(row.payload);
    }
    return unpackPreferences(parts,password);
  }
  async function preferenceMenu(){
    var key=profile(),prev=L.Controller.enabled().name,device=read(key);
    function back(){L.Controller.toggle(prev);}
    function check(){
      if(key!==profile())throw Error('профіль змінено');
    }
    function connected(){
      check();
      var now=read(key);
      if(!device||!now||device.token!==now.token||device.url!==now.url)throw Error('перевірте підключення Sync');
    }
    function failure(e){back();note(e.message||'помилка копіювання');}
    function opt(title,run){return {title:title,run:run};}
    function choose(title,items){
      L.Select.show({title:title,items:items,onBack:back,onSelect:async function(item){
        try{check();return await item.run();}catch(e){failure(e);}
      }});
    }
    function confirm(copy,guard){
      guard();checkPreferences(copy);
      function applyCopy(plugins){
        back();
        return restorePreferences(copy,plugins,guard).catch(failure);
      }
      var options=[opt('Скасувати',back),opt('Відновити лише налаштування',function(){return applyCopy(false);})];
      if(copy.plugins.length&&!S.get('parental_control',false)&&!(L.Account&&L.Account.Permit&&L.Account.Permit.child)){
        options.push(opt('Відновити також список і стан плагінів',function(){
          choose('Додати плагіни з довіреної копії? Після перезапуску вони зможуть виконувати код.',[
            opt('Скасувати',back),opt('Довіряю цій копії · відновити',function(){return applyCopy(true);})
          ]);
        }));
      }
      choose(new Date(copy.created).toLocaleString()+' · '+preferenceSummary(copy),options);
    }
    function cloud(upload){
      connected();preferenceCrypto();
      function prompt(title,callback){
        return L.Input.edit({title:title,value:'',password:true,nosave:true,free:true,confirmOnly:true,onCancel:back},function(value){
          try{
            connected();
            if(!value)return back();
            if(value.length<8)throw Error('пароль має містити щонайменше 8 символів');
            return callback(value);
          }catch(e){failure(e);}
        });
      }
      async function transfer(password){
        back();
        if(transferring)return note('обмін налаштуваннями триває');
        transferring=true;
        try{
          connected();
          if(upload)await uploadPreferences(device,capturePreferences(),password,connected);
          else confirm(await downloadPreferences(device,password,connected),connected);
        }catch(e){failure(e);}
        finally{transferring=false;}
      }
      if(!upload)return prompt('Пароль хмарної копії Sync',transfer);
      choose('Замінити спільну копію на сервері Sync? Пароль не зберігається.',[
        opt('Скасувати',back),opt('Зберегти зашифровану копію',function(){
          return prompt('Новий пароль копії · мінімум 8 символів',function(password){
            return prompt('Повторіть пароль копії',function(repeat){
              if(password!==repeat)throw Error('паролі не збігаються');
              return transfer(password);
            });
          });
        })
      ]);
    }
    var enabled;
    try{enabled=(await localBackup(key)).enabled;check();}
    catch(e){return failure(e);}
    choose('Налаштування Lampa та плагінів · Sync 1.7.5',[
      opt('Зберегти на пристрої',function(){back();return saveLocalPreferences(key,'now');}),
      opt('Відновити з пристрою',async function(){
        var state=await localBackup(key);
        if(!state.copy)throw Error(state.invalid?'пошкоджена локальна копія':state.dbError?'IndexedDB недоступна · повторіть спробу':'локальної копії ще немає');
        confirm(state.copy,check);
      }),
      opt((enabled?'Вимкнути':'Увімкнути')+' автокопію на пристрої кожні 5 хв',function(){
        back();
        return saveLocalPreferences(key,enabled?'disable':'enable');
      }),
      opt('Зберегти в хмарі Sync',function(){cloud(true);}),
      opt('Відновити з хмари Sync',function(){return cloud(false);})
    ]);
  }
  param('preferences','Налаштування Lampa та плагінів','button',preferenceMenu,
    'Локальна копія або зашифрована копія на вашому Worker. Після відновлення перезапустіть Lampa.');
  function categories(){
    var k=profile(),prev=L.Controller.enabled().name;
    function back(){L.Controller.toggle(prev);}
    function choose(title,items,cancel){
      L.Select.show({title:title,items:items,onBack:cancel,onSelect:function(item){
        if(profile()===k&&read(k))item.run();else back();
      }});
    }
    function option(title,run){return {title:String(title).replace(/[<>]/g,''),run:run};}
    function rows(prefix){
      var d=read(k);
      return Object.keys(d.meta).filter(function(key){return key.indexOf(prefix)===0&&!preferenceRecord(key)&&!d.meta[key].deleted;})
        .map(function(key){return d.meta[key];}).sort(function(a,b){return b.rank-a.rank;});
    }
    function title(c){return c.title||c.name||String(c.id);}
    function edit(group){
      L.Input.edit({title:group?'Перейменувати':'Нова категорія',value:group?group.name:'',free:true,nosave:true},function(v){
        if(profile()!==k||!read(k))return back();
        var name=String(v||'').replace(/[<>]/g,'').trim().slice(0,60);
        if(name){
          var id=group?group.key:'g:'+(Date.now().toString(16)+Math.random().toString(16).slice(2)+'000000').slice(0,16);
          enqueue({key:id,name:name,updated:Date.now()});
        }
        menu();
      });
    }
    function show(g){
      var prefix='u:'+g.key.slice(2)+':';
      function again(){show(g);}
      var options=[option('＋ Додати з бібліотеки',function(){
        var list=(F.full().card||[]).map(function(c){
          return option(title(c),function(){
            var r=favorite('book',c,Date.now());
            if(r){r.key=prefix+r.key.slice(7);enqueue(r);}
            again();
          });
        });
        if(list.length)choose('Виберіть картку',list,again);
        else{note('Спочатку додайте картку до закладок Lampa');again();}
      }),option('Перейменувати',function(){edit(g);}),option('Видалити категорію',function(){
        choose('Видалити «'+g.name+'»?',[option('Скасувати',again),option('Видалити',function(){
          rows(prefix).concat([g]).forEach(function(r){enqueue(Object.assign({},r,{deleted:true,updated:Date.now()}));});
          menu();
        })],again);
      })];
      rows(prefix).forEach(function(r){
        var c=r.card;
        options.push(option(title(c)+(r.added?' · '+new Date(r.added).toLocaleDateString():''),function(){
          choose(title(c),[option('Відкрити',function(){
            back();L.Activity.push({component:'full',card:c,id:c.id,source:c.source||'tmdb',method:c.method||(c.name?'tv':'movie'),url:''});
          }),option('На початок',function(){enqueue(Object.assign({},r,{updated:Date.now()}));again();}),
          option('Прибрати з категорії',function(){enqueue(Object.assign({},r,{updated:Date.now(),deleted:true}));again();})],again);
        }));
      });
      choose(g.name,options,menu);
    }
    function menu(){
      choose('Мої категорії',[option('＋ Створити',function(){edit();})].concat(rows('g:').map(function(g){
        return option(g.name,function(){show(g);});
      })),back);
    }
    if(!read(k)||!setting('bookmarks'))return note('Підключіть пристрій та увімкніть закладки');
    menu();
  }
  function publishOrder(){
    var k=profile(),d=read(k);
    if(!d||busy)return note('Підключіть пристрій і дочекайтеся завершення обміну');
    if(L.Account&&L.Account.Permit&&L.Account.Permit.sync)return note('Порядком керує CUB');
    var full=F.full(),cards=new Map(),stamp=Date.now();
    full.card.forEach(function(c){cards.set(String(c.id),c);});
    tags.forEach(function(tag){
      (full[tag]||[]).forEach(function(id,i){
        var r=favorite(tag,cards.get(String(id)),stamp);
        if(!r||!allowed(r.key))return;
        var old=d.meta[r.key];
        if(old&&old.deleted)return;
        r.added=old?old.added:0;r.rank=stamp-i;
        r.updated=Math.max(stamp,old?old.updated+1:0);
        remember(d,r);queue(d,r);
      });
    });
    save(k,d);return sync(true);
  }
  param('order','Передати порядок з цього пристрою','button',publishOrder,
    'Опублікувати поточний порядок локальних списків Lampa як нову зміну.');
  param('categories','Мої категорії','button',categories);
  param('backup','Резервні копії Telegram','button',function(){note('У Telegram надішліть /backups, виберіть дату та підтвердьте видалення');},
    'Створити — /backup · Відновити — /restore ID · Видалити одну копію — /backups у приватному чаті з ботом. Потрібен Worker 1.7.5 або новіший.');
  param('logout','Відключити пристрій','button',async function(){
    var k=profile(),d=read(k);if(!d)return note('не підключено');
    try{await api(d,'logout',{});}catch(e){note('перевірте /devices і відкличте №'+d.id+' через /revoke');}
    localStorage.removeItem(k);note('локальну прив’язку видалено');
  });
  setInterval(function(){
    var key=profile();
    if(!playing&&setting('background')&&read(profile()))sync(false);
    if(!playing&&!restoring)return saveLocalPreferences(key,'timer').catch(function(e){
      if(autoFailure!==key){autoFailure=key;note('автокопія не збережена · '+e.message);}
    });
  },300000);
  param('background','Отримувати зміни кожні 5 хвилин','trigger',null,'Поки програвач закритий');
  param('startup_series','Перевіряти нові серії при запуску','trigger',null,'Переглянуто → Дивлюся після виходу нової серії. Потрібен автостатус серіалів.');
  setTimeout(async function(){
    var owner=profile();
    try{if(setting('startup'))await sync(false);}
    finally{if(owner===profile()&&startupEnabled())news(function(){},true);}
  },4000);
})(Lampa);
