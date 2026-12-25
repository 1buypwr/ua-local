// Кінобаза Direct 2.1 • Lampa NextGen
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
            var status=Number(data && (data.status || data.code));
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
    if((token || path==='/login') && window.AndroidJS && L.Android && L.Android.httpReq){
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
  async function resolve(c, detailed) {
    if (+c.kinobaza_id > 0) {
      if (!detailed) return +c.kinobaza_id;
      if (c.slug) {
        var item = await details(c);
        if (+item.id === +c.kinobaza_id) return item;
      }
    }
    var id = c.themoviedb_id || ((!c.source || c.source === 'tmdb') && c.id);
    var q = c.original_title || c.original_name || c.title || c.name;
    if (!q || !+id) return 0;
    var rows = (await search(q)).data;
    var year = parseInt(c.release_date || c.first_air_date || c.year,10);
    var candidates = rows.filter(function(r){
      return (r.number_of_episodes > 0) === tv(c) && (!year || Math.abs(r.year-year)<=1);
    });
    for (var row of candidates.slice(0,4)) {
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
    if(action==='episodes' && /^[a-z0-9_-]+$/i.test(value) && Number.isInteger(page))
      return request('/titles/'+value+'/episodes?season='+page,null,s.token);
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
      var secret=i===1;
      L.Input.edit({title:secret?'Пароль':'Електронна пошта',value:secret?'':email,
        password:secret,keyboard:'lampa',nosave:true,nomic:true},function(value){
        if(closed) return;
        if(secret) password=value || '';
        else email=(value || '').trim();
        rows[i].find('.settings-param__value').text(secret?(password?'••••••••':'Ввести'):(email || 'Ввести'));
      });
      if(secret) $('.settings-input #orsay-keyboard').attr('type','password');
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
  async function browse(q,page) {
    try {
      var result = await search(q,page);
      var items = result.data.map(function(r){
        return {title:String(r.name_uk || r.name_en || r.slug).replace(/[<>]/g,'')+' ('+r.year+')',row:r};
      });
      if (!items.length) return notify('Нічого не знайдено');
      if (result.next_page_url || page * items.length < result.total && items.length === (result.per_page || 30))
        items.push({title:'Далі →'});
      var prev = L.Controller.enabled().name;
      L.Select.show({title:'Кінобаза • '+page,items:items,onBack:function(){L.Controller.toggle(prev);},
        onSelect:async function(i){
          L.Controller.toggle(prev);
          if (!i.row) return browse(q,page+1);
          try {
            var d = await details(i.row);
            if (!+d.themoviedb_id) return notify('Немає відповідника TMDB');
            L.Activity.push({component:'full',source:'tmdb',id:+d.themoviedb_id,
              method:i.row.number_of_episodes>0?'tv':'movie',url:'',card:{id:+d.themoviedb_id,kinobaza_id:d.id,source:'tmdb'}});
          } catch(e){error(e);}
        }});
    } catch(e){error(e);}
  }
  A.addComponent({component:'kb_direct',name:'Кінобаза Direct',before:'interface',
    icon:'<svg viewBox="0 0 32 32"><path fill="currentColor" d="M3 4h26v24H3zM12 9v14l11-7z" fill-rule="evenodd"/></svg>'});
  button('top','Каталог','Відкрити картку через TMDB',function(){browse('',1);});
  A.addParam({component:'kb_direct',param:{name:'kbd_query',type:'input',values:'',placeholder:'Введіть назву',default:''},
    field:{name:'Пошук за назвою'},onChange:function(v){if(v) browse(v,1);}});
  button('login','Увійти','Прямий вхід до Кінобази. Токен зберігається на пристрої.',login);
  button('logout','Вийти','Видалити локальний токен профілю',function(){S.set(profile(),{});notify('Вихід виконано');});
  window.KBDirect = {library:library,details:details,button:button,resolve:resolve,mark:mark,tv:tv,notify:notify,
    owner:function(){var s=session();return s.token ? profile()+'_'+s.id : ''; }};
  window.dispatchEvent(new Event('kbd-ready'));
})(Lampa);
