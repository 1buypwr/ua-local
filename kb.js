// КіноБаза • Канали 1.1.1 — Lampa 3.x / Siaivo
(function (w) {
    'use strict';
    if (w.__kbuaChannels) return;
    w.__kbuaChannels = 'starting';
    var ID = 'kbua_channels', NAME = 'КіноБаза', API = 'https://kinobazaua.com/api/v1/titles';
    var L, S, R, tmdb, registered = [], pending = {}, cache = {};
    var channels = [
        ['movies', 'Популярні фільми за тиждень', '31&type=1'],
        ['series', 'Популярні серіали за тиждень', '31&type=2'],
        ['cinema', 'Сьогодні в кіно', '1'],
        ['soon', 'Незабаром у кіно', '2'],
        ['home', 'Для перегляду вдома', '5'],
        ['best_movies', 'Найкращі фільми', '20'],
        ['best_series', 'Найкращі серіали', '4']
    ].map(function (a, i) {
        return {name: ID + '_' + a[0], label: a[1], title: NAME + ' · ' + a[1],
            query: a[2], index: 2 + i * 2};
    });

    [
        ['netflix','Netflix'], ['megogo','MEGOGO'], ['sweettv','SWEET.TV','sweet'],
        ['prime','Prime Video','primevideo'], ['rakuten','Rakuten TV'], ['itunes','iTunes'],
        ['playmarket','Google Play'], ['takflix','Takflix']
    ].forEach(function (a) {
        channels.push({name:ID+'_'+a[0], label:a[1], title:a[1], platform:a[0],
            audio:(a[2] || a[0])+'_audio=1', index:2 + channels.length * 2});
    });

    // Native Android can read the filtered website in its original ordering.
    // Extract only text, IDs and trusted poster URLs, never insert remote HTML.
    function grid(html, ch, page) {
        if (typeof html !== 'string' || html.length > 1600000) return null;
        var active = html.match(/<a[^>]*class="[^"]*\bactive\b[^"]*"[^>]*>/gi) || [];
        if (!active.some(function (a) { return a.indexOf('/online/'+ch.platform+'?'+ch.audio+'"') >= 0; })) return null;
        var data = [], pages = page;
        html.replace(/class="page-link"[^>]*[?;]page=(\d+)/g, function (_, n) { pages = Math.max(pages, +n); });
        html.split(/itemscope itemtype="https?:\/\/schema.org\/(?:Movie|TVSeries)"/).slice(1).forEach(function (part) {
            var block = part.slice(0, 16000);
            var link = block.match(/href="\/titles\/([\w-]+)"/);
            var id = block.match(/data-id="(\d+)"/);
            var title = block.match(/itemprop="name">([^<]+)</);
            var year = block.match(/<small[^>]*>\((\d{4})/);
            var img = block.match(/src="(https:\/\/(?:i|img)\.kinobazaua\.com\/[\w./-]+)"/);
            if (!link || !id || !title) return;
            var text = document.createElement('textarea');
            text.innerHTML = title[1];
            data.push({id:+id[1], slug:link[1], name_uk:text.value.replace(/[<>]/g,''),
                year:year ? +year[1] : 0, image:img && img[1]});
        });
        return data.length ? {data:data, total:(pages-1)*30+(page === pages ? data.length : 30)} : null;
    }
    function platform(ch, page, done) {
        function api(callback) {
            // The API ignores primevideo_audio. Never show the unfiltered catalogue.
            if (ch.platform === 'prime') return callback(null);
            get('?'+ch.audio+'&page='+page, function (json) {
                if (!json || +json.total > 50000) return callback(null);
                callback(copy(json, {data:json.data.filter(function (d) { return d && !+d.has_only_subtitles; })}));
            });
        }
        if (!(w.AndroidJS && w.AndroidJS.httpReq && L.Android && L.Android.httpReq)) return api(done);
        var key = '/online/'+ch.platform+'?'+ch.audio+'&display=grid&page='+page;
        var saved = cache[key];
        if (saved && saved.until > Date.now()) return done(saved.data);
        if (pending[key]) return pending[key].callbacks.push(done);
        var task = pending[key] = {callbacks:[done]};
        function deliver(data) {
            if (pending[key] !== task) return;
            delete pending[key];
            task.callbacks.forEach(function (cb) { cb(data); });
        }
        task.cancel = function () { clearTimeout(task.timer); delete pending[key]; };
        function receive(html) {
            if (pending[key] !== task || task.finished) return;
            task.finished = true;
            clearTimeout(task.timer);
            var data = grid(html, ch, page);
            if (!data) {
                if (saved) return deliver(saved.data);
                return api(deliver);
            }
            remember(key, data);
            deliver(data);
        }
        task.timer = setTimeout(receive, 9000);
        try {
            L.Android.httpReq({url:'https://kinobazaua.com'+key, type:'GET', dataType:'text', timeout:8000},
                {complite:receive, error:function () { receive(); }});
        } catch (e) { receive(); }
    }
    function remember(key, data) {
        var keys = Object.keys(cache);
        if (keys.length >= 36) delete cache[keys[0]];
        cache[key] = {data:data, until:Date.now()+900000};
    }

    function notify(text) { if (L.Noty) L.Noty.show(text); }
    function copy(a, b) {
        var result = {};
        [a, b].forEach(function (obj) {
            Object.keys(obj || {}).forEach(function (key) { result[key] = obj[key]; });
        });
        return result;
    }
    // Share in-flight GETs, cache only validated JSON, never store account data.
    function get(path, done, onCancel) {
        var hit = cache[path];
        if (hit && hit.until > Date.now()) return done(hit.data);
        if (pending[path]) {
            if (onCancel) pending[path].cancelled.push(onCancel);
            return pending[path].callbacks.push(done);
        }
        var xhr, task = {callbacks: [done], cancelled:onCancel?[onCancel]:[]};
        var detail = /^\/[\w-]+$/.test(path);
        pending[path] = task;
        function parse(value) {
            var data = value;
            if (typeof data === 'string') {
                try { data = JSON.parse(data); } catch (ignore) { return null; }
            }
            if (!data) return null;
            if (!detail) return Array.isArray(data.data) ? data : null;
            return +data.id > 0 && (!data.slug || '/'+data.slug === path) ? data : null;
        }
        function finish(data) {
            if (pending[path] !== task) return;
            delete pending[path];
            clearTimeout(task.timer);
            clearTimeout(task.nativeTimer);
            if (xhr) xhr.onload = xhr.onerror = xhr.onabort = xhr.ontimeout = null;
            if (data) {
                remember(path, data);
            } else if (hit) data = hit.data;
            task.callbacks.forEach(function (fn) { fn(data); });
        }
        task.cancel = function () {
            task.callbacks = [];
            finish(null);
            if (xhr) xhr.abort();
            task.cancelled.forEach(function (fn) { fn(''); });
        };
        function web() {
            if (pending[path] !== task || xhr) return;
            clearTimeout(task.nativeTimer);
            try {
                xhr = new XMLHttpRequest();
                xhr.onload = function () { finish(xhr.status === 200 ? parse(xhr.responseText) : null); };
                xhr.ontimeout = xhr.onerror = xhr.onabort = function () { finish(null); };
                xhr.open('GET', API + path, true);
                xhr.timeout = 10000;
                xhr.send();
            } catch (e) { finish(null); }
        }
        // The public list permits CORS but individual titles may not. Use
        // Lampa's Android transport for these GETs, with one shared deadline.
        task.timer = setTimeout(function () { finish(null); if (xhr) xhr.abort(); }, 11000);
        if (!detail || !w.AndroidJS || !w.AndroidJS.httpReq || !L.Android || !L.Android.httpReq) return web();
        task.nativeTimer = setTimeout(web, 7500);
        try {
            L.Android.httpReq({url:API+path, type:'GET', dataType:'json', timeout:7000}, {
                complite:function (value) {
                    if (pending[path] !== task || xhr) return;
                    var data = parse(value);
                    if (data) finish(data); else web();
                },
                error:web
            });
        } catch (e) { web(); }
    }
    function clear() {
        Object.keys(pending).forEach(function (key) { pending[key].cancel(); });
        stopOpening();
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
    // The list endpoint often supplies only a poster. Keep real frames ahead of
    // the poster even when a subsequent TMDB response has empty artwork fields.
    function artUrl(path, size) {
        if (!path || typeof path !== 'string') return '';
        if (/^https?:\/\//i.test(path)) return path;
        if (!/^\/?[\w.-]+$/.test(path)) return '';
        var file='t/p/'+size+'/'+path.replace(/^\//,'');
        return L.TMDB && L.TMDB.image ? L.TMDB.image(file) : 'https://image.tmdb.org/'+file;
    }
    function artwork(m, d, prev) {
        d=d || {}; prev=prev || {};
        var art=tmdbArt(), primary=[m.backdrop_path,d.backdrop_tmdb,prev.backdrop_path];
        var cover=m.poster_path || d.poster_tmdb || prev.poster_path;
        var direct=primary.find(function(p){return typeof p==='string' && /^https?:\/\//i.test(p);});
        var paths=art.paths(primary,m.images && m.images.backdrops,cover);
        if (paths.length<3) paths=art.paths(paths,d.images,cover);
        if (paths.length<3) paths=art.paths(paths,prev.kb_frames,cover);
        m.backdrop_path=paths.shift() || '';
        if (paths.length) m.kb_frames=paths;
        else delete m.kb_frames;
        if (!m.poster_path) m.poster_path=d.poster_tmdb || prev.poster_path || '';
        if (!m.poster && prev.poster) m.poster=prev.poster;
        m.background_image=artUrl(m.backdrop_path,'w1280') || direct || m.background_image || prev.background_image ||
            artUrl(m.poster_path,'w500') || artUrl(m.poster || m.img || prev.img,'w500');
        return m;
    }
    function nativeArt(e) {
        var m=e && e.data && e.data.movie;
        if (!m || !m.kinobaza_id || m.adult || !/^(complite|complete)$/.test(e.type)) return;
        var activity=e.object && e.object.activity;
        var body=e.body || (activity && activity.render && activity.render());
        var root=body && (body[0] || body);
        var img=root && root.querySelector && root.querySelector('img.full-start__background');
        if (!img || img.__kbArt===m) return;
        img.__kbArt=m;
        if (w.innerWidth>790) {
            img.style.left=img.style.top='0';
            img.style.width=img.style.height='100%';
            img.style.objectFit='cover';
            img.style.objectPosition='center 38%';
        }
        var alternatives=(m.kb_frames || []).map(function (path) { return artUrl(path,'w1280'); });
        alternatives.push(artUrl(m.poster_path,'w500'),artUrl(m.poster || m.img,'w500'));
        var initial=img.src;
        function fit() {
            if (w.innerWidth>790) {
                var portrait=img.naturalHeight>img.naturalWidth;
                img.style.objectFit=portrait?'contain':'cover';
                img.style.objectPosition=portrait?'94% center':'center 38%';
            }
        }
        img.addEventListener('load',fit);
        // Avoid Lampa's broken-image icon being enlarged to the size of a TV.
        img.onerror=function () {
            while (alternatives.length) {
                var url=alternatives.shift();
                if (url && url!==initial && url!==img.src) { img.src=url; return; }
            }
            img.onerror=null;
            img.style.display='none';
        };
        if (img.complete) {
            if (!img.naturalWidth || /img_broken\.svg/.test(initial)) img.onerror();
            else fit();
        }
        if (!m.backdrop_path) tmdbArt().upgrade(img,m,getBackdrop);
    }
    function imdbId(value) {
        var digits = String(value || '').replace(/^tt/i, '');
        if (!/^\d{1,10}$/.test(digits) || !+digits) return '';
        return 'tt' + (digits.length < 7 ? ('0000000' + digits).slice(-7) : digits);
    }
    function card(d, forceTV) {
        var tv = +d.type_tmdb === 2 || (+d.type_tmdb !== 1 && (forceTV || +d.number_of_episodes > 0 || +d.number_of_seasons > 0));
        var title = d.name_uk || d.name_en || d.name_original || d.slug;
        var date = d.released_en || d.released_ua || String(d.year || '');
        var c = {id: 'kb_' + d.id, source: ID, kinobaza_id: +d.id, slug: d.slug,
            method: tv ? 'tv' : 'movie', title: title, original_title: d.name_original || d.name_en || title,
            year: d.year, poster_path: d.poster_tmdb || '', backdrop_path: d.backdrop_tmdb || '',
            vote_average: (+d.rating || +d.imdb_rating || 0) / 10, overview: d.plot_uk || d.plot_en || ''};
        if (d.image) c.img = c.poster = d.image;
        if (!c.poster_path && d.poster_kinobaza) c.img = c.poster = 'https://i.kinobazaua.com/w300/' + d.poster_kinobaza;
        if (tv) {
            c.name = title;
            c.original_name = c.original_title;
            c.first_air_date = date;
            c.number_of_seasons = +d.number_of_seasons || 0;
            c.number_of_episodes = +d.number_of_episodes || 0;
        } else c.release_date = date;
        if (d.imdb_id) c.imdb_id = imdbId(d.imdb_id);
        if (+d.themoviedb_id > 0) {
            c.id = c.tmdb_id = c.themoviedb_id = +d.themoviedb_id;
            c.source = 'tmdb';
        }
        var hit=cache['/'+d.slug];
        return artwork(c,hit && hit.until>Date.now() && +hit.data.id===+d.id ? hit.data : d);
    }
    function isTV(ch) { return ch.query === '4' || ch.query === '31&type=2'; }
    function decode(q) { try { return decodeURIComponent(q); } catch (e) { return q; } }
    function list(p, ok, fail) {
        var query = p.query ? String(decode(p.query)).trim() : '';
        var genre = parseInt(p.genres, 10);
        if (/^mult(movie|tv)$/.test(p.url)) genre = 12;
        var ch = channels.filter(function (x) { return x.name === p.url; })[0];
        if (!ch) ch = channels[/tv$/.test(p.url || p.method || '') ? 1 : 0];
        var filter = query ? 'q=' + encodeURIComponent(query) : 'list_type=' + ch.query +
            (genre > 0 && genre < 100 ? '&genres%5B%5D=' + genre : '');
        var page = Math.max(1, parseInt(p.page, 10) || 1);
        function render(json) {
            if (!json) return fail();
            var seen = {};
            var results = json.data.filter(function (d) {
                if (!d || !d.slug || !(+d.id > 0) || seen[d.id]) return false;
                seen[d.id] = true;
                return true;
            }).map(function (d) {
                return card(d, !query && isTV(ch));
            });
            rememberCards(results);
            var pages = Math.ceil((+json.total || results.length) / (json.per_page || 30));
            ok({title: query ? NAME : ch.title, url: query ? 'search' : ch.name, query: p.query, source: ID, results: results, page: page,
                total_results: +json.total || results.length, total_pages: Math.max(page, pages), more: pages > page});
        }
        if (!query && ch.platform) return platform(ch, page, render);
        get('?' + filter + '&page=' + page, render);
    }

    // Resolve by the Kinobaza record, never by a fuzzy search or shared numeric ID.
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
            var tm = +c.themoviedb_id || (old.slug === c.slug && old.type === type ? +old.tm : 0) || 0;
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
        var type = c.method || c.media_type || (c.name ? 'tv' : '');
        if (ref.slug === item.slug && (!type || type === ref.type)) {
            if (!type && ref.type) item.method = ref.type;
            if (+ref.tm > 0 && !c.tmdb_id && !c.themoviedb_id) item.tmdb_id = item.themoviedb_id = +ref.tm;
        }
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
        if (!Array.isArray(m.genres) || !m.genres.length) m.genres = labels(d.genres, 'title');
        if (!Array.isArray(m.production_countries) || !m.production_countries.length) m.production_countries = labels(d.countries, 'title');
        if (!m.runtime && +d.runtime > 0) m.runtime = +d.runtime;
        if (!m.overview) m.overview = d.plot_uk || d.plot_en || '';
        if (!m.imdb_id && d.imdb_id) m.imdb_id = imdbId(d.imdb_id);
        // KB person IDs are not TMDB person IDs. Keep a text-only fallback for Skin.
        if (Array.isArray(d.actors) && !child()) {
            m.kb_cast = d.actors.map(function (a) { return a && (a.name_uk || a.name_en); }).filter(Boolean).slice(0,3);
        }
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

    // Outside Android a list entry can be all the browser is allowed to read.
    // Recover a full card only from a unique external ID or the same original
    // title AND TMDB poster. A release year alone cannot identify a remake.
    function recoverTitle(c, job, done) {
        var kind = c.method, imdb = imdbId(c.imdb_id), original = String(c.original_name || c.original_title || '').trim();
        if (!tmdb.get || c.adult || child() || !/^(tv|movie)$/.test(kind)) return done();
        if (!imdb && (!original || !/^\/[\w-]+\.(jpg|jpeg|png|webp)$/i.test(c.poster_path || ''))) return done();
        var path = imdb ? 'find/' + imdb : 'search/' + kind;
        var params = imdb ? {filter:{external_source:'imdb_id'}} : {langs:'uk-UA',query:encodeURIComponent(original)};
        var finished = false;
        function receive(data) {
            if (finished || !job.active()) return;
            finished = true;
            clearTimeout(job.timer);
            var rows = data && data[imdb ? kind+'_results' : 'results'];
            var matches = Array.isArray(rows) && rows.filter(function (r) {
                if (!r || r.adult || !Number.isSafeInteger(+r.id) || +r.id <= 0 || r.media_type && r.media_type !== kind) return false;
                if (imdb) return !r.imdb_id || imdbId(r.imdb_id) === imdb;
                var title = String(r.original_name || r.original_title || '').trim().toLowerCase();
                return r.poster_path === c.poster_path && title === original.toLowerCase();
            });
            done(matches && matches.length === 1 ? matches[0] : null);
        }
        job.timer = setTimeout(receive, 5000);
        try { tmdb.get(path,params,receive,function () { receive(); }); }
        catch (e) { if (finished) throw e; receive(); }
    }
    function loadFull(p, ok, fail, job) {
        var original = restoreCard(p.card || p.movie || p);
        var slug = original.slug || p.slug;
        if (!slug && +p.id > 0 && tmdb.full) return tmdb.full(copy(p, {source:'tmdb'}), ok, fail);
        if (!slug && original.kinobaza_id && (original.original_name || original.original_title || original.title)) {
            var title = original.original_name || original.original_title || original.title;
            return get('?q=' + encodeURIComponent(title) + '&page=1', function (json) {
                if (!job.active()) return;
                var match = (json && json.data || []).find(function (r) { return +r.id === original.kinobaza_id; });
                if (match && /^[\w-]+$/.test(match.slug || '')) return get('/' + match.slug, details);
                details(null);
            });
        }
        if (!slug || !/^[\w-]+$/.test(slug)) return fail();
        get('/' + encodeURIComponent(slug), details);
        function details(d) {
            if (!job.active()) return;
            var expected = original.kinobaza_id || String(p.id || '').replace(/^kb_/, '');
            if (d && +expected && +d.id !== +expected) return fail();
            if (!d && !original.title && !original.name) return fail();
            var c = readyMovie(d ? card(d, original.method === 'tv' || !!original.name) : original, d);
            artwork(c,d,original);
            if (d) rememberCards([c]);
            if (+c.themoviedb_id > 0 || +c.tmdb_id > 0) return enrich(+(c.themoviedb_id || c.tmdb_id));
            if (!d || c.imdb_id) return recoverTitle(c,job,function (row) {
                if (!row) return fallback();
                artwork(c, {backdrop_tmdb:row.backdrop_path});
                if (!c.overview) c.overview = row.overview || '';
                enrich(+row.id);
            });
            fallback();
            function fallback() {
                ok({movie:c, persons:{cast:[], crew:[]}, videos:{results:[]}, simular:{results:[]},
                    recomend:{results:[]}, collection:{results:[]}, reactions:{result:[]}, episodes:null, discuss:null});
            }
            function finish(data) {
                if (!job.active()) return;
                if (!data || !data.movie || +data.movie.id !== c.id ||
                    data.movie.media_type && data.movie.media_type !== c.method ||
                    c.imdb_id && data.movie.imdb_id && imdbId(c.imdb_id) !== imdbId(data.movie.imdb_id)) return fallback();
                var m = copy(data.movie, {source:'tmdb', kinobaza_id:c.kinobaza_id, slug:c.slug,
                    tmdb_id:c.id, themoviedb_id:c.id, method:c.method});
                if (d && d.name_uk) {
                    m.title = d.name_uk;
                    if (c.method === 'tv') m.name = d.name_uk;
                }
                if (!m.title && !m.name) m.title = c.title;
                if (!m.original_title && !m.original_name) m.original_title = c.original_title;
                if (c.method === 'tv') m.first_air_date = m.first_air_date || c.first_air_date;
                else m.release_date = m.release_date || c.release_date;
                m.overview = d && d.plot_uk || m.overview || c.overview;
                artwork(m,d,c);
                ok(copy(data, {movie:readyMovie(m,d)}));
            }
            function enrich(id) {
                c.id = c.tmdb_id = c.themoviedb_id = id;
                c.source = 'tmdb';
                if (!tmdb.full) return fallback();
                job.timer = setTimeout(fallback, 11000);
                try { tmdb.full(copy(p, {id:id, method:c.method, source:'tmdb', card:c}), finish, fallback); }
                catch (e) { if (job.active()) fallback(); else throw e; }
            }
        }
    }
    function seasons(c, from, ok) {
        if (c.themoviedb_id && tmdb.seasons) return tmdb.seasons(c, from, ok);
        var out = {}, queue = from.slice();
        function next() {
            if (!queue.length || !c.slug) return ok(out);
            var n = +queue.shift();
            get('/' + encodeURIComponent(c.slug) + '/episodes?season=' + n, function (data) {
                var episodes = (data && data.data || []).filter(function (e) {
                    return +e.season === n && +e.episode > 0;
                }).map(function (e) {
                    var date = new Date(+e.release_date * 1000);
                    return {id:e.id, season_number:n, episode_number:+e.episode, name:e.title, overview:e.body,
                        still_path:e.poster_tmdb, air_date:e.release_date && isFinite(+date) ? date.toISOString().slice(0,10) : ''};
                });
                out[n] = {season_number:n, name:'Сезон ' + n, episodes:episodes};
                next();
            });
        }
        next();
    }
    function categoryRows(url) {
        var tv = /tv$/.test(url);
        return channels.filter(function (ch) { return !ch.platform && isTV(ch) === tv; });
    }
    function loader(ch, genre) {
        return function (next) {
            list({url:ch.name, genres:genre}, next, function () { next(null); });
        };
    }
    function child() { return L.Account && L.Account.Permit && L.Account.Permit.child; }
    function feed(screen, p, ok, fail) {
        if (child()) return tmdb[screen](copy(p, {source:'tmdb'}), ok, fail);
        var parts = [];
        if (screen === 'category') {
            var genre = /^mult/.test(p.url) ? 12 : p.genres;
            categoryRows(p.url).forEach(function (ch) { parts.push(loader(ch, genre)); });
        }
        // Let the core order, hide and tag all rows (including Sync) exactly once.
        R.call(screen, p, parts);
        parts.forEach(function (task, i) {
            var run = function (next) {
                function deliver(row) {
                    if (row && row.results && row.watches) {
                        row = copy(row, {results:row.results.map(function (item) {
                            return copy(item, {source:'tmdb'});
                        })});
                    }
                    next(row);
                }
                if (typeof task === 'function') task(deliver);
                else deliver(task);
            };
            run.row_name = task && task.row_name;
            run.row_title = task && task.row_title;
            parts[i] = run;
        });
        function next(done, empty) {
            L.Api.partNext(parts, 3, done, empty || function () { done([]); });
        }
        next(ok, fail);
        return next;
    }
    function search(p, done) {
        if (!p.query || child()) return done([]);
        list({query:p.query}, function (row) {
            done(row.results.length ? [row] : []);
        }, function () { done([]); });
    }
    function discovery() {
        return {title:NAME, params:{save:true}, search:search, onCancel:function () {},
            onSelect:function (p, close) {
                var c = p.element;
                if (close) close();
                L.Activity.push({component:'full', source:c.source, id:c.id, card:c, method:c.method, url:''});
            },
            onMore:function (p, close) {
                if (close) close();
                L.Activity.push({component:'category_full', source:ID, url:'search', title:NAME,
                    page:1, query:encodeURIComponent(decode(p.query || ''))});
            }};
    }
    // Prefer the verified TMDB link on saved cards. A numeric KB ID is never
    // interchangeable with a TMDB ID, even when both happen to be equal.
    function getBackdrop(c, done) {
        if (!c || c.adult || child()) return done('');
        var item=restoreCard(c), art=tmdbArt();
        if (!item.kinobaza_id) return done('');
        var id=+(item.tmdb_id || item.themoviedb_id), type=item.method || item.media_type;
        var slug=/^[\w-]+$/.test(item.slug || '') ? item.slug : '';
        var details=slug && cache['/'+slug];
        if (details && details.until>Date.now() && +details.data.id===+item.kinobaza_id) return use(details.data);
        if (id>0 && /^(movie|tv)$/.test(type) && tmdb.get) {
            return art.resolve(type,id,function(path,rest) {
                if (path || !slug) return done(path,rest);
                // A verified ID can outlive a failed TMDB connection. KB may
                // still have its own cached list of image paths for this title.
                get('/'+slug,use,done);
            });
        }
        if (!slug) return byImdb(item.imdb_id,type);
        get('/'+slug,use,done);
        function byImdb(value,kind) {
            var imdb=imdbId(value);
            if (!tmdb.get || !imdb || !/^(movie|tv)$/.test(kind)) return done('');
            art.once('find/'+kind+'/'+imdb,function(request,finish) {
                request('find/'+imdb,{filter:{external_source:'imdb_id'}},function(data) {
                    var matches=data && data[kind+'_results'];
                    if (!Array.isArray(matches) || matches.length!==1) return finish([]);
                    var row=matches[0];
                    if (!row || row.adult || (row.media_type && row.media_type!==kind)) return finish([]);
                    var list=art.paths([row.backdrop_path],null,row.poster_path);
                    if (list.length) return finish(list);
                    art.resolve(kind,+row.id,function(path,rest){finish(path?[path].concat(rest):[]);});
                });
            },done);
        }
        function use(d) {
            if (!d) return byImdb(item.imdb_id,type);
            if (d.adult || +d.id!==+item.kinobaza_id) return done('');
            var m=artwork({},d);
            if (m.backdrop_path) return done(m.backdrop_path,m.kb_frames || []);
            var kind=+d.type_tmdb===2?'tv':+d.type_tmdb===1?'movie':type;
            if (!/^(tv|movie)$/.test(kind)) return done('');
            var verified=+d.themoviedb_id || (kind===type && id);
            if (verified>0) return art.resolve(kind,verified,done);
            byImdb(d.imdb_id || item.imdb_id,kind);
        }
    }
    function source() {
        var genres = ['Бойовик','Пригоди','Фентезі','Жахи','Трилер','Комедія','Драма','Біографія',
            'Історичний','Кримінальний','Мелодрама','Мультфільм','Сімейний'];
        return {main:feed.bind(null, 'main'), category:feed.bind(null, 'category'),
            list:list, full:full, seasons:seasons, getBackdrop:getBackdrop, clear:clear, search:search, discovery:discovery,
            person:tmdb.person, collections:tmdb.collections,
            menu:function (p, done) {
                done(genres.map(function (title, i) { return {title:title, id:i+1}; }));
            },
            menuCategory:function (p, done) {
                done(categoryRows(p.action).map(function (ch) {
                    return {title:ch.label, url:ch.name, source:ID};
                }));
            }};
    }

    function enabled(ch) {
        var value = S.get('content_rows_' + ch.name, true);
        return value !== false && value !== 'false' && value !== 0;
    }
    function register() {
        registered.forEach(function (row) { R.remove(row); });
        registered = [];
        channels.forEach(function (ch) {
            var row = {screen:['main'], name:ch.name, title:ch.title, index:ch.index,
                call:function (p) {
                    if (p && p.component && p.component!=='main') return [];
                    if (p && p.source && !/^(tmdb|cub|kbua_channels)$/.test(p.source)) return [];
                    return !child() && enabled(ch) ? loader(ch) : [];
                }};
            registered.push(row);
            R.add(row);
        });
    }
    var installed=[], dorama, groups;
    function connectDorama(provider) {
        if (!provider || dorama || !provider.channels || !provider.channel || !provider.homeLayout) return;
        dorama=provider;
        groups=dorama.channels;
        homeRows();
        L.Api.sources[ID].refreshDorama=homeRows;
    }
    function homeRows() {
        var R=L.ContentRows;
        if (!R || !R.add) return;
        installed.forEach(function (r) { R.remove(r); });
        installed=[];
        dorama.homeLayout().visible.forEach(function (key,i) {
            var row={name:'dorama_ua_'+key,title:'Dorama UA · '+groups[key],index:5+i*4,screen:['main'],
                call:function (params) {
                    var target=params && params.source || (S.field && S.field('source'));
                    return target!==ID || params && params.component && params.component!=='main' || child() || !enabled(row) ? [] : dorama.channel(key,true);
                }};
            installed.push(row);
            R.add(row);
        });
    }
    function settings(nativeOrder) {
        var A = L.SettingsApi;
        if (!A || !L.Select) return;
        A.addComponent({component:ID, name:NAME, before:'interface',
            icon:'<svg viewBox="0 0 32 32"><path fill="currentColor" d="M2 3h28v26H2zM6 7v4h20V7zm0 7v4h20v-4zm0 7v4h20v-4z" fill-rule="evenodd"/></svg>'});
        function button(key, title, desc, open) {
            A.addParam({component:ID, param:{name:ID+'_'+key, type:'button'},
                field:{name:title, description:desc}, onChange:function () {
                    var prev = L.Controller.enabled().name;
                    open(function () { L.Controller.toggle(prev); });
                }});
        }
        button('source','Основне джерело','Виберіть «КіноБаза» для головної, фільмів та серіалів.',function (back) {
            var choices = L.Params.values.source;
            L.Select.show({title:'Основне джерело', items:Object.keys(choices).map(function (key) {
                return {title:choices[key], key:key, selected:S.field('source') === key};
            }), onBack:back, onSelect:function (item) {
                S.set('source', item.key);
                back();
                notify('Відкрийте головну заново · ' + item.title);
            }});
        });
        if (nativeOrder) return;
        button('edit','Канали на головній','Пересувайте або вимикайте рядки. Після змін відкрийте головну заново.',function (back) {
            function edit(selected) {
                L.Select.show({title:NAME + ' · Канали', items:channels.map(function (ch, i) {
                    return {title:ch.label, subtitle:enabled(ch) ? 'Увімкнено' : 'Вимкнено', index:i, selected:ch === selected};
                }), onBack:back, onSelect:function (item) {
                    var i = item.index, ch = channels[i], actions = [{title:enabled(ch) ? 'Вимкнути' : 'Увімкнути'}];
                    if (i > 0) actions.push({title:'↑ Перемістити вище', step:-1});
                    if (i < channels.length - 1) actions.push({title:'↓ Перемістити нижче', step:1});
                    L.Select.show({title:ch.label, items:actions, onBack:function () { edit(ch); },
                        onSelect:function (action) {
                            if (action.step) {
                                var j = i + action.step;
                                channels[i] = channels[j];
                                channels[j] = ch;
                                channels.forEach(function (entry, k) { entry.index = 2 + k * 2; });
                                S.set(ID+'_order', channels.map(function (entry) { return entry.name; }));
                                if (R.remove) register();
                            } else S.set('content_rows_'+ch.name, !enabled(ch));
                            edit(ch);
                        }});
                }});
            }
            edit();
        });
    }
    // Lampa builds navigation titles and the rating label directly from the
    // source ID. Keep the ID stable for history, routing and saved channels.
    function activityLabel(e) {
        if (!e || !e.object) return;
        if (e.type === 'destroy') return stopOpening(e.object);
        if (!/^(init|create|start|archive)$/.test(e.type)) return;
        var obj = e.object;
        if (typeof obj.title !== 'string' || (obj.component || e.component) === 'full') return;
        var title = obj.title.replace(/\bkbua_channels\b/gi, NAME);
        if (title === obj.title) return;
        obj.title = title;
        if ((e.type === 'start' || e.type === 'archive') && L.Head && L.Head.title) L.Head.title(title);
    }
    function ratingLabel(e) {
        if (!e || (e.type !== 'build' && e.type !== 'complite' && e.type !== 'complete')) return;
        var root = e.body, activity = e.object && e.object.activity;
        if (!root && activity && activity.render) root = activity.render();
        if (root && root[0]) root = root[0];
        if (!root || !root.querySelectorAll) return;
        var labels = root.querySelectorAll('.source--name');
        for (var i = 0; i < labels.length; i++) {
            if (labels[i].textContent.trim().toLowerCase() === ID) {
                labels[i].textContent = NAME;
                labels[i].style.textTransform = 'none';
            }
        }
    }
    function start(attempt) {
        L = w.Lampa;
        if (!L || !L.Api || !L.Api.sources || !L.Api.sources.tmdb || !L.ContentRows || !L.Params || !L.Storage) {
            if (attempt < 60) return setTimeout(function () { start(attempt + 1); }, 250);
            delete w.__kbuaChannels;
            return;
        }
        if (L.Api.sources[ID]) return;
        S = L.Storage;
        R = L.ContentRows;
        tmdb = L.Api.sources.tmdb;
        L.Api.sources[ID] = source();
        if (L.Listener && L.Listener.follow) {
            L.Listener.follow('activity', activityLabel);
            L.Listener.follow('full', ratingLabel);
            L.Listener.follow('full', nativeArt);
        }
        var choices = L.Params.values.source || {tmdb:'TMDB'};
        choices[ID] = NAME;
        L.Params.select('source', choices, (L.Params.defaults || {}).source || 'tmdb');
        var nativeOrder = typeof R.named === 'function' && typeof R.attach === 'function';
        var order = S.get(ID+'_order', []);
        if (!nativeOrder && Array.isArray(order) && order.length) {
            channels.forEach(function (ch) {
                var i = order.indexOf(ch.name);
                if (i >= 0) ch.index = 2 + i * 2;
            });
            channels.sort(function (a,b) { return a.index - b.index; });
        }
        register();
        settings(nativeOrder);
        L.Api.sources[ID].connectDorama=connectDorama;
        connectDorama(L.Api.sources.dorama_ua);
        w.__kbuaChannels = '1.1.1';
    }
    start(0);
})(window);
