// Кінобаза • Канали 1.0.0 — Lampa 3.x / Siaivo
(function (w) {
    'use strict';
    if (w.__kbuaChannels) return;
    w.__kbuaChannels = 'starting';
    var ID = 'kbua_channels', API = 'https://kinobazaua.com/api/v1/titles';
    var L, S, R, tmdb, registered = [], pending = {}, cache = {}, jobs = [];
    var channels = [
        ['movies', 'Популярні фільми за тиждень', '31&type=1'],
        ['series', 'Популярні серіали за тиждень', '31&type=2'],
        ['cinema', 'Сьогодні в кіно', '1'],
        ['soon', 'Незабаром у кіно', '2'],
        ['home', 'Для перегляду вдома', '5'],
        ['best_movies', 'Найкращі фільми', '20'],
        ['best_series', 'Найкращі серіали', '4']
    ].map(function (a, i) {
        return {name: ID + '_' + a[0], label: a[1], title: 'Кінобаза · ' + a[1],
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
    function get(path, done) {
        var hit = cache[path];
        if (hit && hit.until > Date.now()) return done(hit.data);
        if (pending[path]) return pending[path].callbacks.push(done);
        var xhr = new XMLHttpRequest(), task = {xhr: xhr, callbacks: [done]};
        pending[path] = task;
        function finish(data) {
            if (pending[path] !== task) return;
            delete pending[path];
            clearTimeout(task.timer);
            xhr.onload = xhr.onerror = xhr.onabort = xhr.ontimeout = null;
            if (data) {
                remember(path, data);
            } else if (hit) data = hit.data;
            task.callbacks.forEach(function (fn) { fn(data); });
        }
        task.cancel = function () {
            task.callbacks = [];
            finish(null);
            xhr.abort();
        };
        task.timer = setTimeout(function () { finish(null); xhr.abort(); }, 11000);
        xhr.onload = function () {
            var data;
            try { if (xhr.status === 200) data = JSON.parse(xhr.responseText); } catch (ignore) {}
            finish(data && (path.charAt(0) === '?' || path.indexOf('/episodes?') > 0 ? Array.isArray(data.data) : +data.id > 0) ? data : null);
        };
        xhr.ontimeout = xhr.onerror = xhr.onabort = function () { finish(null); };
        try {
            xhr.open('GET', API + path, true);
            xhr.timeout = 10000;
            xhr.send();
        } catch (e) { finish(null); }
    }
    function clear() {
        Object.keys(pending).forEach(function (key) { pending[key].cancel(); });
        jobs.slice().forEach(function (cancel) { cancel(); });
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
        if (+d.imdb_id) c.imdb_id = 'tt' + String(d.imdb_id).replace(/^\d{1,6}$/, function (n) { return ('0000000' + n).slice(-7); });
        if (+d.themoviedb_id > 0) {
            c.id = c.tmdb_id = c.themoviedb_id = +d.themoviedb_id;
            c.source = 'tmdb';
        }
        return c;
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
            var pages = Math.ceil((+json.total || results.length) / (json.per_page || 30));
            ok({title: query ? 'Кінобаза UA' : ch.title, url: query ? 'search' : ch.name, query: p.query, source: ID, results: results, page: page,
                total_results: +json.total || results.length, total_pages: Math.max(page, pages), more: pages > page});
        }
        if (!query && ch.platform) return platform(ch, page, render);
        get('?' + filter + '&page=' + page, render);
    }

    // Resolve by the Kinobaza record, never by a fuzzy search or shared numeric ID.
    function full(p, ok, fail) {
        var original = p.card || p.movie || p;
        var slug = original.slug || p.slug;
        if (!slug && +p.id > 0 && tmdb.full) return tmdb.full(copy(p, {source:'tmdb'}), ok, fail);
        if (!slug || !/^[\w-]+$/.test(slug)) return fail();
        get('/' + encodeURIComponent(slug), function (d) {
            var expected = original.kinobaza_id || String(p.id || '').replace(/^kb_/, '');
            if (d && +expected && +d.id !== +expected) return fail();
            if (!d && !original.title) return fail();
            var c = d ? card(d, original.method === 'tv') : copy(original);
            if (d) {
                c.runtime = d.runtime;
                c.genres = (d.genres || []).map(function (g) { return {id:g.id, name:g.title}; });
            }
            function show(data) {
                p.id = c.id;
                p.card = data.movie;
                p.method = c.method;
                p.source = c.source;
                ok(data);
            }
            function fallback() {
                show({movie:c, persons:{cast:[], crew:[]}, videos:{results:[]}, simular:{results:[]},
                    recomend:{results:[]}, collection:{results:[]}, reactions:{result:[]}, episodes:null, discuss:null});
            }
            if (c.source !== 'tmdb' || !tmdb.full) return fallback();
            var active = true, timer = setTimeout(function () { finish(); }, 11000);
            function cancel() {
                if (!active) return;
                active = false;
                clearTimeout(timer);
                jobs.splice(jobs.indexOf(cancel), 1);
            }
            function finish(data) {
                if (!active) return;
                cancel();
                if (!data || !data.movie || +data.movie.id !== c.id) return fallback();
                var m = copy(data.movie, {source:'tmdb', kinobaza_id:c.kinobaza_id, slug:c.slug,
                    tmdb_id:c.id, themoviedb_id:c.id, method:c.method});
                if (d.name_uk) {
                    m.title = d.name_uk;
                    if (c.method === 'tv') m.name = d.name_uk;
                }
                if (d.plot_uk) m.overview = d.plot_uk;
                show(copy(data, {movie:m}));
            }
            jobs.push(cancel);
            try {
                tmdb.full(copy(p, {id:c.id, method:c.method, source:'tmdb', card:c}), finish, function () { finish(); });
            } catch (e) { if (active) finish(); else throw e; }
        });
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
        return {title:'Кінобаза UA', params:{save:true}, search:search, onCancel:function () {},
            onSelect:function (p, close) {
                var c = p.element;
                if (close) close();
                L.Activity.push({component:'full', source:c.source, id:c.id, card:c, method:c.method, url:''});
            },
            onMore:function (p, close) {
                if (close) close();
                L.Activity.push({component:'category_full', source:ID, url:'search', title:'Кінобаза UA',
                    page:1, query:encodeURIComponent(decode(p.query || ''))});
            }};
    }
    function source() {
        var genres = ['Бойовик','Пригоди','Фентезі','Жахи','Трилер','Комедія','Драма','Біографія',
            'Історичний','Кримінальний','Мелодрама','Мультфільм','Сімейний'];
        return {main:feed.bind(null, 'main'), category:feed.bind(null, 'category'),
            list:list, full:full, seasons:seasons, clear:clear, search:search, discovery:discovery,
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
                call:function () { return !child() && enabled(ch) ? loader(ch) : []; }};
            registered.push(row);
            R.add(row);
        });
    }
    function settings(nativeOrder) {
        var A = L.SettingsApi;
        if (!A || !L.Select) return;
        A.addComponent({component:ID, name:'Кінобаза UA', before:'interface',
            icon:'<svg viewBox="0 0 32 32"><path fill="currentColor" d="M2 3h28v26H2zM6 7v4h20V7zm0 7v4h20v-4zm0 7v4h20v-4z" fill-rule="evenodd"/></svg>'});
        function button(key, title, desc, open) {
            A.addParam({component:ID, param:{name:ID+'_'+key, type:'button'},
                field:{name:title, description:desc}, onChange:function () {
                    var prev = L.Controller.enabled().name;
                    open(function () { L.Controller.toggle(prev); });
                }});
        }
        button('source','Основне джерело','Виберіть «Кінобаза UA» для головної, фільмів та серіалів.',function (back) {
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
                L.Select.show({title:'Кінобаза UA · Канали', items:channels.map(function (ch, i) {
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
        var choices = L.Params.values.source || {tmdb:'TMDB'};
        choices[ID] = 'Кінобаза UA';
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
        w.__kbuaChannels = '1.0.0';
    }
    start(0);
})(window);
