// Кінобаза Direct 2.0 • Lampa NextGen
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
  function request(path, body, token) {
    var headers = {Accept:'application/json'};
    if (token) headers.Authorization = 'Bearer ' + token;
    var controller = window.AbortController && new AbortController();
    var timer = controller && setTimeout(function(){ controller.abort(); }, 18000);
    return fetch('https://kinobaza.com.ua/api/v1' + path, {
      method:body ? 'POST':'GET', headers:headers, credentials:'omit',
      redirect:'error', cache:'no-store', signal:controller ? controller.signal : undefined,
      body:body ? new URLSearchParams(body) : undefined
    }).then(function(r){
      if (!r.ok) throw Error('HTTP ' + r.status);
      return r.text();
    }).then(function(raw){
      var data = raw ? JSON.parse(raw) : {};
      if (!data || data.error || data.success === false) throw Error('API');
      return data;
    }).finally(function(){ clearTimeout(timer); });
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
  function login() {
    var key = profile(), modal = document.createElement('dialog');
    modal.style.cssText='background:#20232b;color:white;border:0;border-radius:1em;padding:2em;font:inherit';
    modal.innerHTML='<form><strong>Вхід на kinobaza.com.ua</strong><p><input type="email" required placeholder="Email"></p><p><input type="password" required placeholder="Пароль"></p><button>Увійти</button> <button type="button">Скасувати</button></form>';
    document.body.appendChild(modal);
    var form = modal.firstChild;
    Array.from(form.elements).forEach(function(el){el.style.cssText='font:inherit;padding:.5em;color:#111;background:white;border-radius:.3em';});
    function close(){ form.reset(); modal.remove(); }
    modal.oncancel = close;
    form.elements[3].onclick = close;
    modal.onkeydown = function(e){ e.stopPropagation(); };
    form.onsubmit = function(e){
      e.preventDefault();
      var pending = request('/login',{email:form.elements[0].value.trim(),password:form.elements[1].value});
      close();
      pending.then(function(user){
        if (!user.token || !user.id || key !== profile()) throw Error('login');
        S.set(key,{id:user.id,token:user.token});
        notify('Кінобаза • Вхід виконано');
      }).catch(error);
    };
    if (modal.showModal) modal.showModal();
    else modal.style.cssText+=';display:block;position:fixed;top:20%;left:20%;z-index:2147483647';
    form.elements[0].focus();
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
