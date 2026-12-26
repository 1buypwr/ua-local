// Кінобаза Direct 3.1 • Lampa NextGen
(function (L) {
  'use strict';
  if (window.KBDirect) return;
  var S = L.Storage, A = L.SettingsApi;
  function profile() {
    var a = L.Account && L.Account.Permit && L.Account.Permit.account;
    return 'kb_direct_' + (a && a.profile && a.profile.id || 0);
  }
  function session() { return S.get(profile(), {}) || {}; }
  function notify(msg) { L.Noty.show(String(msg)); }
  function decode(value) {
    if(typeof value==='string') value=value ? JSON.parse(value) : {};
    if(value && value.error==='invalid_credentials') throw Error('credentials');
    if(!value || value.error || value.success===false) throw Error('API');
    return value;
  }
  function androidRequest(path,body,headers){
    return new Promise(function(resolve,reject){
      var timer=setTimeout(function(){reject(Error('timeout'));},20000);
      function finish(data,failed){
        clearTimeout(timer);
        try {
          if(failed){
            if(data && data.responseText){
              try{if(JSON.parse(data.responseText).error==='invalid_credentials') data.error='invalid_credentials';}catch(ignore){}
            }
            var status=Number(data && (data.status || data.statusCode || data.code));
            if(data && data.error==='invalid_credentials') throw Error('credentials');
            throw Error(status ? 'HTTP '+status : 'android');
          }
          resolve(decode(data));
        } catch(e){reject(e);}
      }
      try {
        L.Android.httpReq({url:'https://kinobaza.com.ua/api/v1'+path,
          post_data:body || false,type:body?'POST':'GET',headers:headers,dataType:'json',timeout:18000},
          {complite:function(data){finish(data,false);},error:function(data){finish(data,true);}});
      }catch(e){clearTimeout(timer);reject(Error('android'));}
    });
  }
  function request(path, body, token) {
    var headers = {Accept:'application/json'};
    if (token) headers.Authorization = 'Bearer ' + token;
    if(window.AndroidJS && L.Android && L.Android.httpReq && (window.AndroidJS.httpReq || token || path==='/login')){
      if(!window.AndroidJS.httpReq) return Promise.reject(Error('android'));
      return androidRequest(path,body,headers);
    }
    var controller = window.AbortController && new AbortController();
    var timer = controller && setTimeout(function(){ controller.abort(); }, 18000);
    return fetch('https://kinobaza.com.ua/api/v1' + path, {
      method:body ? 'POST':'GET', headers:headers, credentials:'omit',
      redirect:'error', cache:'no-store', signal:controller ? controller.signal : undefined,
      body:body ? new URLSearchParams(body) : undefined
    }).then(function(r){
      if (!r.ok) throw Error('HTTP ' + r.status);
      return r.text();
    }).then(decode).finally(function(){ clearTimeout(timer); });
  }
  function search(q,page) {
    return request('/titles?page=' + (page || 1) + (q ? '&q=' + encodeURIComponent(q) : ''));
  }
  function details(row) { return request('/titles/' + encodeURIComponent(row.slug)); }
  function tv(c) { return !!(c.first_air_date || c.name || c.original_name || c.media_type === 'tv' || c.number_of_seasons); }
  async function resolve(c, detailed, before) {
    if (+c.kinobaza_id > 0) {
      if (!detailed) return +c.kinobaza_id;
      if (c.slug) {
        if(before) await before();
        var item = await details(c);
        if (+item.id === +c.kinobaza_id) return item;
      }
    }
    var id = c.themoviedb_id || ((!c.source || c.source === 'tmdb') && c.id);
    var q = c.original_title || c.original_name || c.title || c.name;
    if (!q || !+id) return 0;
    if(before) await before();
    var result = await search(q);
    var rows = Array.isArray(result) ? result : result.data;
    if(!Array.isArray(rows)) throw Error('API');
    var year = parseInt(c.release_date || c.first_air_date || c.year,10);
    var candidates = rows.filter(function(r){
      return (r.number_of_episodes > 0) === tv(c) && (!year || Math.abs(r.year-year)<=1);
    });
    for (var row of candidates.slice(0,4)) {
      if(before) await before();
      var d = await details(row);
      if (+d.themoviedb_id === +id && +d.id === +row.id) return detailed ? d : +d.id;
    }
    return 0;
  }
  function library(owner,action,value,page) {
    var s=session();
    if (!s.token || owner!==profile()+'_'+s.id) throw Error('session');
    if(action==='list' && [10,11,27,51].includes(value) && Number.isInteger(page))
      return request('/titles?list_type='+value+'&user_id='+encodeURIComponent(s.id)+'&page='+page,null,s.token);
    if(action==='episodes' && typeof value==='string' && value && !/[/?#]/.test(value) && !/^\.+$/.test(value) && Number.isInteger(page))
      return request('/titles/'+encodeURIComponent(value)+'/episodes?season='+page,null,s.token);
    if(action==='watch' && /^[1-9][0-9]*$/.test(value))
      return request('/episodes/'+value+'/watch',{},s.token);
    throw Error('invalid');
  }
  function mark(id,list,owner) {
    var s = session();
    if (!s.token || owner !== profile()+'_'+s.id || !/^[1-9][0-9]*$/.test(id) ||
        !/^(watchlist|seenlist|favorite|follow)$/.test(list)) return Promise.reject(Error('session'));
    return request('/titles/'+id+'/'+list,{},s.token);
  }
  function button(key,title,description,run) {
    A.addParam({component:'kb_direct',param:{name:'kbd_'+key,type:'button'},
      field:{name:title,description:description},onChange:run});
  }
  function error(e) { notify('Кінобаза • '+(/^HTTP \d+$/.test(e.message) ? e.message : 'Перевірте мережу та доступ до API')); }
  // Keep the modal mounted for remote focus while Siaivo owns the keyboard.
  if(typeof document!=='undefined'){
    var loginStyle=document.createElement('style');
    loginStyle.textContent='body.keyboard-input--visible .modal.kbd-login{opacity:0!important;pointer-events:none!important;transition:none!important;animation:none!important}';
    document.head.appendChild(loginStyle);
  }
  var loginOpen=false;
  function login() {
    if(loginOpen) return;
    var key=profile(), prev=L.Controller.enabled().name, closed=false, busy=false;
    var email='', password='', box=$('<div></div>');
    var rows=['Електронна пошта','Пароль','Увійти','Скасувати'].map(function(label,i){
      var row=$('<div class="settings-param selector"></div>').attr('data-kbd',i);
      $('<div class="settings-param__name"></div>').text(label).appendTo(row);
      if(i<2) $('<div class="settings-param__value"></div>').text('Ввести').appendTo(row);
      box.append(row);
      return row;
    });
    function close(){
      if(closed) return;
      closed=true;
      loginOpen=false;
      email=password='';
      L.Modal.close();
      if(L.Controller.enabled().name!==prev) L.Controller.toggle(prev);
    }
    function edit(i){
      box.closest('.modal').addClass('kbd-login');
      var secret=i===1;
      L.Input.edit({title:secret?'Пароль':'Електронна пошта',value:secret?'':email,
        password:secret,keyboard:'integrate',nosave:true,nomic:true},function(value){
        if(closed) return;
        if(secret) password=value || '';
        else email=(value || '').trim();
        rows[i].find('.settings-param__value').text(secret?(password?'••••••••':'Ввести'):(email || 'Ввести'));
      });
      $('.settings-input #orsay-keyboard').attr({
        type:secret?'password':'email',autocapitalize:'none',autocorrect:'off',
        spellcheck:'false',enterkeyhint:'done'
      });
    }
    async function submit(){
      if(!email || !password) return notify('Введіть електронну пошту та пароль');
      if(key!==profile()) return close();
      busy=true;
      var label=rows[2].find('.settings-param__name');
      label.text('Вхід…');
      try {
        var user=await request('/login',{email:email,password:password});
        if(closed) return;
        if(key!==profile()) return close();
        if(user.data && user.data.token) user=user.data;
        if(user.token && !user.id){
          var info=await request('/me',null,user.token);
          if(closed || key!==profile()) return close();
          user.id=(info.data || info).id;
        }
        if(!user.token || !user.id) return notify('Кінобаза • Вхід не підтверджено');
        S.set(key,{id:user.id,token:user.token});
        close();
        notify('Кінобаза • Вхід виконано');
      } catch(e){
        if(closed) return;
        var messages={credentials:'Перевірте пошту й пароль', 'HTTP 401':'Вхід відхилено. Перевірте пошту й пароль',
          'HTTP 429':'Забагато спроб. Спробуйте пізніше',android:'Помилка запиту Android. Перевірте версію Lampa',
          timeout:'Кінобаза не відповіла за 20 секунд',API:'Кінобаза відхилила запит'};
        if(messages[e.message]) notify(messages[e.message]);
        else error(e);
      } finally {
        busy=false;
        if(!closed) label.text('Увійти');
      }
    }
    loginOpen=true;
    L.Modal.open({title:'Вхід на kinobaza.com.ua',size:'medium',html:box,onBack:close,
      onSelect:function(item){
        var i=Number(item.closest('[data-kbd]').attr('data-kbd'));
        if(i===3) return close();
        if(closed || busy) return;
        if(i===0 || i===1) edit(i);
        if(i===2) return submit();
      }});
  }
  function installSource(){
    if(!L.Api || !L.Api.sources || !L.Params) return;
    var source='kinobaza', tmdb=L.Api.sources.tmdb;
    var genres=['Бойовик','Пригоди','Фентезі','Жахи','Трилер','Комедія','Драма','Біографія','Історичний','Кримінальний','Мелодрама','Мультфільм'];
    function titleCard(d){
      var series=+d.number_of_episodes>0 || +d.type_tmdb===2;
      var title=d.name_uk || d.name_en || d.name_original || d.slug;
      var original=d.name_original || d.name_en || title;
      var date=d.released_en || d.released_ua || String(d.year || '');
      var c={id:'kb_'+d.id,kinobaza_id:+d.id,slug:d.slug,source:source,method:series?'tv':'movie',
        title:title,original_title:original,year:d.year,release_year:String(d.year || ''),
        poster_path:d.poster_tmdb || '',backdrop_path:d.backdrop_tmdb || '',
        vote_average:(d.rating || d.imdb_rating || 0)/10,overview:d.plot_uk || d.plot_en || '',
        genres:(d.genres || []).map(function(g){return {id:g.id,name:g.title};})};
      if(!c.poster_path && d.poster_kinobaza) c.poster=c.img='https://i.kinobaza.com.ua/w300/'+d.poster_kinobaza;
      if(series) Object.assign(c,{name:title,original_name:original,first_air_date:date,
        number_of_seasons:d.number_of_seasons,number_of_episodes:d.number_of_episodes});
      else c.release_date=date;
      return c;
    }
    function rows(type,genre){
      var suffix=(type?'&type='+type:'')+(genre?'&genres[]='+genre:'');
      var items=[[31,'Популярне за тиждень'],[5,'Новинки'],[1,'Зараз дивляться'],[2,'Незабаром']];
      if(type!==2) items.push([20,'Найкращі фільми']);
      if(type!==1) items.push([4,'Найкращі серіали']);
      return items.map(function(pair){
        return {title:pair[1],source:source,url:'titles?list_type='+pair[0]+suffix,type:'kb_'+pair[0]};
      });
    }
    function list(p,done,fail){
      var page=Math.max(1,parseInt(p.page,10)||1);
      var url=String(p.url || '');
      if(!/^titles\?/.test(url)){
        var genre=parseInt(p.genres,10);
        url='titles?list_type=31'+(genre?'&genres[]='+genre:'');
      }
      var query=url.slice(7).split('&').filter(function(x){return /^(list_type|type|genres\[\])=\d+$/.test(x);});
      var task=p.query ? search(decode(p.query),page) : request('/titles?'+query.join('&')+'&page='+page);
      task.then(function(json){
        if(!Array.isArray(json.data)) return fail ? fail({empty:true}) : done({results:[]});
        done({results:json.data.map(titleCard),source:source,url:url,page:page,total_results:json.total,
          total_pages:Math.ceil((json.total || json.data.length)/(json.per_page || 30)) || 1});
      },fail || function(){done({results:[]});});
    }
    function addRows(screen,p,parts){
      if(!L.ContentRows || typeof L.ContentRows.call!=='function') return parts;
      var params=Object.assign({},p), mixed=parts.slice(), seen=Object.create(null);
      // Siaivo skips genre filters. Watches also understands dedicated animation screens.
      if(screen==='category' && String(p.genres)==='16' && /^(movie|tv)$/.test(p.url)){
        params.url='mult'+p.url;
        delete params.genres;
      }
      try { L.ContentRows.call(screen,params,mixed); }
      catch(e){console.warn('Кінобаза Direct · ContentRows',e);return parts;}
      return mixed.map(function(task){
        if(parts.indexOf(task)>=0) return task;
        return function(next){
          var finished=false;
          function deliver(row){
            if(finished) return;
            finished=true;
            if(row && row.watches && Array.isArray(row.results)){
              var key=row.url || row.watches_title || row.title;
              if(key && seen[key]) return next(null);
              if(key && row.results.length) seen[key]=true;
              // Keep the line provider for pagination, but open its cards through TMDB.
              row=Object.assign({},row,{results:row.results.map(function(card){
                return Object.assign({},card,{source:'tmdb'});
              })});
            }
            next(row);
          }
          try { if(typeof task==='function') task(deliver); else deliver(task); }
          catch(e){if(finished) throw e;deliver(null);}
        };
      });
    }
    function feed(screen,p,done,fail){
      var genre=parseInt(p.genres,10);
      var parts=rows(/^(mult)?tv$/.test(p.url)?2:/^(mult)?movie$/.test(p.url)?1:0,genre===16 || /^mult(movie|tv)$/.test(p.url)?12:genre).map(function(row){
        return function(next){list(row,function(data){next(Object.assign(data,row));},function(){next(null);});};
      });
      parts=addRows(screen,p,parts);
      function next(ok,empty){L.Api.partNext(parts,3,ok,empty || function(){ok([]);});}
      next(done,fail);
      return next;
    }
    function full(p,done,fail){
      var slug=p.slug || (p.card || {}).slug;
      if(!slug) return tmdb.full(Object.assign({},p,{source:'tmdb'}),done,fail);
      details({slug:slug}).then(function(d){
        var c=titleCard(d);
        c.runtime=d.runtime;
        if(d.imdb_id) c.imdb_id='tt'+String(d.imdb_id).replace(/^tt/,'').padStart(7,'0');
        if(+d.themoviedb_id){
          c.id=c.themoviedb_id=+d.themoviedb_id;
          c.source='tmdb';
        }
        p.id=c.id;
        p.card=c;
        function fallback(){
          done({movie:c,persons:{cast:[],crew:[]},videos:{results:[]},simular:{results:[]},
            recomend:{results:(d.recommendations || []).filter(function(x){return x.slug;}).map(titleCard)},
            collection:{results:[]},reactions:{result:[]},episodes:null,discuss:null});
        }
        if(!c.themoviedb_id || !tmdb.full) return fallback();
        tmdb.full(Object.assign({},p,{method:c.method,source:'tmdb'}),function(data){
          if(!data || !data.movie) return fallback();
          var m=data.movie;
          m.kinobaza_id=c.kinobaza_id;
          m.slug=c.slug;
          m.themoviedb_id=c.id;
          if(d.name_uk){m.title=d.name_uk;if(c.method==='tv') m.name=d.name_uk;}
          if(d.plot_uk) m.overview=d.plot_uk;
          done(data);
        },fallback);
      },fail);
    }
    function seasons(c,from,done){
      if(!c.slug) return tmdb.seasons(c,from,done);
      var out={};
      Promise.all(from.map(function(n){
        return request('/titles/'+encodeURIComponent(c.slug)+'/episodes?season='+Number(n)).then(function(json){
          out[n]={season_number:+n,name:'Сезон '+n,episodes:json.data.map(function(e){
            return {id:e.id,season_number:e.season,episode_number:e.episode,name:e.title,overview:e.body,
              still_path:e.poster_tmdb,air_date:e.release_date?new Date(e.release_date*1000).toISOString().slice(0,10):''};
          })};
        });
      })).then(function(){done(out);},function(){done(null);});
    }
    function decode(q){try{return decodeURIComponent(q || '');}catch(e){return q;}}
    function find(p,done){
      search(decode(p.query),1).then(function(data){
        var cards=(data.data || []).map(titleCard);
        done(['movie','tv'].map(function(type){
          return {title:type==='movie'?'Фільми':'Серіали',type:type,source:source,
            results:cards.filter(function(c){return c.method===type;})};
        }).filter(function(section){return section.results.length;}));
      },function(){done([]);});
    }
    L.Api.sources[source]={titleCard:titleCard,main:feed.bind(null,'main'),category:feed.bind(null,'category'),list:list,full:full,seasons:seasons,person:tmdb.person,
      clear:function(){},search:find,menu:function(p,done){done(genres.map(function(title,i){return {title:title,id:i+1};}));},
      menuCategory:function(p,done){done(rows(p.action==='tv'?2:1));},
      discovery:function(){return {title:'Кінобаза',params:{save:true},search:find,onCancel:function(){},
        onSelect:function(p,close){var c=p.element;if(close) close();L.Activity.push({component:'full',url:'',source:source,id:c.id,method:c.method,card:c});},
        onMore:function(p,close){if(close) close();L.Activity.push({component:'category_full',source:source,url:'',page:1,query:encodeURIComponent(p.query || '')});}};}};
    var choices=L.Params.values.source || {tmdb:'TMDB'};
    choices.kinobaza='Кінобаза';
    L.Params.select('source',choices,(L.Params.defaults || {}).source || 'tmdb');
    button('source','Основне джерело','Виберіть джерело для головної сторінки, фільмів і серіалів',function(){
      var prev=L.Controller.enabled().name;
      function back(){L.Controller.toggle(prev);}
      L.Select.show({title:'Основне джерело',items:Object.keys(choices).map(function(k){
        return {title:choices[k],value:k,selected:S.field('source')===k};
      }),onBack:back,onSelect:function(item){
        S.set('source',item.value);
        back();
        notify('Джерело — '+item.title+'. Відкрийте головну сторінку заново.');
      }});
    });
  }
  A.addComponent({component:'kb_direct',name:'Кінобаза Direct 3.1',before:'interface',
    icon:'<svg viewBox="0 0 32 32"><path fill="currentColor" d="M3 4h26v24H3zM12 9v14l11-7z" fill-rule="evenodd"/></svg>'});
  installSource();
  button('login','Увійти','Прямий вхід до Кінобази. Токен зберігається на пристрої.',login);
  button('logout','Вийти','Видалити локальний токен профілю',function(){S.set(profile(),{});notify('Вихід виконано');});
  window.KBDirect = {version:'3.1',library:library,details:details,button:button,resolve:resolve,mark:mark,tv:tv,notify:notify,
    owner:function(){var s=session();return s.token ? profile()+'_'+s.id : ''; }};
  window.dispatchEvent(new Event('kbd-ready'));
})(Lampa);
