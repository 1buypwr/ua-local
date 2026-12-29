// Dorama UA 1.1.0 • Lampa / Siaivo
(function (w) {
    'use strict';
    if (w.__doramaUA) return;
    w.__doramaUA = 'loading';
    var ID = 'dorama_ua', NAME = 'Dorama UA', L, T, S, F;
    var KB = 'https://kinobazaua.com/api/v1/titles';
    var audioQuery = 'type=2&countries%5B%5D=97&countries%5B%5D=39&countries%5B%5D=92&countries%5B%5D=175&countries%5B%5D=181&exclude_genres%5B%5D=12&translated=has_ukr_audio&exclude_genres%5B%5D=20';
    var regions = {KR:'ko', CN:'zh', JP:'ja', TH:'th', TW:'zh'};
    var countries = {KR:97,CN:39,JP:92,TH:175,TW:181};
    var asian = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/;
    var groups = {
        resume:'Продовжити перегляд', episodes:'Нові серії моїх дорам',
        audio:'З українською озвучкою', hot:'Популярні дорами', soon:'Календар прем’єр',
        picks:'Рекомендовано для мене', fresh:'Новинки за 120 днів',
        KR:'Південна Корея', CN:'Китай', JP:'Японія', TH:'Таїланд', TW:'Тайвань',
        dragon:'Studio Dragon', jtbc:'SLL / JTBC Studios', sbs:'Studio S',
        netflix:'Netflix', disney:'Disney+'
    };
    var brands = {dragon:{with_companies:'86418'}, jtbc:{with_companies:'164046|86981'},
        sbs:{with_companies:'83914'}, netflix:{with_networks:'213'}, disney:{with_networks:'2739'}};
    var icon = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="7" width="34" height="25" rx="6"/><path d="M16 13v13l11-6.5z" fill="currentColor"/></svg>';
    var cache = new Map(), requests = new Map();
    function child() { return L.Account && L.Account.Permit && L.Account.Permit.child; }
    function copy(a,b) { return Object.assign({},a,b); }
    function decode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
    function day(delta) {
        var d = new Date();
        return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()+delta)).toISOString().slice(0,10);
    }
    function params(obj) {
        return Object.keys(obj).map(function (key) { return key+'='+encodeURIComponent(obj[key]); }).join('&');
    }
    function request(url, cb) {
        var old = cache.get(url);
        if (old && old.until > Date.now()) return cb(old.data);
        if (requests.has(url)) return requests.get(url).listeners.push(cb);
        var net = new L.Reguest(), job = {net:net, listeners:[cb]};
        requests.set(url,job);
        function end(data) {
            if (requests.get(url) !== job) return;
            requests.delete(url);
            clearTimeout(job.timer);
            if (typeof data === 'string') {
                try { data = JSON.parse(data); } catch (e) { data = null; }
            }
            if (data && (Array.isArray(data.results) || Array.isArray(data.data) || data.id)) {
                if (cache.size >= 32) cache.delete(cache.keys().next().value);
                cache.set(url,{until:Date.now()+900000,data:data});
            } else data = old ? old.data : null;
            job.listeners.forEach(function (fn) { fn(data); });
        }
        job.timer = setTimeout(function () { end(null); net.clear(); }, 9500);
        try {
            net.timeout(8500);
            net.silent(url,end,function () { end(null); });
        } catch (err) { if (requests.has(url)) end(null); else throw err; }
    }
    function clear() {
        stopOpening();
        requests.forEach(function (job,key) {
            requests.delete(key);
            clearTimeout(job.timer);
            job.net.clear();
        });
    }
    function tm(path, args, cb, lang) {
        request(L.TMDB.api(path+'?'+params(copy(args,{language:lang || S.field('tmdb_lang') || 'uk-UA',api_key:L.TMDB.key()}))),cb);
    }
    // Translate a whole page in one request. Ranking can differ by language.
    function translatePage(path, args, cards, done) {
        var lang=S.field('tmdb_lang') || 'uk-UA';
        if (/^en(-|$)/i.test(lang) || !cards.some(function (c) { return asian.test(c.name); })) return done(cards);
        tm(path,args,function (en) {
            var names={};
            if (en && Array.isArray(en.results)) en.results.forEach(function (row) {
                if (row && +row.id && row.name && !asian.test(row.name)) names[row.id]=row.name;
            });
            cards.forEach(function (c) {
                if (asian.test(c.name) && names[c.id]) c.title=c.name=names[c.id];
            });
            done(cards);
        },'en-US');
    }
    function suitable(c, history) {
        if (!c || c.adult || c.mal_id || c.source === 'hikka_ua' || c.media_type === 'movie') return false;
        var genres = c.genre_ids || (c.genres || []).map(function (g) { return g.id; });
        if (genres.some(function (x) { return [16,99,10762,10763,10764,10767].indexOf(+x)>=0; })) return false;
        if (!history && !genres.some(function (x) { return [18,35,80,9648,10759,10765,10751,10766,10768].indexOf(+x)>=0; })) return false;
        var lang = c.original_language;
        if (lang && ['ko','ja','zh','th'].indexOf(lang)<0) return false;
        if (c.origin_country && c.origin_country.length) return c.origin_country.some(function (k) { return !!regions[k]; });
        return !!(history && (lang || asian.test(c.original_name || '')));
    }
    function tv(c) {
        var name = c.name || c.original_name;
        return copy(c,{name:name,title:name,source:'tmdb',method:'tv',media_type:'tv',tmdb_id:+c.id,themoviedb_id:+c.id});
    }
    function kbCard(d) {
        var title = d.name_uk || d.name_en || d.name_original;
        if (asian.test(title) && d.name_en && !asian.test(d.name_en)) title=d.name_en;
        return {id:'kb_'+d.id,kinobaza_id:+d.id,slug:d.slug,source:ID,media_type:'tv',method:'tv',
            title:title,name:title,original_name:d.name_original,original_title:d.name_original,
            overview:d.plot_uk || d.plot_en || '',first_air_date:d.released_en || String(d.year || ''),
            poster_path:d.poster_tmdb || '',backdrop_path:d.backdrop_tmdb || '',
            poster:d.poster_kinobaza ? 'https://i.kinobazaua.com/w300/'+d.poster_kinobaza : '',
            vote_average:(+d.rating || +d.imdb_rating || 0)/10,number_of_episodes:+d.number_of_episodes || 0,
            number_of_seasons:+d.number_of_seasons || 0};
    }
    function saved() {
        if (!F || !F.full) return [];
        var seen = {};
        return (F.full().card || []).filter(function (c) {
            return c && (c.name || c.original_name) && suitable(c,true);
        }).map(function (c) {
            c = restoreCard(c);
            var id = +(c.themoviedb_id || c.tmdb_id || ((!c.source || /^(tmdb|cub)$/.test(c.source)) && c.id));
            var key = id || -c.kinobaza_id;
            if (!key || seen[key]) return null;
            seen[key] = true;
            return {id:key,flags:F.check(c) || {},card:id ? tv(copy(c,{id:id})) : copy(c)};
        }).filter(Boolean);
    }
    // Read Sync 1.5 release snapshots without initiating synchronization or changing marks.
    function personal(kind, done) {
        var items = saved(), account = L.Account && L.Account.Permit && L.Account.Permit.account;
        var profile = account && account.profile && account.profile.id || 0;
        var releases = S.get('sync_d1_'+profile+'_releases_'+S.get('sync_news_source','both'),{}) || {};
        if (kind === 'picks') {
            var seed = items.find(function (x) { return x.id>0 && !x.flags.thrown && (x.flags.like || x.flags.history || x.flags.viewed || x.flags.look); });
            if (!seed) return done([]);
            return tm('tv/'+seed.id+'/recommendations',{page:1},function (data) {
                var matches=(data && data.results || []).filter(function (c) {
                    return suitable(c) && !items.some(function (x) { return x.id===c.id; });
                }).map(tv);
                translatePage("tv/"+seed.id+"/recommendations",{page:1},matches,done);
            });
        }
        var rows = [];
        items.forEach(function (x) {
            var f=x.flags, c=x.card;
            if (f.thrown || f.viewed || f.scheduled) return;
            if (kind==='resume') {
                if (f.look || f.continued || f.history) rows.push(c);
                return;
            }
            var ep = releases[x.id];
            if (!ep || !ep.s || !ep.n || !(ep.air<=Date.now() && ep.air>=Date.now()-30*86400000)) return;
            if (w.SyncEpisodes && w.SyncEpisodes.timeline && +w.SyncEpisodes.timeline(c,ep.s,ep.n,{}).percent >= +S.get('sync_threshold',90)) return;
            rows.push(copy(c,{promo:'S'+ep.s+' E'+ep.n,air:ep.air}));
        });
        if (kind==='episodes') rows.sort(function (a,b) { return b.air-a.air; });
        done(rows);
    }
    function list(p,ok,fail) {
        var page = Math.max(1,parseInt(p.page,10)||1), key=p.url, q=decode(p.query || '').trim();
        if (child() || (!q && !Object.prototype.hasOwnProperty.call(groups,key))) return fail();
        function show(cards,total) {
            // Lampa's wide background mode ignores the poster without a fallback.
            cards=cards.map(function (c) {
                if (c.backdrop_path || c.background_image) return c;
                if (c.poster_path) return copy(c,{backdrop_path:c.poster_path});
                return copy(c,{background_image:c.poster || c.img || ''});
            });
            ok({title:q ? NAME : groups[key],url:q ? 'search' : key,query:p.query,source:ID,
                page:page,total_pages:total,more:page<total,results:cards});
        }
        if (!q && ['resume','episodes','picks'].indexOf(key)>=0) return personal(key,function (cards) {
            show(cards.slice((page-1)*20,page*20),Math.ceil(cards.length/20)||1);
        });
        var provider = S.get(ID+'_catalog','auto');
        var byCountry = countries[key] && (provider==='kb' || (provider==='auto' && S.field('source')==='kbua_channels'));
        var kbFilter = byCountry ? 'type=2&countries%5B%5D='+countries[key]+'&exclude_genres%5B%5D=12&exclude_genres%5B%5D=20' : audioQuery;
        if (!q && (key==='audio' || byCountry)) return request(KB+'?'+kbFilter+'&page='+page,function (d) {
            if (!d || !Array.isArray(d.data)) return fail();
            var items=d.data.filter(function (c) {
                return c && c.slug && +c.id && +c.number_of_episodes && (byCountry || (+c.has_ukr_translation && !+c.has_only_subtitles)) && asian.test(c.name_original || '');
            }).map(kbCard);
            rememberCards(items);
            show(items,Math.ceil(d.total/30)||1);
        });
        var args={page:page,include_adult:false,with_origin_country:Object.keys(regions).join('|'),
            with_type:'2|4',without_genres:'16,99,10762,10763,10764,10767',without_keywords:'210024,317204,194610,191498,300454',
            'first_air_date.lte':day(0),sort_by:'popularity.desc'};
        if (regions[key]) { args.with_origin_country=key; args.with_original_language=regions[key]; }
        if (brands[key]) Object.assign(args,brands[key]);
        if (key==='fresh') { args['first_air_date.gte']=day(-120); args['vote_count.gte']=3; }
        if (key==='soon') {
            args['first_air_date.gte']=day(1);
            args['first_air_date.lte']=day(90);
            args.sort_by='first_air_date.asc';
        }
        if (q) args={query:q,page:page,include_adult:false};
        function load(n) {
            args.page=n;
            tm(q ? 'search/tv' : 'discover/tv',args,function (d) {
                if (!d || !Array.isArray(d.results)) return fail();
                var cards=d.results.filter(function (c) {
                    return c && +c.id && (c.name || c.original_name) && suitable(c) &&
                        (q || !regions[key] || c.origin_country.indexOf(key)>=0);
                }).map(tv);
                var pages=Math.min(500,+d.total_pages||1);
                if (key==='soon') cards.forEach(function (c) { c.promo=(c.first_air_date || '').split('-').reverse().join('.'); });
                if (q && !cards.length && n<pages && n<page+2) return load(n+1);
                if (q) page=n;
                translatePage(q ? 'search/tv' : 'discover/tv',args,cards,function (translated) {
                    show(translated,pages);
                });
            });
        }
        load(page);
    }
    // Both plugins can run alone. Lampa strips slug and external IDs from saved cards.
    var refsKey = 'kbua_title_refs_v1';
    function references() {
        var refs = S.get(refsKey, {});
        return refs && typeof refs === 'object' && !Array.isArray(refs) ? refs : {};
    }
    function rememberCards(cards) {
        var refs = references(), changed = false;
        cards.forEach(function (c) {
            if (!c || !(+c.kinobaza_id > 0) || !/^[\w-]+$/.test(c.slug || '')) return;
            var key = 'kb_' + c.kinobaza_id, old = refs[key] || {};
            var type = c.method || (c.name ? 'tv' : 'movie');
            var tm = +c.themoviedb_id || (old.type && old.type !== type ? 0 : +old.tm) || 0;
            if (old.slug !== c.slug || old.tm !== tm || old.type !== type) {
                delete refs[key];
                refs[key] = {slug:c.slug, tm:tm, type:type};
                changed = true;
            }
            if (tm) c.tmdb_id = c.themoviedb_id = tm;
        });
        if (changed) {
            var keys = Object.keys(refs);
            keys.slice(0, Math.max(0, keys.length - 800)).forEach(function (key) { delete refs[key]; });
            try { S.set(refsKey, refs); } catch (ignore) {}
        }
    }
    function restoreCard(c) {
        var id = +c.kinobaza_id || (/^kb_\d+$/.test(c.id) && +c.id.slice(3));
        if (!id) return copy(c);
        var ref = references()['kb_' + id] || {};
        var item = copy(c, {kinobaza_id:id, slug:c.slug || ref.slug});
        if (+ref.tm > 0) item.tmdb_id = item.themoviedb_id = +ref.tm;
        return item;
    }
    function readyMovie(raw, details) {
        var m = copy(raw), d = details || {};
        function labels(list, field) {
            return (Array.isArray(list) ? list : []).filter(Boolean).map(function (item) {
                return {name:item[field] || item.name || '', id:item.id};
            });
        }
        m.title = m.title || m.name || d.name_uk || d.name_en || d.slug || '';
        m.original_title = m.original_title || m.original_name || d.name_original || m.title;
        m.genres = Array.isArray(m.genres) ? m.genres : labels(d.genres, 'title');
        m.production_countries = Array.isArray(m.production_countries) ? m.production_countries : labels(d.countries, 'title');
        m.production_companies = Array.isArray(m.production_companies) ? m.production_companies : [];
        m.origin_country = Array.isArray(m.origin_country) ? m.origin_country : [];
        m.original_language = m.original_language || d.original_language || '';
        m.method = m.media_type = m.name || m.method === 'tv' || m.media_type === 'tv' ? 'tv' : 'movie';
        if (m.method === 'tv') {
            m.name = m.name || m.title;
            m.original_name = m.original_name || m.original_title;
            m.seasons = Array.isArray(m.seasons) ? m.seasons : [];
        }
        if (m.source === 'tmdb' && +m.id > 0) m.tmdb_id = m.themoviedb_id = m.id = +m.id;
        return m;
    }

    // An activity can request the same card twice, or close before the network completes.
    var openings = new Map();
    function stopOpening(p) {
        var owner = p && (p.activity || p);
        openings.forEach(function (job, key) {
            if (!owner || key === owner) job.cancel();
        });
    }
    function full(p, ok, fail) {
        var owner = p.activity || p, card = p.card || p.movie || p;
        var id = [card.method || p.method, card.id || p.id, card.slug || p.slug].join('/');
        var before = openings.get(owner);
        if (before && before.id === id) { before.ok = ok; before.fail = fail; return; }
        if (before) before.cancel();
        var job = {id:id, ok:ok, fail:fail, cancel:function () {
            if (openings.get(owner) !== job) return;
            clearTimeout(job.timer);
            openings.delete(owner);
        }};
        openings.set(owner, job);
        job.active = function () { return openings.get(owner) === job; };
        function reject() {
            if (!job.active()) return;
            job.cancel();
            if (job.fail) job.fail();
        }
        function resolve(data) {
            if (!job.active()) return;
            if (!data || !data.movie) return reject();
            job.cancel();
            var m = readyMovie(data.movie);
            p.card = m; p.source = m.source; p.id = m.id; p.method = m.method;
            job.ok(copy(data, {movie:m}));
        }
        try { loadFull(p, resolve, reject, job); }
        catch (e) { if (job.active()) reject(); else throw e; }
    }

    function loadFull(p,ok,fail,job) {
        var c=restoreCard(p.card || p.movie || p);
        if (c.source==='tmdb' || !c.slug && +c.id>0) return T.full(copy(p,{source:'tmdb',method:'tv'}),ok,fail);
        var kb=L.Api.sources.kbua_channels;
        if (kb && kb.full) return kb.full(p,ok,fail);
        if (c.slug && /^[\w-]+$/.test(c.slug)) return request(KB+'/'+encodeURIComponent(c.slug),details);
        if (!c.kinobaza_id || !c.name) return fail();
        request(KB+'?q='+encodeURIComponent(c.original_name || c.name)+'&page=1',function (list) {
            if (!job.active()) return;
            var match=(list && list.data || []).find(function (r) { return +r.id===c.kinobaza_id; });
            if (match && /^[\w-]+$/.test(match.slug || '')) request(KB+'/'+match.slug,details);
            else details(null);
        });
        function details(d) {
            if (!job.active()) return;
            if (d && (+d.id!==+c.kinobaza_id || +d.type_tmdb===1)) return fail();
            var movie=readyMovie(d ? kbCard(d) : c,d);
            if (d && +d.themoviedb_id>0) movie.themoviedb_id=+d.themoviedb_id;
            rememberCards([movie]);
            function finish(data) {
                if (!job.active()) return;
                if (data && data.movie && +data.movie.id===+movie.id) {
                    var m=copy(data.movie,{slug:movie.slug,kinobaza_id:movie.kinobaza_id,source:'tmdb',method:'tv'});
                    if (d && d.name_uk) m.name=m.title=movie.name;
                    if (d && d.plot_uk) m.overview=d.plot_uk;
                    ok(copy(data,{movie:readyMovie(m,d)}));
                } else ok({movie:movie,persons:{cast:[],crew:[]},videos:{results:[]},simular:{results:[]},
                    recomend:{results:[]},collection:{results:[]},reactions:{result:[]},episodes:null,discuss:null});
            }
            if (!(movie.themoviedb_id>0)) return finish();
            movie=tv(copy(movie,{id:+movie.themoviedb_id}));
            job.timer=setTimeout(finish,11000);
            try { T.full(copy(p,{card:movie,id:movie.id,source:'tmdb',method:'tv'}),finish,function () { finish(); }); }
            catch (e) { if (job.active()) finish(); else throw e; }
        }
    }
    function seasons(c,from,ok) {
        if (c.source==='tmdb') return T.seasons(c,from,ok);
        var kb=L.Api.sources.kbua_channels;
        if (kb && kb.seasons) return kb.seasons(c,from,ok);
        var out={}, q=from.slice();
        function next() {
            if (!q.length || !c.slug) return ok(out);
            var n=+q.shift();
            request(KB+'/'+encodeURIComponent(c.slug)+'/episodes?season='+n,function (d) {
                var eps=(d && d.data || []).filter(function (x) { return +x.season===n; }).map(function (x) {
                    return {id:x.id,name:x.title,overview:x.body,season_number:n,episode_number:+x.episode,still_path:x.poster_tmdb};
                });
                out[n]={season_number:n,name:'Сезон '+n,episodes:eps};
                next();
            });
        }
        next();
    }
    function loader(key,home) {
        return function (done) {
            list({url:key},function (row) {
                if (home) row.title=NAME+' · '+row.title;
                done(row);
            },function () { done(null); });
        };
    }
    function category(p,ok,fail) {
        // Keep the personal rows on the main screen. This tab has its own feed.
        var keys=['hot','audio','fresh','soon','KR','CN','JP','TH','TW','dragon','jtbc','sbs','netflix','disney'];
        var parts=keys.map(function (key) { return loader(key,false); });
        function next(ready,empty) { L.Api.partNext(parts,4,ready,empty || function () { ready([]); }); }
        next(ok,fail);
        return next;
    }
    function search(p,done) {
        if (!p.query) return done([]);
        list({query:p.query},function (r) { done(r.results.length ? [r] : []); },function () { done([]); });
    }
    function discovery() {
        return {title:NAME,params:{save:true},search:search,onCancel:function () {},
            onSelect:function (p,close) {
                if (close) close();
                L.Activity.push({component:'full',method:'tv',source:'tmdb',card:p.element,id:p.element.id,url:''});
            },
            onMore:function (p,close) {
                if (close) close();
                L.Activity.push({component:'category_full',title:NAME,url:'search',source:ID,page:1,query:p.query});
            }};
    }
    function open() {
        L.Activity.push({component:'category',source:ID,title:NAME,url:'',page:1});
    }
    function menu(body) {
        var root;
        try { root=body && body.find ? body : L.Menu.render(); } catch (e) { return; }
        if (!root || !root.find || child() || root.find('[data-action="'+ID+'"]').length) return;
        var button=L.Menu.addButton(icon,NAME,open);
        if (button && button.attr) button.attr('data-action',ID);
    }
    var pref='dorama_ua_layout_home';
    function layout() {
        var stored=S.get(pref, {}) || {};
        var all=Object.keys(groups), order=[];
        var initial=['audio','hot','soon'];
        (Array.isArray(stored.order) ? stored.order : initial).concat(all).forEach(function (key) {
            if (all.indexOf(key)>=0 && order.indexOf(key)<0) order.push(key);
        });
        var visible=Array.isArray(stored.visible) ? stored.visible : initial;
        return {order:order,visible:order.filter(function (k) { return visible.indexOf(k)>=0; })};
    }
    function manage(title) {
        L.SettingsApi.addParam({component:ID,param:{name:pref+'_edit',type:'button'},field:{name:title,
            description:'Видимість і порядок на головній КіноБази. Після змін перезапустіть Lampa.'},onChange:function () {
            var prev=L.Controller.enabled().name, state=layout();
            function back() { L.Controller.toggle(prev); }
            function save(key) {
                S.set(pref,state);
                state=layout();
                var kb=L.Api.sources.kbua_channels;
                if (kb && kb.refreshDorama && L.ContentRows && L.ContentRows.remove && !L.ContentRows.attach) kb.refreshDorama();
                show(key);
            }
            function show(selected) {
                var items=state.order.map(function (key) {
                    var n=state.visible.indexOf(key);
                    return {key:key,title:groups[key],subtitle:n>=0 ? 'Увімкнено · '+(n+1) : 'Вимкнено',selected:key===selected};
                });
                items.push({title:'Відновити початковий порядок і видимість'});
                L.Select.show({title:title,items:items,onBack:back,onSelect:function (item) {
                    var key=item.key, n=state.visible.indexOf(key), actions=[];
                    if (!key) {
                        L.Select.show({title:'Відновити налаштування?',items:[{title:'Скасувати'},{title:'Відновити',reset:true}],
                            onBack:function () { show(); },onSelect:function (x) {
                                if (!x.reset) return show();
                                state={}; save();
                            }});
                        return;
                    }
                    actions.push({title:n<0 ? 'Увімкнути' : 'Вимкнути'});
                    if (n>0) actions.push({title:'↑ Вище',move:-1});
                    if (n>=0 && n<state.visible.length-1) actions.push({title:'↓ Нижче',move:1});
                    L.Select.show({title:groups[key],items:actions,onBack:function () { show(key); },onSelect:function (a) {
                        if (a.move) {
                            var other=state.visible[n+a.move], at=state.order.indexOf(other);
                            state.order[state.order.indexOf(key)]=other;
                            state.order[at]=key;
                        } else if (n<0) {
                            state.visible.push(key);
                            S.set('content_rows_dorama_ua_'+key,true);
                        } else state.visible.splice(n,1);
                        save(key);
                    }});
                }});
            }
            show();
        }});
    }
    function init(attempt) {
        L=w.Lampa;
        if (!L || !L.Api || !L.Api.sources || !L.Api.sources.tmdb || !L.Menu || !L.Listener || !L.Storage) {
            if (attempt<80) return setTimeout(function () { init(attempt+1); },250);
            delete w.__doramaUA;
            return;
        }
        if (L.Api.sources[ID]) return;
        T=L.Api.sources.tmdb; S=L.Storage; F=L.Favorite;
        L.Api.sources[ID]={category:category,main:category,list:list,search:search,discovery:discovery,
            full:full,seasons:seasons,clear:clear,person:T.person};
        L.Api.sources[ID].homeLayout=layout;
        L.Api.sources[ID].channels=groups;
        L.Api.sources[ID].channel=loader;
        var kb=L.Api.sources.kbua_channels;
        if (kb && kb.connectDorama) kb.connectDorama(L.Api.sources[ID]);
        if (L.SettingsApi) {
            L.SettingsApi.addComponent({component:ID,name:NAME,icon:icon,before:'interface'});
            L.SettingsApi.addParam({component:ID,param:{name:ID+'_catalog',type:'select',default:'auto',
                values:{auto:'Автоматично',kb:'КіноБаза',tmdb:'TMDB'}},field:{name:'Джерело добірок за країнами',
                description:'Автоматично слідує за КіноБазою або використовує TMDB. Озвучку перевіряє Кінобаза.'}});
            if (L.Select) manage('Канали Dorama UA');
            L.SettingsApi.addParam({component:ID,param:{name:ID+'_open',type:'button'},field:{name:'Відкрити канали Dorama UA'},onChange:open});
        }
        L.Listener.follow('activity',function (e) {
            if (e.type==='destroy' && e.object) stopOpening(e.object);
        });
        L.Listener.follow('menu',function (e) { if (e.type==='start') menu(e.body); });
        if (w.appready) menu(); else L.Listener.follow('app',function (e) { if (e.type==='ready') menu(); });
        w.__doramaUA='1.1.0';
    }
    init(0);
})(window);
