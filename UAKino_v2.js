/* UAKino v2.2.2 · Lampa / Siaivo · UA Local optional */
(function (w, $) {
    'use strict';
    var L=w.Lampa, KEY='ukv2_site', active=null;
    if(!L||!L.Listener||!$||w.UAKinoV2)return;
    w.UAKinoV2={version:'2.2.2'};
    var cards=new WeakMap();
    var BEST = 'uakino.best', TOP = 'uakino.top';
    // Only an explicitly selected HTTPS origin can receive queries.
    function hostname(raw) {
        var host=String(raw||'').trim().toLowerCase().replace(/^https:\/\//,'').replace(/\/(?:ua\/?)?$/,'');
        if(host.length>190||!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)||
            /\.(?:local|localhost|internal|lan|home|arpa|invalid|test|example|onion)$/.test(host))return '';
        return host;
    }
    function site() {
        try { return hostname(L.Storage.get(KEY,TOP))||TOP; } catch (_) { return TOP; }
    }
    function allowed(host) {return host===TOP||host===BEST||host===site();}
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
        if (href.length>600 || !/^https:\/\/[a-z\d.-]+\/(?:filmy|seriesss|serialy|series|animeukr|cartoon)\/(?:[\w-]+\/)*[1-9]\d{0,9}-[\w%.-]+\.html$/i.test(href) ||
            /%(?![a-f\d]{2})|%(?:2f|5c|0.|1.|25|23|3b|3f)/i.test(href)) return '';
        try {
            var u=new URL(href);
            if (!allowed(u.hostname)||(origin&&u.hostname!==origin))return '';
            return movieId(u.href)?u.href:'';
        } catch(_){return '';}
    }
    function movieId(page) {
        var m=page.split('/').pop().match(/^([1-9]\d{0,9})-/);
        return m && +m[1]<=2147483647 ? m[1] : '';
    }
    function searchURL(domain,q) {
        var term=clean(q).replace(/[\/\\]+/g,' ').trim();
        if (!allowed(domain)||!term||/^\.+$/.test(term)) return '';
        try {return 'https://'+domain+'/search/'+encodeURIComponent(term)+'/';} catch(_){return '';}
    }
    function launch(url) {
        var id=movieId(pageURL(url));
        return id?sendId(id):'Некоректна адреса фільму.';
    }
    // Lampaf Lite 1.8.7 checks startsWith("magnet") before adding a torrent MIME
    // type. Link 1.1 registers a distinct scheme and never handles magnet: links.
    function sendId(id) {
        var android=w.AndroidJS;
        if(!android||typeof android.openTorrentLink!=='function')
            return 'Ця версія Lampa не підтримує запуск через UAKino Link.';
        try{
            if(android.openTorrentLink('magnet-ualink://movie/'+id,'{}')!==false)return '';
        }catch(_){}
        return 'Не вдалося передати номер фільму в UAKino Link.';
    }
    function seasonHint(s){
        var value=clean(s).replace(/[-_(),]/g,' ');
        var m=value.match(/(?:^|\s)(?:сезон|season|sezon|s)\s*0*([1-9]\d{0,2})(?!\d)/i)||
            value.match(/(?:^|\s)0*([1-9]\d{0,2})(?:st|nd|rd|th)?\s*(?:сезон|season|sezon)/i);
        return m?+m[1]:null;
    }
    function baseName(v){
        return clean(v).replace(/\s*[-–—:,(]*\s*(?:\d+(?:st|nd|rd|th)?\s*(?:сезон|season|sezon)|(?:сезон|season|sezon)\s*\d+|\bs\d{1,3}(?:e\d+)?)\s*\)?$/i,'').trim()||v;
    }
    function titleKey(s){return norm(s).replace(/[^a-zа-яіїєґ0-9]+/gi,' ').trim();}
    function yearOf(s){
        var match=String(s||'').match(/^((?:19|20)\d{2})(?!\d)/);
        return match?+match[1]:null;
    }
    function withoutYear(title,year){
        var m=clean(title).match(/^(.+?)\s+(?:\(((?:19|20)\d{2})\)|\[((?:19|20)\d{2})\]|((?:19|20)\d{2}))$/);
        return m&&+(m[2]||m[3]||m[4])===year?m[1]:title;
    }
    function identity(c,selected){
        var method=c.method||c.media_type;
        var tv=method==='tv'||(method!=='movie'&&!!(c.first_air_date||c.number_of_seasons||c.name&&!c.release_date));
        var name=clean(c.title||c.name),orig=clean(c.original_title||c.original_name);
        var release=c.source==='hikka_ua'&&c.seasons&&c.seasons.length===1&&c.seasons[0];
        var hint=seasonHint(name)||seasonHint(orig)||seasonHint(c.slug)||seasonHint(release&&release.name);
        var n=tv?(/^\d{1,3}$/.test(selected)?+selected:hint||(+c.season_number>0?+c.season_number:1)):null;
        if(tv&&c.source==='hikka_ua'&&hint&&n===1)n=hint;
        var seasonInfo=tv&&Array.isArray(c.seasons)&&c.seasons.find(function(s){return s&&+s.season_number===n;});
        var first=yearOf(tv?c.first_air_date:c.release_date)||yearOf(c.year)||yearOf(c.release_date);
        var suffix=name.match(/\s(?:\(((?:19|20)\d{2})\)|\[((?:19|20)\d{2})\])$/);
        if(!first&&suffix)first=+(suffix[1]||suffix[2]);
        var year=yearOf(seasonInfo&&seasonInfo.air_date)||(!tv||n===1||c.source==='hikka_ua'?first:null);
        var titles=[name,orig].filter(Boolean).map(function(v){
            v=withoutYear(v,first);
            return tv?baseName(v):v;
        });
        var source=c.source||'lampa',id=c.id||c.slug||c.imdb_id;
        var key=id?JSON.stringify([source,tv?'tv':'movie',String(id),n]):'';
        return {tv:tv,season:n,year:year,first:first,last:yearOf(c.last_air_date),titles:titles,key:key};
    }
    function sameName(it,card){
        if(it.series!==card.tv)return false;
        var names=card.titles.map(titleKey).filter(Boolean);
        return it.title.split(/\s+\/\s+/).some(function(title){
            var t=withoutYear(title,it.year);
            return names.indexOf(titleKey(card.tv?baseName(t):t))>=0;
        });
    }
    function matches(items,card){
        if(card.season===0)return [];
        return items.filter(function(it){
            if(!sameName(it,card)||card.tv&&it.season!==card.season)return false;
            if(card.year)return it.year===card.year;
            // A series premiere is not the release date of its later seasons.
            return card.tv&&card.season>1&&card.first&&it.year>=card.first&&(!card.last||it.year<=card.last);
        });
    }
    function exact(items,card){
        var found=matches(items,card);
        return found.length===1?found[0]:null;
    }
    function people(movie){
        var input=movie.cast||movie.actors||movie.credits&&movie.credits.cast, names=[];
        if(typeof input==='string')input=input.split(',');
        if(Array.isArray(input))input.slice(0,18).forEach(function(actor){
            if(!actor)return;
            var keys=[actor.name||actor,actor.original_name].filter(function(v){return typeof v==='string';})
                .map(titleKey).filter(Boolean);
            if(keys.length)names.push(keys);
        });
        return names;
    }
    function castHits(actors,cast){
        var hits=Object.create(null);
        cast.split(/[,;·]/).map(titleKey).filter(Boolean).forEach(function(key){
            actors.some(function(a,i){if(a.indexOf(key)<0)return false;hits[i]=true;return true;});
        });
        return Object.keys(hits).length;
    }
    function movieEvidence(movie){
        var imdb=movie.imdb_id||movie.external_ids&&movie.external_ids.imdb_id;
        var runtime=Number(movie.runtime);
        return {imdb:/^tt\d{5,12}$/.test(imdb)?imdb:'',minutes:runtime>0&&runtime<1500?runtime:0,actors:people(movie)};
    }
    // Never pick by listing order, popularity, or an IMDb rating.
    function distinguish(items,info){
        var ids=items.filter(function(it){return info.imdb&&it.imdb===info.imdb;});
        if(ids.length)return ids.length===1?ids[0]:null;
        var byCast=items.filter(function(it){return castHits(info.actors,it.cast||'')>=2;});
        var timed=info.minutes&&items.every(function(it){return it.minutes>0;});
        var byTime=timed?items.filter(function(it){return Math.abs(it.minutes-info.minutes)<=5;}):[];
        var hit=byTime.length===1?byTime[0]:byCast.length===1?byCast[0]:null;
        if(!hit||info.imdb&&hit.imdb&&hit.imdb!==info.imdb)return null;
        if(timed&&byTime.indexOf(hit)<0||byCast.length&&byCast.indexOf(hit)<0)return null;
        return hit;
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
        if (header==='challenge'||/cf-chl-|<h[12][^>]*>\s*Performing security verification|challenges\.cloudflare\.com\/.*challenge-platform|\/cdn-cgi\/challenge-platform\/.*orchestrate|<title[^>]*>\s*(?:Just a moment|Attention Required!.*Cloudflare)/i.test(h))
            return {hold:true,title:'Cloudflare просить перевірку',text:'Автоматичний пошук зупинено.'};
        if (code===401||code===403) return {hold:true,title:'Доступ обмежено · HTTP '+code,text:'Сайт відхилив запит.'};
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
    function labeled(root,label){
        var result='';
        each(root.querySelectorAll('.fi-label,.full-info-label,h2'),function(el){
            if(result||!label.test(clean(el.textContent)))return;
            var value=el.nextElementSibling||el.parentNode.querySelector('.deck-value,.fi-desc,.full-info-value');
            if(value)result=clean(value.textContent);
        });
        return result;
    }
    function readYear(root){
        var year=field(root,'a[href*="/find/year/"],a[href*="/xfsearch/year/"],.full-year,.release-year')||
            labeled(root,/^Рік(?: виходу)?\s*:?$/i);
        var m=year.match(/\b(?:19|20)\d{2}\b/);
        return m?+m[0]:null;
    }
    function catalogue(fragment,domain) {
        var root=fragment.querySelector('#dle-content,[data-search-results],.search-results'), items=[], seen=Object.create(null);
        if(!root)return null;
        var links=root.querySelectorAll('.short-item a.movie-title[href],.movie-item a.movie-title[href],a.movie-title[href],.short-item h2 a[href],article h2 a[href]');
        each(links,function(a){
            var url=pageURL(a.getAttribute('href'),domain), name=clean(a.textContent),id=movieId(url);
            if(!url||!name||seen[id]||items.length>=40)return;
            var card=a.closest('.short-item,.movie-item,article')||a.parentNode;
            var year=readYear(card), label=field(card,'.full-season');
            var num=seasonHint(label)||seasonHint(name)||seasonHint(url.split('/').pop().replace(/\.html$/,''));
            var series=!!label||!!num||/\/(?:seriesss|serialy|series|anime-series|cartoonseries)\//i.test(url);
            var cast=labeled(card,/^Актори\s*:?$/i);
            seen[id]=1;
            items.push({url:url,title:name,series:series,season:num,year:year,cast:cast,
                description:[year,label,field(card,'.full-quality'),cast.split(',').slice(0,2).join(',')].filter(Boolean).join(' · ')});
        });
        if(!links.length&&root.querySelector('article,.movie-item,.short-item'))return null;
        return items;
    }
    function detailRoot(fragment,url){
        var canonical=fragment.querySelector('link[rel="canonical"][href]');
        if(canonical&&movieId(pageURL(canonical.getAttribute('href'),url.split('/')[2]))!==movieId(url))return null;
        return fragment.querySelector('#dle-content')||fragment.querySelector('main,article,.full-story,.fullstory')||fragment;
    }
    function filmDetails(fragment,url,item){
        var root=detailRoot(fragment,url);
        if(!root)return null;
        var h=field(root,'h1'), year=readYear(root);
        if(!h||year&&year!==item.year||!sameName({title:h,series:false,year:item.year},
            {tv:false,titles:item.title.split(/\s+\/\s+/)}))return null;
        var duration=labeled(root,/^Тривалість\s*:?$/i)||field(root,'.full-time,.duration,[itemprop="duration"]');
        var tm=duration.match(/(?:(\d+)\s*год\.?\s*)?(\d{1,3})\s*хв/i)||
            root.textContent.match(/Тривалість\s*:?\s*(?:(\d+)\s*год\.?\s*)?(\d{1,3})\s*хв/i);
        var ids=root.querySelectorAll('a[href*="imdb.com/title/"]');
        var id=ids.length===1&&ids[0].getAttribute('href').match(/^https?:\/\/(?:www\.)?imdb\.com\/title\/(tt\d+)(?:[/?#]|$)/i);
        return {minutes:tm?(+tm[1]||0)*60+(+tm[2]):0,imdb:id?id[1]:'',
            cast:labeled(root,/^Актори\s*:?$/i)||item.cast,url:url};
    }
    // UAKino links the other seasons from a season's own page. Only follow
    // numbered links in the same series, never a suggested show or a news item.
    function seriesKey(url){
        var m=url.match(/\/(?:seriesss|series|serialy)\/(?:[\w-]+\/)*\d+-(.+?)-0*([1-9]\d{0,2})-sezon\.html$/i);
        return m?{slug:m[1],number:+m[2]}:null;
    }
    function sibling(items,card){
        if(!card.tv||!card.season||!card.first)return null;
        var group='',seed=null;
        for(var i=0;i<items.length;i++){
            var it=items[i],key=seriesKey(it.url);
            if(!key||key.number!==it.season||!sameName(it,card))continue;
            if(key.number===card.season||group&&key.slug!==group)return null;
            if(it.year<card.first||card.last&&it.year>card.last)continue;
            group=key.slug;
            if(!seed||it.season<seed.season)seed=it;
        }
        return seed;
    }
    function linkedSeason(fragment,seed,card){
        var root=detailRoot(fragment,seed.url),key=seriesKey(seed.url),found=[];
        if(!root||!key)return '';
        each(root.querySelectorAll('a[href]'),function(a){
            if(seasonHint(a.textContent)!==card.season)return;
            var url=pageURL(a.getAttribute('href'),seed.url.split('/')[2]),other=seriesKey(url);
            if(other&&other.slug===key.slug&&other.number===card.season&&found.indexOf(url)<0)found.push(url);
        });
        return found.length===1?found[0]:'';
    }
    function checkSeason(fragment,url,card){
        var root=detailRoot(fragment,url);
        if(!root)return false;
        var name=field(root,'h1'), num=seasonHint(name)||seasonHint(field(root,'.full-season'))||seriesKey(url).number;
        return !!exact([{url:url,title:name,year:readYear(root),series:true,season:num}],card);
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
        var button=$('<div role="button" aria-label="UAKino" class="full-start__button selector ukv2-button" title="UAKino"><svg viewBox="0 0 24 24" fill="none" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2" y="4.5" width="20" height="15" rx="4"/><path d="M10 8.5v7l6-3.5z" fill="currentColor" stroke="none"/></svg><span style="display:inline!important">UAKino</span></div>');
        state.button=button[0];state.bar=actions[0];
        actions.append(button);
        var unwatch=second(actions[0],button[0]);
        var ctl=L.Controller,held=Object.create(null),automatic=false,watch=null;
        var colors={found:'#14763d',error:'#b52334'};
        function status(kind,message){
            var label=message?'UAKino · '+message:'UAKino',style=button[0].style;
            button.find('span').text(kind==='searching'?'Пошук…':'UAKino');
            button.attr({'data-ukv2-state':kind,'aria-label':label,title:label,'aria-busy':kind==='searching'?'true':'false'});
            button.toggleClass('loading',kind==='searching');
            if(colors[kind]){
                style.setProperty('background',colors[kind],'important');
                style.setProperty('color','#fff','important');
            }else{
                style.removeProperty('background');
                style.removeProperty('color');
            }
        }
        function fail(message){
            status('error',message);
            note('UAKino · '+message);
        }
        function clearWatch(){
            clearTimeout(watch);
            watch=null;
            document.removeEventListener('visibilitychange',away);
            w.removeEventListener('pagehide',clearWatch);
        }
        function away(){if(document.hidden)clearWatch();}
        function openMovie(url){
            clearWatch();
            status('found','Знайдено');
            var error=launch(url);
            if(error)return fail('Знайдено. '+error);
            // The native method returns before startActivity runs. Do not retry.
            document.addEventListener('visibilitychange',away);
            w.addEventListener('pagehide',clearWatch);
            watch=setTimeout(function(){
                clearWatch();
                if(!document.hidden&&foreground())note('Фільм знайдено. Якщо UAKino не відкрився, утримуйте OK і виберіть «Перевірити UAKino Link 1.1».');
            },3500);
        }
        status('idle');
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
            return row(caption||'Відкрити в UAKino',url.split('/')[2],function(){openMovie(url);});
        }
        function failure(err,url){
            var domain=url.split('/')[2];
            if(err.hold)held[domain]=err;
            if(automatic)return fail(err.title);
            status('error',err.title);
            menu('UAKino · '+err.title,[
                row('Вставити посилання','На фільм або сезон',paste),
                row('Параметри UAKino',site(),main),
                row('Назад',err.text,back)
            ],back);
        }
        function start(){
            stop();
            status('searching','Пошук…');
            active={owner:owner,reset:function(){status('idle');}};
            return active;
        }
        function request(url,success,detail){
            var domain=url.split('/')[2],initial=getCard();
            function relevant(){
                var current=getCard();
                return !document.hidden&&foreground()&&domain===site()&&initial.key===current.key&&initial.season===current.season;
            }
            if(held[domain])return failure(held[domain],url);
            if(!L.Reguest)return failure(issue(0),url);
            var job=start(),net;
            function finish(status,body,marker){
                if(active!==job)return;
                job.req=null;stop();
                if(!relevant())return;
                var err=issue(status,body,marker);
                if(err)return failure(err,url);
                if(typeof body!=='string'||!body.trim()||body.length>3500000)
                    return failure({title:'Не вдалося прочитати сторінку',text:domain},url);
                var data;
                try{var fragment=doc(body);data=detail?fragment:catalogue(fragment,domain);}
                catch(_){return failure({title:'Невідомий формат сторінки',text:domain},url);}
                if(!data)return failure({title:'Невідомий формат сторінки',text:domain},url);
                success(data);
            }
            job.timer=setTimeout(function(){
                if(active!==job)return;
                stop();if(relevant())failure(issue(408),url);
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
                    openMovie(url);
                }));
            menu(safe(caption)||'UAKino',items,exit||main);
        }
        function paste(){
            edit('Посилання на картку UAKino',currentLink(getCard()),function(raw){
                var url=pageURL(raw);
                if(!url){
                    note('Вставте HTTPS-посилання на фільм або сезон із вибраного сайту UAKino.');
                    return main();
                }
                confirmPage(url,url.split('/').pop(),main);
            },main);
        }
        function resolveFilm(items,miss){
            var info=movieEvidence(movie);
            if(!info.minutes&&!info.imdb&&!info.actors.length)return miss();
            // If runtime or ID is available, check for contradictory evidence
            // on the actual pages before accepting an actor-only match.
            var hit=distinguish(items,info);
            if(hit&&!info.minutes&&!info.imdb)return openMovie(hit.url);
            if(items.length>3||!info.minutes&&!info.imdb)return miss();
            var details=[];
            function next(){
                if(details.length===items.length){
                    var winner=distinguish(details,info);
                    return winner?openMovie(winner.url):miss();
                }
                var it=items[details.length];
                request(it.url,function(fragment){
                    var data=filmDetails(fragment,it.url,it);
                    if(!data)return miss();
                    details.push(data);
                    next();
                },true);
            }
            next();
        }
        function byTitle(q,auto,card,prior,checked){
            card=card||getCard();
            var host=site(),url=searchURL(host,q);
            if(!url){
                if(auto&&card.titles[1]&&!prior)return byTitle(card.titles[1],true,card,[]);
                fail('Перевірте назву фільму або серіалу.');
                if(!auto)main();
                return;
            }
            request(url,function(items){
                if(prior){
                    var seen=Object.create(null);
                    items=prior.concat(items).filter(function(it){
                        var id=movieId(it.url);
                        if(seen[id])return false;
                        seen[id]=true;return true;
                    });
                }
                var now=getCard();
                if(now.key!==card.key||now.season!==card.season)return;
                if(auto){
                    var found=matches(items,now);
                    if(found.length===1)return openMovie(found[0].url);
                    if(found.length>1&&!card.tv)return resolveFilm(found,function(){
                        fail('Є кілька однойменних фільмів. Утримуйте OK для вибору.');
                    });
                    var seed=!checked&&!found.length&&sibling(items,now);
                    function fallback(){
                        var other=card.titles[1];
                        if(!prior&&other&&norm(q)!==norm(other))
                            return byTitle(other,true,card,items,!!seed);
                        return fail(items.length?'Однозначного збігу немає. Утримуйте OK для вибору.':'Нічого не знайдено.');
                    }
                    if(!seed)return fallback();
                    return request(seed.url,function(fragment){
                        var target=linkedSeason(fragment,seed,now);
                        if(!target)return fallback();
                        request(target,function(page){
                            if(checkSeason(page,target,now))openMovie(target);
                            else fallback();
                        },true);
                    },true);
                }
                if(items.length)status('found','Знайдено збігів — '+items.length);
                else status('error','Нічого не знайдено');
                function render(){
                    var options=[];
                    items.forEach(function(it){
                        options.push(row(it.title,it.description||host,function(){confirmPage(it.url,it.title,render);}));
                    });
                    options.push(row('Інша назва',q,function(){custom(q);}),
                        row('Вставити посилання','На фільм або сезон',paste));
                    menu(items.length?'UAKino · '+safe(q):'Збігів немає',options,main);
                }
                render();
            });
        }
        function quick(){
            automatic=true;
            clearWatch();
            var c=getCard(),pinned=bindings(c.key);
            if(pinned)return openMovie(pinned);
            if(!c.titles.length){
                var direct=currentLink(c);
                return direct?openMovie(direct):fail('Назва відсутня.');
            }
            byTitle(c.titles[0],true,c);
        }
        function custom(q) {edit('Назва фільму або серіалу',q||'',byTitle,main);}
        function changeSite(){
            var host=site();
            function save(raw){
                var next=hostname(raw);
                if(!next){
                    note('Введіть домен або адресу HTTPS без шляху, порту чи параметрів.');
                    return changeSite();
                }
                try{L.Storage.set(KEY,next);}catch(_){return note('Не вдалося зберегти адресу.');}
                if(site()!==next)return note('Не вдалося зберегти адресу.');
                status('idle');
                note('Пошук UAKino · '+next);
            }
            var options=[TOP,BEST].map(function(h){
                return row(h,h===host?'Вибрано':'Використовувати для пошуку',function(){save(h);},h===host);
            });
            if(L.Input&&L.Input.edit)options.push(row('Ввести адресу','Назви фільмів надсилатимуться цьому сайту',function(){
                edit('Адреса сайту UAKino (HTTPS)','https://'+host,save,changeSite);
            }));
            menu('Сайт для пошуку · '+host,options,main);
        }
        function main(){
            automatic=false;
            var host=site(),c=getCard(),q=c.titles[0]||'',original=c.titles[1],link=currentLink(c);
            var options=[row('Сайт для пошуку',host,changeSite)];
            if(link)options.push(appRow(link));
            if(bindings(c.key))options.push(row('Забути посилання',season(c.tv?String(c.season):''),function(){
                if(!bindings(c.key,''))note('Не вдалося видалити посилання.');
                status('idle');
                main();
            }));
            if(q)options.push(row('Вибрати сторінку',q,function(){byTitle(q);}));
            if(original&&norm(original)!==norm(q))
                options.push(row('За оригінальною назвою',original,function(){byTitle(original);}));
            if(L.Input&&L.Input.edit){
                options.push(row('Вставити посилання','На фільм або сезон',paste));
                options.push(row('Ввести іншу назву',host,function(){custom(q);}));
            }
            options.push(row('Перевірити UAKino Link 1.1','Відкрити «Аватар» (2009) без пошуку',function(){
                var error=sendId('25');
                if(error)note(error);
            }));
            menu('UAKino '+w.UAKinoV2.version+' · '+host,options,back);
        }
        // Lampa may emit both a pointer event and hover:enter for one press.
        var ignoreUntil=0;
        button.on('hover:long contextmenu',function(event){
            if(event&&event.preventDefault)event.preventDefault();
            if(!live()||Date.now()<ignoreUntil)return;
            ignoreUntil=Date.now()+650;
            clearWatch();stop();main();
        });
        button.on('hover:enter click',function(){
            if(!live()||Date.now()<ignoreUntil)return;
            ignoreUntil=Date.now()+350;
            if(active&&active.owner===owner){stop();return note('Пошук скасовано.');}
            stop();quick();
        });
        // Do not show a previous season's result after switching seasons.
        var selected=getCard().season,observer;
        if(w.MutationObserver&&selected!==null){
            observer=new w.MutationObserver(function(){
                var next=getCard().season;
                if(next===selected)return;
                selected=next;
                if(active&&active.owner===owner)stop();
                clearWatch();status('idle');
            });
            observer.observe(root[0],{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','data-season']});
        }
        state.dispose=function(){
            if(observer)observer.disconnect();
            clearWatch();unwatch();button.off().remove();
        };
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
