(function(L){
  'use strict';
  if(!L || window.HikkaUAMenu) return;
  window.HikkaUAMenu = true;
  function init(){
    var menu = $('.menu .menu__list').first();
    if(!menu.length || $('.hua-sidebar').length) return;
    var button = $('<li class="menu__item selector hua-sidebar" data-action="hikka_ua"><div class="menu__ico"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M3 3h5v7h8V3h5v18h-5v-7H8v7H3z"/></svg></div><div class="menu__text">Hikka UA</div></li>');
    var last = 0;
    button.on('hover:enter click', function(){
      if(Date.now()-last<400) return;
      last=Date.now();
      if(!L.Api || !L.Api.sources || !L.Api.sources.hikka_ua){
        L.Noty.show('Спочатку підключіть Hikka UA');
        return;
      }
      L.Activity.push({url:'', title:'Hikka UA', component:'category', source:'hikka_ua', page:1});
    });
    menu.append(button);
  }
  if(window.appready) init();
  else L.Listener.follow('app',function(e){if(e.type==='ready') init();});
})(window.Lampa);
