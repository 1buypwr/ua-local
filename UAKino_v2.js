/* UAKino v2.0.0 · Lampa / Siaivo · UA Local optional */
(function (w, $) {
    'use strict';
    var L=w.Lampa, KEY='ukv2_site', active=null;
    if(!L||!L.Listener||!$||w.UAKinoV2)return;
    w.UAKinoV2={version:'2.0.0'};
    var cards=new WeakMap();
    var BEST = 'uakino.best', TOP = 'uakino.top';
    function site() {
        try { return L.Storage.get(KEY, BEST) === TOP ? TOP : BEST; } catch (_) { return BEST; }
    }
    function clean(v) { return String(v || '').replace(/\s+/g,' ').trim().slice(0,190); }
    function norm(v) { return clean(v).toLowerCase().replace(/[’ʼ']/g,'').replace(/[\s._–—-]+/g,' '); }
    function safe(s) {
        return clean(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
            .replace(/\{/g,'&#123;').replace(/\}/g,'&#125;').replace(/"/g,'&quot;');
    }
    function note(t) { L.Noty.show(t,{time:6500}); }
    function row(title,subtitle,run,selected) {
        return {title:safe(title),subtitle:safe(subtitle),run:run,selected:!!selected};
    }
    function season(s) {return s==='0'?'Спецвипуски':s?'Сезон '+s:'Фільм';}
    function pageURL(raw,origin) {
        var href=String(raw||'').trim().split(/[?#]/)[0];
        if (origin && /^\/[^/]/.test(href)) href='https://'+origin+href;
        if (!/^https:\/\/uakino\.(best|top)\/(?:filmy|seriesss|serialy|series|animeukr|cartoon)\/(?:[\w-]+\/)*\d+-[\w%.-]+\.html$/i.test(href) ||
            href.length>600 || /%(?![a-f\d]{2})|%(?:2f|5c|0.|1.|25|23|3b|3f)/i.test(href)) return '';
        try {
            var u=new URL(href);
            if (origin && u.hostname!==origin) return '';
            if (u.hostname!==BEST && u.hostname!==TOP) return '';
            return u.href;
        } catch(_){return '';}
    }
    function searchURL(domain,q) {
        var term=clean(q);
        if ((domain!==BEST&&domain!==TOP) || !term || /^\.+$/.test(term) || /[\/\\]/.test(term)) return '';
        try {return 'https://'+domain+'/search/'+encodeURIComponent(term)+'/';} catch(_){return '';}
    }
    // Both domains publish Android App Links for ua.kino. Lampa's openBrowser
    // calls ACTION_VIEW with the URL verbatim; it does not parse intent: URLs.
    function launch(url) {
        var page=pageURL(url);
        if(!page&&!/^https:\/\/uakino\.(best|top)\/(?:search\/[\w.!'()*~%-]+\/)?$/.test(url))return;
        url=page||url;
        try {
            if(w.AndroidJS && typeof w.AndroidJS.openBrowser==='function'){
                w.AndroidJS.openBrowser(url);
                return;
            }
            var a=document.createElement('a');
            a.rel='noopener noreferrer';
            if(/Android/i.test(w.navigator.userAgent)&&/Chrome\//.test(w.navigator.userAgent)){
                a.href='intent://'+url.slice(8)+'#Intent;scheme=https;package=ua.kino;action=android.intent.action.VIEW;S.browser_fallback_url='+encodeURIComponent(url)+';end';
            }else{
                a.href=url;
                a.target='_blank';
            }
            document.body.appendChild(a);
            try{a.click();}finally{a.remove();}
        }catch(_){note('Не вдалося відкрити UAKino. Перевірте підтримувані посилання в Android.');}
    }
    function seasonHint(s){
        var value=clean(s).replace(/[-_]/g,' ');
        var m=value.match(/(?:^|\s)(?:сезон|season|sezon|s)\s*0*([1-9]\d{0,2})(?!\d)/i)||
            value.match(/(?:^|\s)([1-9]\d{0,2})(?:st|nd|rd|th)?\s*(?:сезон|season|sezon)/i);
        return m?+m[1]:null;
    }
    function baseName(v){
        return clean(v).replace(/\s*[-–—:,(]*\s*(?:\d+(?:st|nd|rd|th)?\s*(?:сезон|season|sezon)|(?:сезон|season|sezon)\s*\d+)\s*\)?$/i,'').trim()||v;
    }
    function titleKey(s){return norm(s).replace(/[^a-zа-яіїєґ0-9]+/gi,' ').trim();}
    function identity(c,selected){
        var method=c.method||c.media_type;
        var tv=method==='tv'||(method!=='movie'&&!!(c.first_air_date||c.number_of_seasons||c.name&&!c.release_date));
        var name=clean(c.title||c.name),orig=clean(c.original_title||c.original_name);
        var release=c.source==='hikka_ua'&&c.seasons&&c.seasons.length===1&&c.seasons[0];
        var hint=seasonHint(name)||seasonHint(orig)||seasonHint(c.slug)||seasonHint(release&&release.name);
        var n=tv?(selected!==''&&/^\d{1,3}$/.test(selected)?+selected:hint||1):null;
        if(tv&&c.source==='hikka_ua'&&hint&&n===1)n=hint;
        var seasonInfo=tv&&Array.isArray(c.seasons)&&c.seasons.find(function(s){return s&&+s.season_number===n;});
        var date=seasonInfo&&seasonInfo.air_date||(!tv||n===1||c.source==='hikka_ua'?c.first_air_date||c.release_date||c.year:'');
        var year=Number(String(date||'').slice(0,4))||null;
        var titles=[name,orig].filter(Boolean).map(function(v){return tv?baseName(v):v;});
        var source=c.source||'lampa',id=c.id||c.slug||c.imdb_id;
        var key=id?JSON.stringify([source,tv?'tv':'movie',String(id),n]):'';
        return {tv:tv,season:n,year:year,titles:titles,key:key};
    }
    function exact(items,card){
        if(!card.year||card.season===0)return null;
        var names=card.titles.map(titleKey).filter(Boolean);
        var matches=items.filter(function(it){
            if(it.series!==card.tv||it.year!==card.year||card.tv&&it.season!==card.season)return false;
            return it.title.split(/\s+\/\s+/).some(function(title){
                return names.indexOf(titleKey(card.tv?baseName(title):title))>=0;
            });
        });
        return matches.length===1?matches[0]:null;
    }
    // Store only links explicitly pinned by the viewer, separated by profile,
    // catalogue, media type, ID and season. No search history or player URLs.
    function bindings(key,change){
        if(!key)return '';
        try{
            var a=L.Account&&L.Account.Permit;
            var store='ukv2_pages_'+(a&&a.profile&&a.profile.id||0);
            var all=L.Storage.get(store,[]);
            if(!Array.isArray(all))all=[];
            var old=all.find(function(r){return r&&r.key===key;});
            if(change===undefined)return pageURL(old&&old.url);
            var next=all.filter(function(r){return r&&r.key!==key;});
            if(change)next.unshift({key:key,url:pageURL(change)});
            L.Storage.set(store,next.slice(0,150));
            return true;
        }catch(_){return '';}
    }
    function issue(code,body,header) {
        var h=String(body||'').slice(0,200000);
        if (header==='challenge'||/cf-chl-|challenges\.cloudflare\.com\/.*challenge-platform|\/cdn-cgi\/challenge-platform\/.*orchestrate|<title[^>]*>\s*(?:Just a moment|Attention Required!.*Cloudflare)/i.test(h))
            return {hold:true,title:'Cloudflare просить перевірку',text:'Пройдіть її вручну в браузері. Сеанс Lampa може бути окремим.'};
        if (code===401||code===403) return {hold:true,title:'Доступ обмежено · HTTP '+code,text:'Сайт відхилив запит. Перегляд можливий у браузері, якщо сайт його дозволяє.'};
        if (code===429) return {hold:true,title:'Забагато запитів · HTTP 429',text:'Повторні запити з цієї картки зупинено. Спробуйте пізніше.'};
        if (code===404) return {title:'Сторінку не знайдено · HTTP 404',text:'Перевірте адресу сторінки або назву.'};
        if (code===408) return {title:'Час очікування минув',text:'Перевірте з’єднання з інтернетом.'};
        if (code===0) return {title:'Не отримано відповіді',text:'Можлива помилка мережі або обмеження браузера (CORS).'};
        if (code<200||code>=300) return {title:'Сайт недоступний · HTTP '+code,text:'Спробуйте пізніше.'};
        return null;
    }
    function doc(s) {
        var template=document.createElement('template');
        template.innerHTML=String(s||'');
        return template.content;
    }
    function field(root,selector) {
        var el=root.querySelector(selector);
        return el ? clean(el.textContent) : '';
    }
    function each(nodes,fn) {Array.prototype.forEach.call(nodes,fn);}
    function catalogue(fragment,domain) {
        var root=fragment.querySelector('#dle-content,[data-search-results],.search-results'), items=[], seen=Object.create(null);
        if (!root) return null;
        each(root.querySelectorAll('.short-item a.movie-title[href],.movie-item a.movie-title[href],a.movie-title[href],.short-item h2 a[href],article h2 a[href]'),function(a){
            var url=pageURL(a.getAttribute('href'),domain), name=clean(a.textContent);
            if (!url || !name || seen[url] || items.length>=40) return;
            var card=a.closest('.short-item,.movie-item,article')||a.parentNode;
            var year=field(card,'a[href*="/find/year/"],a[href*="/xfsearch/year/"],.full-year,.release-year').match(/\b(?:19|20)\d{2}\b/);
            var label=field(card,'.full-season');
            var num=seasonHint(label)||seasonHint(url.split('/').pop().replace(/\.html$/,''));
            var series=!!label||!!num||/\/(?:seriesss|serialy|series|anime-series|cartoonseries)\//i.test(url);
            seen[url]=1;
            items.push({url:url,title:name,series:series,season:num,year:year?+year[0]:null,
                description:[year&&year[0],label,field(card,'.full-quality')].filter(Boolean).join(' · ')});
        });
        if (!items.length && root.querySelector('article,.movie-item,.short-item')) return null;
        return items;
    }
    function stop(){
        var job=active;
        active=null;
        if (job) {
            clearTimeout(job.timer);
            job.reset();
            if(job.req&&job.req.clear)try{job.req.clear();}catch(_){}
        }
    }
    // Keep the action in the same order on screen and in Lampa's D-pad collection.
    function second(bar,button) {
        function place() {
            if(button.parentNode!==bar)return;
            var before=null;
            for(var i=0;i<bar.children.length;i++){
                var b=bar.children[i];
                if(b===button||!b.classList.contains('full-start__button')||b.hidden||
                    b.classList.contains('hide')||b.getAttribute('aria-hidden')==='true')continue;
                var style=w.getComputedStyle(b);
                if(style.display==='none'||style.visibility==='hidden')continue;
                before=b;break;
            }
            if(before&&before.nextElementSibling!==button)bar.insertBefore(button,before.nextSibling);
        }
        place();
        if(!w.MutationObserver)return function(){};
        var observer=new w.MutationObserver(function(changes){
            for(var i=0;i<changes.length;i++){
                var change=changes[i],el=change.target;
                if(el===bar||el.parentNode===bar&&el!==button&&change.type==='attributes'){
                    if(change.attributeName==='class'&&el.classList.contains('hide')===/(?:^|\s)hide(?:\s|$)/.test(change.oldValue||''))continue;
                    place();break;
                }
            }
        });
        observer.observe(bar,{childList:true,subtree:true,attributes:true,attributeOldValue:true,
            attributeFilter:['class','hidden','style','aria-hidden']});
        return function(){observer.disconnect();};
    }
    function mount(e,state) {
        var owner=e.object.activity, movie=e.data.movie, root=$(owner.render());
        var actions=root.find('.full-start-new__buttons,.full-start__buttons').first();
        if(!actions.length){
            if(++state.attempt<=3)state.timer=setTimeout(function(){mount(e,state);},120*state.attempt);
            return;
        }
        var title=clean(movie.title||movie.name), original=clean(movie.original_title||movie.original_name);
        var caption='UAKino';
        var button=$('<div role="button" aria-label="UAKino" class="full-start__button selector ukv2-button" title="UAKino"><svg viewBox="0 0 24 24" fill="none" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2" y="4.5" width="20" height="15" rx="4"/><path d="M10 8.5v7l6-3.5z" fill="currentColor" stroke="none"/></svg><span style="display:inline!important">UAKino</span></div>');
        state.button=button[0];state.bar=actions[0];
        actions.append(button);
        var unwatch=second(actions[0],button[0]);
        var ctl=L.Controller,host=site(),held=Object.create(null),cache=Object.create(null);
        function live(){
            var page=L.Activity&&L.Activity.active&&L.Activity.active();
            return cards.get(owner)===state&&document.body.contains(button[0])&&(!page||!page.activity||page.activity===owner);
        }
        function foreground(){
            var mode=(ctl.enabled()||{}).name;
            return live() && !!button[0].getClientRects().length && (mode==='full_start'||mode==='content');
        }
        function back(){
            if(!live())return;
            ctl.toggle('full_start');
            if(ctl.collectionFocus)ctl.collectionFocus(button[0],button.closest('.full-start-new,.full-start'));
        }
        function menu(name,items,exit){
            if(!live())return;
            L.Select.show({title:name,items:items,onBack:exit||back,onSelect:function(item){
                if(!live())return;
                back(); item.run();
            }});
        }
        function edit(prompt,initial,done,escape){
            if(!L.Input||!L.Input.edit)return note('Клавіатура Lampa недоступна.');
            L.Input.edit({title:prompt,value:initial,free:true,nosave:true,nomic:true,confirmOnly:true,
                onCancel:function(){if(live()){back();escape();}}},function(v){
                    if(live()){back();done(String(v||'').trim());}
                });
        }
        function getCard(){
            // Read the current UA Local season at press time, including late results.
            var selected=root.find('.ual-seasons [aria-pressed=true]').attr('data-season');
            return identity(movie,selected==null?'':selected);
        }
        function currentLink(c){
            var pinned=bindings(c.key);
            if(pinned)return pinned;
            var direct=pageURL(movie.uakino_url)||pageURL(movie.uakinoUrl)||pageURL(movie.url);
            var n=seasonHint(direct.split('/').pop().replace(/\.html$/,''));
            if(c.tv&&(c.season===0||n&&c.season!==n||c.season>1&&!n))return '';
            return direct;
        }
        function appRow(url,caption){
            return row(caption||'Відкрити в UAKino',url.split('/')[2],function(){launch(url);});
        }
        function failure(err,url){
            var domain=url.split('/')[2];
            if(err.hold)held[domain]=err;
            menu('UAKino · '+err.title,[
                appRow(url,'Відкрити пошук у UAKino'),
                row('Вставити посилання','На фільм або сезон',paste),
                row('Параметри UAKino',host,main),
                row('Назад',err.text,back)
            ],back);
        }
        function start(){
            stop();
            button.addClass('loading').attr({'aria-busy':'true',title:'UAKino · Пошук…'});
            active={owner:owner,reset:function(){button.removeClass('loading').attr({'aria-busy':'false',title:caption});}};
            return active;
        }
        function request(url,success){
            if(!url)return note('Перевірте назву або адресу.');
            var domain=url.split('/')[2],hit=cache[url];
            if(hit&&Date.now()-hit.at<180000)return success(hit.data);
            if(held[domain])return failure(held[domain],url);
            if(!L.Reguest)return failure(issue(0),url);
            var job=start(),net;
            function finish(status,body,marker){
                if(active!==job)return;
                job.req=null;stop();
                if(!foreground())return;
                var err=issue(status,body,marker);
                if(err)return failure(err,url);
                if(typeof body!=='string'||!body.trim()||body.length>3500000)
                    return failure({title:'Не вдалося прочитати сторінку',text:domain},url);
                var data;
                try{data=catalogue(doc(body),domain);}
                catch(_){return failure({title:'Невідомий формат сторінки',text:domain},url);}
                if(Object.keys(cache).length>=5)cache=Object.create(null);
                cache[url]={data:data,at:Date.now()};
                success(data);
            }
            job.timer=setTimeout(function(){
                if(active!==job)return;
                stop();if(foreground())failure(issue(408),url);
            },12000);
            try{
                net=job.req=new L.Reguest();
                net.timeout(10000);
                var method=w.AndroidJS&&net.native?'native':'silent';
                var options={dataType:'text'};
                if(method==='native')options.headers={'Accept':'text/html,application/xhtml+xml','Accept-Language':'uk-UA,uk;q=0.9','User-Agent':w.navigator.userAgent,'Referer':'https://'+domain+'/'};
                net[method](url,function(body){finish(200,body);},function(r){
                    var marker='';
                    try{marker=r.getResponseHeader('cf-mitigated');}catch(_){}
                    finish(Number(r&&r.status)||0,r&&r.responseText,marker);
                },false,options);
            }catch(_){if(active===job)finish(0);}
        }
        function confirmPage(url,caption,exit){
            var c=getCard(),items=[appRow(url)];
            if(c.key&&bindings(c.key)!==url)items.push(row('Зберегти й відкрити',
                (title||original)+' · '+season(c.tv?String(c.season):''),function(){
                    if(!bindings(c.key,url))note('Не вдалося зберегти посилання.');
                    launch(url);
                }));
            menu(caption||'UAKino',items,exit||main);
        }
        function paste(){
            edit('Посилання на картку UAKino',currentLink(getCard()),function(raw){
                var url=pageURL(raw);
                if(!url){
                    note('Вставте HTTPS-посилання на фільм або сезон із uakino.best чи uakino.top.');
                    return main();
                }
                confirmPage(url,url.split('/').pop(),main);
            },main);
        }
        function byTitle(q,auto,card,prior){
            card=card||getCard();
            var url=searchURL(host,q);
            if(!url){note('Введіть назву фільму або серіалу.');return main();}
            request(url,function(items){
                if(prior){
                    var seen=Object.create(null);
                    items=prior.concat(items||[]).filter(function(it){
                        if(seen[it.url])return false;
                        seen[it.url]=true;return true;
                    });
                }
                var now=getCard();
                if(now.key!==card.key||now.season!==card.season)return;
                if(auto){
                    var found=items&&exact(items,now);
                    if(found){
                        if(w.AndroidJS&&typeof w.AndroidJS.openBrowser==='function')return launch(found.url);
                        return confirmPage(found.url,found.title,main);
                    }
                    var other=card.titles[1];
                    if(!prior&&items&&other&&norm(q)!==norm(other)&&(!items.length||card.year))
                        return byTitle(other,true,card,items);
                }
                function render(){
                    var options=[];
                    (items||[]).forEach(function(it){
                        options.push(row(it.title,it.description||host,function(){confirmPage(it.url,it.title,render);}));
                    });
                    options.push(appRow(url,'Відкрити пошук у UAKino'),row('Інша назва',q,function(){custom(q);}),
                        row('Вставити посилання','На фільм або сезон',paste));
                    menu(items&&items.length?'UAKino · '+clean(q):items?'Збігів немає':'Невідомий формат пошуку',options,main);
                }
                render();
            });
        }
        function quick(){
            var c=getCard(),url=currentLink(c);
            if(url)return launch(url);
            if(!c.titles.length)return main();
            byTitle(c.titles[0],true,c);
        }
        function custom(q) {edit('Назва фільму або серіалу',q||'',byTitle,main);}
        function changeSite(){
            menu('Сайт для пошуку', [BEST,TOP].map(function(h){
                return row(h,h===host?'Вибрано':'Зберегти для наступних карток',function(){
                    host=h;try{L.Storage.set(KEY,h);}catch(_){}
                    main();
                },h===host);
            }),main);
        }
        function main(){
            var c=getCard(),q=c.titles[0]||'',original=c.titles[1],link=currentLink(c),options=[];
            if(link)options.push(appRow(link));
            if(bindings(c.key))options.push(row('Забути посилання',season(c.tv?String(c.season):''),function(){
                if(!bindings(c.key,''))note('Не вдалося видалити посилання.');
                main();
            }));
            if(q)options.push(row('Вибрати сторінку',q,function(){byTitle(q);}));
            if(original&&norm(original)!==norm(q))
                options.push(row('За оригінальною назвою',original,function(){byTitle(original);}));
            if(L.Input&&L.Input.edit){
                options.push(row('Вставити посилання','На фільм або сезон',paste));
                options.push(row('Ввести іншу назву',host,function(){custom(q);}));
            }
            var url=searchURL(host,q);
            if(url)options.push(appRow(url,'Відкрити пошук у UAKino'));
            options.push(row('Сайт для пошуку',host,changeSite),appRow('https://'+host+'/','Відкрити головну UAKino'));
            menu('UAKino · '+host,options,back);
        }
        // Lampa may emit both a pointer event and hover:enter for one press.
        var ignoreUntil=0;
        button.on('hover:long contextmenu',function(event){
            if(event&&event.preventDefault)event.preventDefault();
            if(!live()||Date.now()<ignoreUntil)return;
            ignoreUntil=Date.now()+650;
            stop();main();
        });
        button.on('hover:enter click',function(){
            if(!live()||Date.now()<ignoreUntil)return;
            ignoreUntil=Date.now()+350;
            if(active&&active.owner===owner){stop();return note('Пошук скасовано.');}
            stop();quick();
        });
        state.dispose=unwatch;
        if(foreground()&&ctl.collectionAppend)ctl.collectionAppend(button);
    }
    function dispose(owner){
        var state=cards.get(owner);
        if(state){
            clearTimeout(state.timer);
            if(state.dispose)state.dispose();
            cards.delete(owner);
        }
        if(active&&active.owner===owner)stop();
    }
    L.Listener.follow('activity',function(e){
        var owner=e.activity||e.object&&e.object.activity;
        if(e.type==='destroy'&&owner)dispose(owner);
        if(active&&(e.type==='archive'||(e.type==='init'||e.type==='start')&&owner!==active.owner))stop();
    });
    L.Listener.follow('full',function(e){
        if(e.type!=='complite'||!e.object||!e.object.activity||!e.data||!e.data.movie)return;
        var owner=e.object.activity,prev=cards.get(owner);
        if(prev&&prev.bar&&prev.bar.contains(prev.button)&&$(owner.render()).find(prev.bar).length)return;
        dispose(owner);
        var state={attempt:0};
        cards.set(owner,state);
        state.timer=setTimeout(function(){mount(e,state);},0);
    });
})(window,window.jQuery||window.$);
