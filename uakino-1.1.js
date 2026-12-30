/* UAKino 1.1 · Lampa / UA Local. Public catalogue and voice selection.
   Uses the existing UA Local card when available. No private API or session import. */
(function (w, $) {
    'use strict';
    var L = w.Lampa, KEY = 'ukv11_site', active = null;
    if (!L || !L.Listener || !$ || w.uaKinoVoicesVersion === '1.1') return;
    if (w.uaKinoVoicesVersion) {
        L.Noty.show('Вимкніть старий UAKino, залиште версію 1.1 і перезапустіть Lampa.');
        return;
    }
    w.uaKinoVoicesVersion = '1.1';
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
    function number(n,forms) {
        var d=n%10,m=n%100;
        return n+' '+forms[m>10&&m<15?2:d===1?0:d>=2&&d<=4?1:2];
    }
    function pageURL(raw,origin) {
        var href=String(raw||'').trim().split(/[?#]/)[0];
        if (origin && /^\/[^/]/.test(href)) href='https://'+origin+href;
        if (!/^https:\/\/uakino\.(best|top)\/(?:filmy|seriesss|serialy|series|animeukr|cartoon)\/(?:[\w-]+\/)*\d+-[^/\\\s]+\.html$/i.test(href) ||
            href.length>600 || /%(?:2f|5c|00|0a|0d|25)/i.test(href)) return '';
        try {
            var u=new URL(href);
            if (origin && u.hostname!==origin) return '';
            if (u.hostname!==BEST && u.hostname!==TOP) return '';
            return u.href;
        } catch(_){return '';}
    }
    function searchURL(domain,q) {
        var term=clean(q);
        if (!term || /^\.+$/.test(term) || /[\/\\]/.test(term)) return '';
        try {return 'https://'+domain+'/search/'+encodeURIComponent(term)+'/';} catch(_){return '';}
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
            seen[url]=1;
            items.push({url:url,title:name,description:[year&&year[0],field(card,'.full-season'),field(card,'.full-quality')].filter(Boolean).join(' · ')});
        });
        if (!items.length && root.querySelector('article,.movie-item,.short-item')) return null;
        return items;
    }
    // Read labels from public HTML only. Never execute markup or scripts received from the site.
    function details(fragment) {
        var root=fragment.querySelector('article.fullstory,.full-story,.fullstory,.full-movie,article,main')||fragment;
        var list=[], seen=Object.create(null);
        function add(raw) {
            var name=clean(raw).replace(/^(?:озвуч(?:ення|ування|ка)|переклад|дубляж)\s*[:–—-]\s*/i,'');
            if (!name || name.length>120 || seen[norm(name)] || /https?:|[<>]|^трейлер|^серія\s*\d+/i.test(name) || list.length>=60) return;
            seen[norm(name)]=true;list.push(name);
        }
        each(root.querySelectorAll('[data-voice],.voice-name,.voice-title,.full-voice,.full-translation,[itemprop="audioLanguage"]'),function(x){
            add(x.getAttribute('data-voice')||x.getAttribute('content')||x.textContent);
        });
        each(root.querySelectorAll('dt,th,.fi-label,.label,.fi-label > span,.full-info li,.film-info li,.fi-item,.full-info .item'),function(x){
            var s=clean(x.textContent), label=/^(?:озвучення|озвучування|озвучка|переклад|дубляж|студія озвучення)\s*[:–—-]?\s*$/i;
            if (label.test(s) && x.nextElementSibling) add(x.nextElementSibling.textContent);
            else if (/^(?:озвучення|озвучування|озвучка|переклад|дубляж)\s*[:–—-]/i.test(s)) add(s);
        });
        return {title:field(root,'h1')||field(fragment,'h1,title'),voices:list};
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
    function mount(e) {
        var owner=e.object.activity, movie=e.data.movie, root=$(owner.render());
        var actions=root.find('.full-start-new__buttons,.full-start__buttons').first();
        if(!actions.length||root.find('.ukv-button').length)return;
        var title=clean(movie.title||movie.name), original=clean(movie.original_title||movie.original_name);
        var caption='UAKino · Озвучки';
        var button=$('<div role="button" class="full-start__button selector ukv-button" title="UAKino 1.1"><svg viewBox="0 0 24 24" fill="none" width="22" height="22" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/></svg><span></span></div>');
        var label=button.find('span').text(caption), full=actions.find('.ual-full-search').first();
        if(full.length) button.insertAfter(full);else actions.append(button);
        var ctl=L.Controller, last=0, host=site(), held=null, lastPage='', cache=Object.create(null);
        var strip=root.find('.ual-card').first(), bridge=strip[0]&&strip[0].ualKinoVoices;
        function live(){return document.body.contains(button[0]);}
        function foreground(){
            var mode=ctl.enabled().name;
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
        function open(url) {
            if(!/^https:\/\/uakino\.(?:top|best)\//.test(url))return;
            try {
                if(w.AndroidJS&&typeof w.AndroidJS.openBrowser==='function')return w.AndroidJS.openBrowser(url);
                var el=document.createElement('a');
                el.href=url;el.target='_blank';el.rel='noopener noreferrer';el.click();
            } catch(_){note('Відкрийте '+host+' у браузері вручну.');}
        }
        function web(url) {
            return row('Відкрити в браузері',url.split('/')[2],function(){open(url);});
        }
        function failure(err,url) {
            if(err.hold){
                held={error:err,url:url};
                if(bridge&&bridge.restrict&&url.indexOf('https://'+BEST+'/')===0)bridge.restrict(err.title);
            }
            var items=[row(err.title,err.text,back),web(url)];
            if (!err.hold) items.push(row('До меню UAKino',host,main));
            menu('UAKino · '+url.split('/')[2],items,back);
        }
        function start(){
            stop();
            button.attr('aria-busy','true');label.text('UAKino · Пошук…');
            active={owner:owner,reset:function(){button.attr('aria-busy','false');label.text(caption);}};
            return active;
        }
        function request(url,success) {
            if(held)return failure(held.error,held.url);
            if (!url) return note('Перевірте назву або адресу.');
            var hit=cache[url];
            if(hit && Date.now()-hit.at<180000)return success(hit.data);
            var job=start(),net=job.req=new L.Reguest();
            function finish(status,data,head){
                if(active!==job)return;
                job.req=null;stop();
                if(!foreground())return;
                var err=issue(status,data,head);
                if(err)return failure(err,url);
                if(typeof data!=='string'||!data.trim()||data.length>3500000)
                    return failure({title:'Не вдалося прочитати сторінку',text:'Відкрийте її в браузері.'},url);
                var fragment=doc(data);
                if(Object.keys(cache).length>=5)cache=Object.create(null);
                cache[url]={data:fragment,at:Date.now()};
                success(fragment);
            }
            job.timer=setTimeout(function(){
                if(active!==job)return;
                stop();if(foreground())failure(issue(408),url);
            },18000);
            try{
                net.timeout(15000);
                var method=w.AndroidJS&&net.native?'native':'silent';
                net[method](url,function(body){finish(200,body);},function(r){
                    var header='';
                    try{header=r.getResponseHeader('cf-mitigated');}catch(_){}
                    finish(Number(r&&r.status)||0,r&&r.responseText,header);
                },false,{dataType:'text'});
            }catch(_){finish(0);}
        }
        function viewPage(url,exit) {
            var domain=url.split('/')[2];
            lastPage=url;
            request(url,function(fragment){
                var data=details(fragment), entries=[];
                var titleLine=data.title||'Сторінка фільму';
                entries.push(row('Відкрити сторінку фільму',domain+' · У браузері',function(){open(url);}));
                if(data.voices.length){
                    entries.push({separator:true,title:'На сторінці вказано'});
                    data.voices.forEach(function(v){
                        entries.push(row(v,'Перейти на сайт у браузері',function(){open(url);}));
                    });
                }else entries.push(row('На сторінці немає відкритого списку озвучок','Перевірте озвучення у браузері',function(){open(url);}));
                entries.push(row('До меню UAKino',domain,main));
                menu(titleLine,entries,exit||main);
            });
        }
        function paste() {
            edit('Посилання на фільм або серіал',lastPage,function(raw){
                var url=pageURL(raw);
                if(!url) {
                    note('Потрібне HTTPS-посилання на картку фільму чи серіалу з uakino.best або uakino.top.');
                    return main();
                }
                var domain=url.split('/')[2];
                menu('Відкрити сторінку · '+domain,[
                    row('Перевірити озвучки на сторінці',url,function(){viewPage(url);}),
                    web(url),row('Змінити посилання','',paste)
                ],main);
            },main);
        }
        function byTitle(q) {
            var url=searchURL(host,q);
            if(!url){note('Введіть назву без адреси сайту.');return main();}
            request(url,function(fragment){
                var items=catalogue(fragment,host);
                function render(){
                    var options=[];
                    if(items&&items.length){
                        items.forEach(function(it){options.push(row(it.title,it.description||host,function(){viewPage(it.url,render);}));});
                    }else options.push(row(items?'Збігів не знайдено':'Формат сторінки не розпізнано',
                            'Спробуйте точне посилання на картку',paste));
                    options.push(row('Змінити назву',q,function(){custom(q);}),row('Вставити посилання','',paste),web(url));
                    menu(host+' · '+clean(q),options,main);
                }
                render();
            });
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
        // UA Local 2.3.1 knows the exact season, source and group. No stream URLs
        // or account data are copied into this menu.
        function chooseVoice(item) {
            if(bridge){
                if(!bridge.choose(item.key))note('Список змінився. Відкрийте картку знову.');
                return;
            }
            // Compatibility with previously loaded UA Local 2.3 results.
            var b=strip.find('.ual-voice').filter(function(){
                return this.getAttribute('data-ual-voice')===item.key && clean($(this).children('span').first().text())===item.voice;
            }).first();
            if(!b.length)return note('Заново виберіть сезон і відкрийте меню озвучок.');
            b.trigger('hover:enter');
            var target=strip.find('.ual-source').filter(function(){
                var label=clean($(this).clone().children().remove().end().text()).replace(/\s+·\s+\d+$/,'');
                return label===item.source;
            }).eq(item.variant);
            if(target.length)target.trigger('hover:enter');else note('Виберіть джерело в картці.');
        }
        function stockRows(){
            var loaded=[],s=strip.find('.ual-seasons [aria-pressed=true]').attr('data-season')||'';
            strip.find('.ual-voice').each(function(){
                var el=$(this),key=el.attr('data-ual-voice'),v=clean(el.children('span').first().text());
                var i=0;
                String(el.attr('title')||'').split(',').map(clean).forEach(function(n){
                    if(n.toLowerCase()===host && v)loaded.push({voice:v,key:key,variant:i++,season:s,source:n});
                });
            });
            return loaded;
        }
        function voices(data,filter,which) {
            var words=norm(filter).split(' ');
            var hits=data.filter(function(r){
                return words.every(function(word){return norm(r.voice).indexOf(word)>=0;});
            }), seasons=[], options=[], seen=Object.create(null);
            hits.forEach(function(v){if(seasons.indexOf(v.season)<0)seasons.push(v.season);});
            seasons.sort(function(a,b){return (a==='0'?1e6:+a)-(b==='0'?1e6:+b);});
            if(which==null&&seasons.length>1){
                seasons.forEach(function(s){
                    var n=hits.filter(function(v){return v.season===s;}).length;
                    options.push(row(season(s),number(n,['озвучка','озвучки','озвучок']),function(){voices(data,filter,s);}));
                });
            }else{
                hits.forEach(function(v){
                    if(which!=null&&which!==v.season)return;
                    var key=norm(v.voice),info=[season(v.season)];
                    seen[key]=(seen[key]||0)+1;
                    if(v.episodes)info.push(number(v.episodes,['серія','серії','серій']));
                    if(v.height)info.push(v.height+'p');
                    if(seen[key]>1)info.push('Варіант '+seen[key]);
                    options.push(row(v.voice,info.join(' · '),function(){chooseVoice(v);},v.selected));
                });
            }
            if(L.Input&&L.Input.edit)options.push(row(filter?'Змінити фільтр':'Пошук за назвою озвучки',
              hits.length?filter||'Назва студії або частина назви':'Збігів немає',function(){
                edit('Назва озвучки',filter,function(s){voices(data,clean(s),null);},function(){voices(data,filter,which);});
            }));
            if(filter)options.push(row('Показати всі озвучки','',function(){voices(data,'',null);}));
            if(bridge&&which==null&&!bridge.read().complete&&!bridge.read().busy&&!bridge.read().blocked)
                options.push(row('Повний пошук на UAKino.best','Інші сезони й озвучки',function(){viaLocal(true);}));
            menu('UA Local · '+host,options,function(){
                if(which!=null&&seasons.length>1)voices(data,filter,null);
                else if(filter)voices(data,'',null);else main();
            });
        }
        function viaLocal(force){
            if(!bridge)return voices(stockRows(),'',null);
            var state=bridge.read(), started=false;
            if(state.disabled)return note('Увімкніть UAKino.best у налаштуваннях UA Local.');
            if(state.rows.length&&!force)return voices(state.rows,'',null);
            var job=start(),deadline=Date.now()+120000;
            function check(){
                if(active!==job)return;
                if(!foreground())return stop();
                if(Date.now()>deadline){stop();return note('Пошук ще триває. Перевірте «Стан джерел».');}
                state=bridge.read();
                if(!state.busy){
                    if(state.rows.length&&(started||!force)){stop();return voices(state.rows,'',null);}
                    if(started||state.blocked||(!force&&state.complete)){
                        stop();
                        var status=state.status||'Збігів не знайдено',code=(status.match(/\b(401|403|404|429|5\d\d)\b/)||[])[1];
                        var err=/cloudflare/i.test(status)?issue(403,'','challenge'):code?issue(+code):null;
                        if(err)return failure(err,'https://'+BEST+'/');
                        return failure({title:status,text:state.alternates?'Перевірте «Інші збіги».':'Перевірте «Стан джерел» у UA Local.'},'https://'+BEST+'/');
                    }
                    started=true;
                    if(!bridge.search()){stop();return note('Пошук UA Local недоступний.');}
                }
                job.timer=setTimeout(check,220);
            }
            check();
        }
        function main(){
            if(held)return failure(held.error,held.url);
            var options=[],q=title||original;
            var local=host===BEST && bridge?bridge.read():null;
            if(local && local.blocked) {
                var status=local.status||'',match=status.match(/\b(401|403|429)\b/);
                return failure(issue(match?+match[1]:403,status,/cloudflare/i.test(status)?'challenge':''),'https://'+BEST+'/');
            }
            if(local&&!local.disabled){
                options.push(row(local.rows.length?'Озвучки UA Local':'Знайти озвучки через UA Local',
                    local.rows.length?number(local.rows.length,['варіант','варіанти','варіантів']):q,function(){viaLocal(false);}));
            } else if(!bridge && stockRows().length){
                options.push(row('Озвучки UA Local','Поточний сезон · '+host,function(){viaLocal(false);}));
            }
            if(q)options.push(row('Пошук на сайті',q,function(){byTitle(q);}));
            if(original && norm(original)!==norm(q))
                options.push(row('За оригінальною назвою',original,function(){byTitle(original);}));
            if(L.Input&&L.Input.edit){
                options.push(row('Вставити посилання','Картка фільму або серіалу',paste));
                options.push(row('Ввести іншу назву',host,function(){custom(q);}));
            }
            options.push(web('https://'+host+'/'),row('Сайт для пошуку',host,changeSite));
            menu('UAKino 1.1 · '+host,options,back);
        }
        button.on('hover:enter click',function(){
            if(!live()||Date.now()-last<350)return;
            last=Date.now();
            if(active&&active.owner===owner){stop();return note('Очікування скасовано.');}
            stop();main();
        });
        if(foreground()&&ctl.collectionAppend)ctl.collectionAppend(button);
    }
    L.Listener.follow('activity',function(e){
        if(!active || (e.type!=='destroy'&&e.type!=='archive'))return;
        var owner=e.activity||e.object&&e.object.activity;
        if(!owner||owner===active.owner)stop();
    });
    L.Listener.follow('full',function(e){
        if(e.type!=='complite'||!e.object||!e.object.activity||!e.data||!e.data.movie)return;
        stop();
        setTimeout(function(){mount(e);},0);
    });
})(window,window.jQuery||window.$);
