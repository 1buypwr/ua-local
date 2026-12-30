/* UA Local 2.3.1 + UAKino 1.1 | Lampa | Local standalone build
 * Derived from https://github.com/1buypwr/ua-local (HAOS 2.3.2 + local card support).
 * Install this file alone, or use the separate add-on with an existing client.
 */
/* UA Local | бібліотека UAKino з наданого uakino.txt */
(function () {
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regeneratorValues(e) { if (null != e) { var t = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], r = 0; if (t) return t.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) return { next: function next() { return e && r >= e.length && (e = void 0), { value: e && e[r++], done: !e }; } }; } throw new TypeError(_typeof(e) + " is not iterable"); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) || !t) return t; var r; if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) { var i = r.call(t, e || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === e ? String : Number)(t); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _regenerator() { var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
(function () {
  if (!Array.from) Array.from = function (src, fn) {
    var out = [];
    if (src && typeof src.length !== 'number' && typeof Symbol !== 'undefined' && src[Symbol.iterator]) {
      var it = src[Symbol.iterator](),
        step;
      while (!(step = it.next()).done) out.push(step.value);
    } else {
      for (var i = 0; src && i < src.length; i++) out.push(src[i]);
    }
    return fn ? out.map(fn) : out;
  };
  if (!String.fromCodePoint) String.fromCodePoint = function (code) {
    if (code <= 0xffff) return String.fromCharCode(code);
    code -= 0x10000;
    return String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff));
  };
  var Map = function (Native) {
    try {
      var t = new Native();
      t.set('a', 1);
      if (typeof t.values === 'function' && typeof t.keys === 'function' && typeof t.forEach === 'function' && Array.from(t.values())[0] === 1) return Native;
    } catch (e) {}
    function list(arr) {
      var i = 0;
      arr.next = function () {
        return i < arr.length ? {
          value: arr[i++],
          done: false
        } : {
          value: undefined,
          done: true
        };
      };
      return arr;
    }
    function M() {
      this._k = [];
      this._v = [];
      this.size = 0;
    }
    M.prototype.indexOf = function (k) {
      for (var i = 0; i < this._k.length; i++) if (this._k[i] === k) return i;
      return -1;
    };
    M.prototype.has = function (k) {
      return this.indexOf(k) >= 0;
    };
    M.prototype.get = function (k) {
      var i = this.indexOf(k);
      return i >= 0 ? this._v[i] : undefined;
    };
    M.prototype.set = function (k, v) {
      var i = this.indexOf(k);
      if (i >= 0) this._v[i] = v;else {
        this._k.push(k);
        this._v.push(v);
        this.size++;
      }
      return this;
    };
    M.prototype['delete'] = function (k) {
      var i = this.indexOf(k);
      if (i < 0) return false;
      this._k.splice(i, 1);
      this._v.splice(i, 1);
      this.size--;
      return true;
    };
    M.prototype.clear = function () {
      this._k = [];
      this._v = [];
      this.size = 0;
    };
    M.prototype.keys = function () {
      return list(this._k.slice());
    };
    M.prototype.values = function () {
      return list(this._v.slice());
    };
    M.prototype.entries = function () {
      var o = [];
      for (var i = 0; i < this._k.length; i++) o.push([this._k[i], this._v[i]]);
      return list(o);
    };
    M.prototype.forEach = function (fn, self) {
      var k = this._k.slice(),
        v = this._v.slice();
      for (var i = 0; i < k.length; i++) fn.call(self, v[i], k[i], this);
    };
    return M;
  }(typeof window.Map === 'function' ? window.Map : function () {
    throw new Error('no Map');
  });
  var URL = function (Native) {
    try {
      if (new Native('https://a.b:81/c?d#e').hostname === 'a.b') return Native;
    } catch (e) {}
    function U(href) {
      var m = String(href).match(/^([a-z][a-z0-9+.-]*:)\/\/([^\/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i);
      if (!m || !m[2]) throw new TypeError('Invalid URL: ' + href);
      this.protocol = m[1].toLowerCase();
      this.host = m[2];
      this.pathname = m[3] || '/';
      this.search = m[4] && m[4] !== '?' ? m[4] : '';
      this.hash = m[5] && m[5] !== '#' ? m[5] : '';
    }
    Object.defineProperty(U.prototype, 'host', {
      get: function get() {
        return this.hostname + (this.port ? ':' + this.port : '');
      },
      set: function set(h) {
        var p = String(h).split(':');
        this.hostname = p[0].toLowerCase();
        this.port = p[1] || '';
      }
    });
    Object.defineProperty(U.prototype, 'origin', {
      get: function get() {
        return this.protocol + '//' + this.host;
      }
    });
    Object.defineProperty(U.prototype, 'href', {
      get: function get() {
        return this.toString();
      }
    });
    U.prototype.toString = function () {
      return this.protocol + '//' + this.host + (this.pathname || '/') + this.search + this.hash;
    };
    return U;
  }(typeof window.URL === 'function' ? window.URL : function () {
    throw new Error('no URL');
  });
  // PlayerJS may return an opaque value instead of a media URL. Never make
  // one into a host name or a path. Only resolve identifiable relative files.
  function mediaUrl(value, base, subtitle) {
    if (typeof value !== 'string') return '';
    var link = value.trim();
    if (!link || /[\\\x00-\x1f]/.test(link)) return '';
    if (link.indexOf('//') === 0) link = 'https:' + link;
    try {
      if (!/^https?:\/\/[^/?#\s]/i.test(link)) {
        var ext = subtitle ? /\.(vtt|srt|ass|ssa|ttml)$/i : /\.(m3u8|mp4|mpd|m4v|webm|mkv|mov|ts)$/i;
        if (!base || /^[a-z][a-z\d+.-]*:/i.test(link) || !ext.test(link.split(/[?#]/)[0])) return '';
        link = new URL(link, base).href;
      }
      var parsed = new URL(link);
      if (!/^https?:$/.test(parsed.protocol) || !parsed.hostname || /^x\.?$/i.test(parsed.hostname)) return '';
      return parsed.href;
    } catch (e) { return ''; }
  }
  var UAKinoLib = function () {
    var __modules = {
      "lib/client.js": [{
        "./parse": "lib/parse.js",
        "./online": "lib/online.js",
        "./jackett": "lib/jackett.js",
        "./search": "lib/search.js",
        "./sources": "lib/sources.js"
      }, function (module, exports, require) {
        'use strict';
        var parse = require('./parse');
        var _require = require('./online'),
          createOnline = _require.createOnline;
        var _require2 = require('./jackett'),
          toJackett = _require2.toJackett;
        var _require3 = require('./search'),
          searchDle = _require3.searchDle;
        var _require4 = require('./sources'),
          SOURCES = _require4.SOURCES;
        function createClient(_ref) {
          var source = _ref.source,
            host = _ref.host,
            fetchText = _ref.fetchText,
            _ref$maxPages = _ref.maxPages,
            maxPages = _ref$maxPages === void 0 ? 5 : _ref$maxPages;
          source = source || SOURCES[0];
          host = String(host || source.host).replace(/\/+$/, '');
          var searches = new Map();
          var pages = new Map();
          var searchResponses = new Map();
          function searchFetch(url, o) {
            var key = (o && o.method || 'GET') + ' ' + url + ' ' + (o && o.body || '');
            if (searchResponses.has(key)) return searchResponses.get(key);
            if (searchResponses.size >= 30) searchResponses.delete(searchResponses.keys().next().value);
            var p = fetchText(url, o);
            searchResponses.set(key, p);
            p.catch(function () {
              if (searchResponses.get(key) === p) searchResponses.delete(key);
            });
            return p;
          }
          function searchSite(_x) {
            return _searchSite.apply(this, arguments);
          }
          function _searchSite() {
            _searchSite = _asyncToGenerator(_regenerator().m(function _callee(query) {
              var q, key, p;
              return _regenerator().w(function (_context) {
                while (1) switch (_context.n) {
                  case 0:
                    q = String(query || '').trim();
                    if (!(q.length < 2)) {
                      _context.n = 1;
                      break;
                    }
                    return _context.a(2, []);
                  case 1:
                    key = q.toLowerCase();
                    if (!searches.has(key)) {
                      _context.n = 2;
                      break;
                    }
                    return _context.a(2, searches.get(key));
                  case 2:
                    if (searches.size >= 30) searches.delete(searches.keys().next().value);
                    p = searchDle(host, q, searchFetch, source);
                    searches.set(key, p);
                    p.catch(function () {
                      if (searches.get(key) === p) searches.delete(key);
                    });
                    return _context.a(2, p);
                }
              }, _callee);
            }));
            return _searchSite.apply(this, arguments);
          }
          function page(_x2) {
            return _page.apply(this, arguments);
          }
          function _page() {
            _page = _asyncToGenerator(_regenerator().m(function _callee2(url) {
              var _t, _t2, _t3;
              return _regenerator().w(function (_context2) {
                while (1) switch (_context2.n) {
                  case 0:
                    if (pages.has(url)) {
                      _context2.n = 2;
                      break;
                    }
                    _t = pages;
                    _t2 = url;
                    _t3 = parse;
                    _context2.n = 1;
                    return fetchText(url, {});
                  case 1:
                    _t.set.call(_t, _t2, _t3.parsePage.call(_t3, _context2.v, url, host));
                  case 2:
                    return _context2.a(2, pages.get(url));
                }
              }, _callee2);
            }));
            return _page.apply(this, arguments);
          }
          function torrents(_x3) {
            return _torrents.apply(this, arguments);
          }
          function _torrents() {
            _torrents = _asyncToGenerator(_regenerator().m(function _callee3(_ref2) {
              var _ref2$title, title, _ref2$original, original, _ref2$query, query, _ref2$year, year, variants, titles, found, lastError, _iterator, _step, q, _iterator2, _step2, item, list, relevant, loaded, out, y, yearOf, _t4, _t5, _t6;
              return _regenerator().w(function (_context3) {
                while (1) switch (_context3.p = _context3.n) {
                  case 0:
                    _ref2$title = _ref2.title, title = _ref2$title === void 0 ? '' : _ref2$title, _ref2$original = _ref2.original, original = _ref2$original === void 0 ? '' : _ref2$original, _ref2$query = _ref2.query, query = _ref2$query === void 0 ? '' : _ref2$query, _ref2$year = _ref2.year, year = _ref2$year === void 0 ? null : _ref2$year;
                    variants = parse.titleVariants([title, original, query]);
                    titles = variants.match;
                    if (titles.length) {
                      _context3.n = 1;
                      break;
                    }
                    return _context3.a(2, []);
                  case 1:
                    found = new Map();
                    lastError = null;
                    _iterator = _createForOfIteratorHelper(variants.search);
                    _context3.p = 2;
                    _iterator.s();
                  case 3:
                    if ((_step = _iterator.n()).done) {
                      _context3.n = 8;
                      break;
                    }
                    q = _step.value;
                    _context3.p = 4;
                    _t4 = _createForOfIteratorHelper;
                    _context3.n = 5;
                    return searchSite(q);
                  case 5:
                    _iterator2 = _t4(_context3.v);
                    try {
                      for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
                        item = _step2.value;
                        if (!found.has(item.id)) found.set(item.id, Object.assign({}, item, {
                          score: parse.scoreTitle(item, titles)
                        }));
                      }
                    } catch (err) {
                      _iterator2.e(err);
                    } finally {
                      _iterator2.f();
                    }
                    _context3.n = 7;
                    break;
                  case 6:
                    _context3.p = 6;
                    _t5 = _context3.v;
                    lastError = _t5;
                  case 7:
                    _context3.n = 3;
                    break;
                  case 8:
                    _context3.n = 10;
                    break;
                  case 9:
                    _context3.p = 9;
                    _t6 = _context3.v;
                    _iterator.e(_t6);
                  case 10:
                    _context3.p = 10;
                    _iterator.f();
                    return _context3.f(10);
                  case 11:
                    if (!(!found.size && lastError)) {
                      _context3.n = 12;
                      break;
                    }
                    throw lastError;
                  case 12:
                    list = Array.from(found.values()).sort(function (a, b) {
                      return b.score - a.score;
                    });
                    relevant = list.filter(function (c) {
                      return c.score >= 40;
                    });
                    if (relevant.length) list = relevant;
                    list = list.slice(0, maxPages);
                    _context3.n = 13;
                    return Promise.all(list.map(function (c) {
                      return page(c.url).catch(function () {
                        return null;
                      });
                    }));
                  case 13:
                    loaded = _context3.v;
                    out = [];
                    loaded.forEach(function (p) {
                      if (!p) return;
                      p.torrents.forEach(function (t) {
                        var r = toJackett({
                          page: p,
                          torrent: t,
                          meta: null,
                          peers: null
                        }, '');
                        r.Link = t.url;
                        out.push(r);
                      });
                    });
                    if (year) {
                      y = Number(year);
                      yearOf = function yearOf(r) {
                        var m = r.Title.match(/\((\d{4})\)/);
                        return m ? Number(m[1]) : y;
                      };
                      out.sort(function (a, b) {
                        return Math.abs(yearOf(a) - y) - Math.abs(yearOf(b) - y);
                      });
                    }
                    return _context3.a(2, out);
                }
              }, _callee3, null, [[4, 6], [2, 9, 10, 11]]);
            }));
            return _torrents.apply(this, arguments);
          }
          return {
            host: host,
            source: source,
            searchSite: searchSite,
            torrents: torrents,
            online: createOnline({
              host: host,
              fetchText: fetchText,
              searchSite: searchSite,
              name: source.name,
              anyPlayer: true
            })
          };
        }
        module.exports = {
          createClient: createClient,
          parse: parse,
          SOURCES: SOURCES
        };
      }],
      "lib/parse.js": [{}, function (module, exports, require) {
        'use strict';
        var ENTITIES = {
          amp: '&',
          lt: '<',
          gt: '>',
          quot: '"',
          apos: "'",
          nbsp: ' ',
          laquo: '«',
          raquo: '»',
          ndash: '–',
          mdash: '—',
          hellip: '…'
        };
        function decodeEntities(s) {
          return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (m, e) {
            if (e[0] === '#') {
              var code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
              return Number.isFinite(code) ? String.fromCodePoint(code) : m;
            }
            var v = ENTITIES[e.toLowerCase()];
            return v === undefined ? m : v;
          });
        }
        function stripTags(s) {
          return decodeEntities(String(s || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
        }
        function safeDecode(s) {
          try {
            return decodeURIComponent(s);
          } catch (e) {
            return s;
          }
        }
        function absoluteUrl(href, host) {
          if (!href) return '';
          var url = decodeEntities(href.trim());
          if (url.indexOf('//') === 0) url = 'https:' + url;else if (!/^https?:\/\//i.test(url)) url = host.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
          try {
            var u = new URL(url);
            u.pathname = u.pathname.split('/').map(function (p) {
              return encodeURIComponent(safeDecode(p));
            }).join('/');
            return u.toString();
          } catch (e) {
            return '';
          }
        }
        function localize(url, host) {
          try {
            var u = new URL(url);
            var h = new URL(host);
            var a = u.hostname.replace(/^www\./, '');
            if (a === h.hostname.replace(/^www\./, '')) return u.toString();
            if (!/(^|\.)uakino\.[a-z]+$/i.test(a)) return '';
            u.protocol = h.protocol;
            u.host = h.host;
            return u.toString();
          } catch (e) {
            return '';
          }
        }
        var NEWS_RE = /\/(\d+)-[^/]*\.html$/;
        function newsId(url) {
          try {
            var m = new URL(url).pathname.match(NEWS_RE);
            return m ? m[1] : null;
          } catch (e) {
            return null;
          }
        }
        function attr(tag, name) {
          var m = tag.match(new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
          return m ? m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] : null;
        }
        function cardTitle(tag, inner) {
          var clean = function clean(t) {
            var v = decodeEntities(t || '').replace(/\s+(онлайн|дивитис[ья]|смотреть)(\s.*)?$/i, '').replace(/\s+/g, ' ').trim();
            return /^(дивитис[ья]|смотреть|watch|play|детальніше|більше)$/i.test(v) ? '' : v;
          };
          var heading = inner.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i);
          if (heading && stripTags(heading[1])) return clean(stripTags(heading[1]));
          if (attr(tag, 'title')) return clean(attr(tag, 'title'));
          var img = inner.match(/<img\b[^>]*>/i);
          var alt = img ? attr(img[0], 'alt') || attr(img[0], 'title') : '';
          if (alt && !/постер|poster/i.test(alt)) return clean(alt);
          return clean(stripTags(inner));
        }
        function parseList(html, host, linkRe) {
          var found = new Map();
          var re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
          var m;
          while (m = re.exec(html)) {
            var href = attr(m[0], 'href');
            if (!href) continue;
            var url = localize(absoluteUrl(href, host), host);
            if (!url) continue;
            var id = void 0;
            if (linkRe) {
              var path = new URL(url).pathname;
              id = linkRe.test(path) ? path : null;
            } else {
              id = newsId(url);
            }
            if (!id) continue;
            var cls = attr(m[0], 'class') || '';
            var title = cardTitle(m[0], m[2]);
            var item = found.get(id) || {
              id: id,
              url: url,
              title: '',
              poster: ''
            };
            if (title && (!item.title || /movie-title|title/.test(cls))) item.title = title;
            if (!item.poster) {
              var img = m[2].match(/<img\b[^>]*>/i) || html.slice(re.lastIndex, re.lastIndex + 400).split(/<a\b/i)[0].match(/<img\b[^>]*>/i);
              if (img) {
                var src = attr(img[0], 'data-src') || attr(img[0], 'src');
                if (src) item.poster = absoluteUrl(src, host);
              }
            }
            if (!item.original) {
              var after = html.slice(re.lastIndex, re.lastIndex + 600).split(/<a\b/i)[0];
              var orig = after.match(/class=["'][^"']*(oname|original|orig-title|origintitle)[^"']*["'][^>]*>([\s\S]*?)<\//i);
              if (orig && stripTags(orig[2])) item.original = stripTags(orig[2]);
            }
            found.set(id, item);
          }
          return Array.from(found.values()).filter(function (i) {
            return i.title;
          });
        }
        function parseYear(html) {
          var ld = html.match(/"dateCreated"\s*:\s*"((?:19|20)\d{2})/);
          if (ld) return Number(ld[1]);
          var text = stripTags(html);
          var m = text.match(/(?:Р(?:ік|ок|од)(?: виходу| выхода)?|Прем['ʼ’]?єра)\s*:\s*((?:19|20)\d{2})/i);
          if (m) return Number(m[1]);
          var title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
          var t = title.match(/(?:^|\D)((?:19|20)\d{2})(?!\d)/);
          return t ? Number(t[1]) : null;
        }
        function parsePage(html, url, host) {
          var h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
          var og = html.match(/<meta[^>]+property=["']og:title["'][^>]*>/i);
          var title = h1 ? stripTags(h1[1]) : '';
          if (!title && og) title = decodeEntities(attr(og[0], 'content') || '').trim();
          var orig = html.match(/class=["'][^"']*origintitle[^"']*["'][^>]*>([\s\S]*?)<\/(?:span|div|h2|p)>/i);
          var original = orig ? stripTags(orig[1]) : '';
          var year = parseYear(html);
          if (!year) {
            var t = (title + ' ' + original).match(/\((19|20)\d{2}\)/);
            if (t) year = Number(t[0].slice(1, 5));
          }
          var ogImg = html.match(/<meta[^>]+property=["']og:image["'][^>]*>/i);
          var poster = ogImg ? absoluteUrl(attr(ogImg[0], 'content'), host) : '';
          var torrents = new Map();
          var re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
          var m;
          while (m = re.exec(html)) {
            var href = attr(m[0], 'href');
            if (!href || !/\/torrent\/\d+\//i.test(href)) continue;
            var link = localize(absoluteUrl(href, host), host);
            if (!link || torrents.has(link)) continue;
            var path = new URL(link).pathname;
            var tid = path.match(/\/torrent\/(\d+)\//)[1];
            var file = safeDecode(path.split('/').pop()).replace(/\.torrent$/i, '').trim();
            torrents.set(link, {
              id: tid,
              url: link,
              name: file || stripTags(m[2]),
              label: stripTags(m[2])
            });
          }
          var loose = /(["'])((?:https?:)?\/\/[^"'<>\s]*?\/torrent\/\d+\/[^"'<>]*?\.torrent|\/torrent\/\d+\/[^"'<>]*?\.torrent)\1/gi;
          while (m = loose.exec(html)) {
            var _link = localize(absoluteUrl(m[2], host), host);
            if (!_link || torrents.has(_link)) continue;
            var _path = new URL(_link).pathname;
            var _tid = _path.match(/\/torrent\/(\d+)\//)[1];
            torrents.set(_link, {
              id: _tid,
              url: _link,
              name: safeDecode(_path.split('/').pop()).replace(/\.torrent$/i, '').trim(),
              label: ''
            });
          }
          return {
            id: newsId(url),
            url: url,
            title: title,
            original: original,
            year: year,
            poster: poster,
            torrents: Array.from(torrents.values())
          };
        }
        function parseSitemap(xml) {
          var out = [];
          var re = /<loc>\s*([\s\S]*?)\s*<\/loc>/gi;
          var m;
          while (m = re.exec(xml)) out.push(decodeEntities(m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '')));
          return out;
        }
        function normalizeTitle(s) {
          return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[ʼ’'`]/g, '').replace(/[^0-9a-z\u00c0-\u024f\u0400-\u04ff]+/g, ' ').trim();
        }
        function baseTitle(s) {
          var n = normalizeTitle(s);
          var cut = n.replace(/\s*((\d+\s*)+сезон|сезон\s*\d+|season\s*\d+|\d+(st|nd|rd|th)?\s*season).*$/, '').trim();
          var noYear = cut.replace(/\b(19|20)\d{2}\b/g, ' ').replace(/\s+/g, ' ').trim();
          return noYear || cut || n;
        }
        function altNames(item) {
          var names = String(item.title || '').split(/\s+\/\s+/);
          if (item.original) names.push(item.original);
          return names.filter(Boolean);
        }
        function scoreTitle(item, titles) {
          var qs = titles.map(baseTitle).filter(Boolean);
          var best = 0;
          var _iterator3 = _createForOfIteratorHelper(altNames(item)),
            _step3;
          try {
            var _loop = function _loop() {
              var name = _step3.value;
              var b = baseTitle(name);
              if (!b) return 1;
              var _iterator4 = _createForOfIteratorHelper(qs),
                _step4;
              try {
                for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
                  var q = _step4.value;
                  var s = 0;
                  if (b === q) s = 100;else if ((' ' + b + ' ').indexOf(' ' + q + ' ') >= 0) s = 50;else if ((' ' + q + ' ').indexOf(' ' + b + ' ') >= 0 && b.length > 3) s = 40;else {
                    var words = q.split(' ').filter(function (w) {
                      return w.length > 2;
                    });
                    var hit = words.filter(function (w) {
                      return (' ' + b + ' ').indexOf(' ' + w + ' ') >= 0;
                    }).length;
                    if (words.length) s = Math.round(hit / words.length * 30);
                  }
                  best = Math.max(best, s);
                }
              } catch (err) {
                _iterator4.e(err);
              } finally {
                _iterator4.f();
              }
            };
            for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
              if (_loop()) continue;
            }
          } catch (err) {
            _iterator3.e(err);
          } finally {
            _iterator3.f();
          }
          return best;
        }
        function yearOf(item) {
          var m = String(item.title || '').match(/\((19|20)\d{2}\)/) || String(item.url || '').match(/[-_/]((19|20)\d{2})(?:[-_.][a-z]*)?\.html$/);
          return m ? Number(m[0].replace(/\D/g, '').slice(0, 4)) : null;
        }
        function pageMeta(html, url) {
          var type = null;
          // AnimeUA may also label a whole season as Movie in JSON-LD.
          if (/^https:\/\/animeua\.club\//i.test(url||'')) {
            var count=html.match(/<strong>\s*Кількість серій:\s*<\/strong>\s*<\/div>\s*<div[^>]*>\s*(\d+)/i);
            if(count&&Number(count[1])>1){
              // Search results sometimes display the IMDb vote count as the title.
              var heading=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
              var english=html.match(/<small\b[^>]*class=["']infocontent help["'][^>]*>([^<]+)<\/small>/i);
              return {type:'serial',year:parseYear(html),title:heading&&stripTags(heading[1]).trim(),
                original:english&&stripTags(english[1]).trim()};
            }
          }
          var genre = stripTags((html.match(/(Жанр|Тип)\s*:?\s*(<[^>]*>\s*)*[^<]{0,40}/i) || [''])[0]);
          var title = stripTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
          var gm = html.match(/class=["'][^"']*pmovie__genres[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
          var genres = gm ? stripTags(gm[1]) : null;
          if (/\/(serials?|serialy|multserial[a-z]*|seriesss?|series|tv)(\/|-)|sezon|season/i.test(url || '')) type = 'serial';else if (/\/(films?|filmy|filmss|movies?)(\/|-)|\/movie-/i.test(url || '')) type = 'film';else if (/:\s*(мульт)?серіал|:\s*аніме-серіал/i.test(genre)) type = 'serial';else if (/:\s*(мульт)?фільм/i.test(genre)) type = 'film';else if (genres !== null) type = /повнометраж|аніме[\s-]*фільм/i.test(genres) ? 'film' : 'serial';else if (/^\s*(мульт)?серіал/i.test(title)) type = 'serial';else if (/^\s*(мульт)?фільм/i.test(title)) type = 'film';else if (/сезон|серії|серія|season/i.test(title)) type = 'serial';else if (/"@type"\s*:\s*"TVSeries"/.test(html)) type = 'serial';else if (/"@type"\s*:\s*"Movie"/.test(html)) type = 'film';
          return {
            type: type,
            year: parseYear(html)
          };
        }
        function pageNames(html) {
          var out = [];
          var add = function add(t) {
            String(t || '').split(/\s+\/\s+/).forEach(function (n) {
              n = decodeEntities(stripTags(n)).replace(/\s+/g, ' ').trim();
              if (n && n.length < 120 && out.indexOf(n) < 0) out.push(n);
            });
          };
          var m;
          var cls = /<(div|span|h2|h3|p)\b[^>]*class=["'][^"']*(original-title|oname|orig-title|title-original|alt-title|header-subtitle|foriginal)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi;
          while (m = cls.exec(html)) add(m[3]);
          var h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
          if (h1) add(stripTags(h1[1]).replace(/\s+(дивит[иь]с[яь]|смотреть)(\s.*)?$/i, ''));
          var field = />\s*(Оригінальна\s+назва|Назва\s+англійською|Англійська\s+назва|Оригінал|Original\s+title)\s*:\s*(?:<[^>]*>\s*)*([^<]{2,120})/gi;
          while (m = field.exec(html)) add(m[2]);
          var inText = /оригінальна\s+назва\s*[:—-]?\s*(?:&quot;|&laquo;|["«„“])([^"»“”&<]{2,120})(?:&quot;|&raquo;|["»“”])/gi;
          while (m = inText.exec(html)) add(m[1]);
          var share = /twitter\.com\/intent\/tweet\?text=([^"&]+?)(?:%20|\s)https?:/i.exec(html);
          if (share) {
            var t = share[1];
            try {
              t = decodeURIComponent(t);
            } catch (e) {}
            add(t);
          }
          return out;
        }
        function isRussian(t) {
          t = String(t || '');
          if (/[ыэъё]/i.test(t)) return true;
          return /[а-я]/i.test(t) && !/[іїєґ]/i.test(t) && /[а-я](ая|ое|ые|ой|ого|ую|ться)(?![а-я])/i.test(t);
        }
        function titleVariants(list) {
          var all = [];
          var add = function add(t) {
            t = String(t || '').trim();
            if (t && all.indexOf(t) < 0) all.push(t);
          };
          list.forEach(function (t) {
            var short = String(t || '').replace(/\s*[([][^)\]]*[)\]]\s*/g, ' ').replace(/\s+/g, ' ').trim();
            add(short);
            add(t);
          });
          var cjk = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
          var search = all.filter(function (t) {
            return !cjk.test(t) && !isRussian(t);
          });
          return {
            match: all,
            search: (search.length ? search : all.filter(function (t) {
              return !cjk.test(t);
            })).slice(0, 4)
          };
        }
        module.exports = {
          titleVariants: titleVariants,
          isRussian: isRussian,
          pageMeta: pageMeta,
          pageNames: pageNames,
          scoreTitle: scoreTitle,
          baseTitle: baseTitle,
          altNames: altNames,
          yearOf: yearOf,
          decodeEntities: decodeEntities,
          stripTags: stripTags,
          absoluteUrl: absoluteUrl,
          localize: localize,
          newsId: newsId,
          parseList: parseList,
          parsePage: parsePage,
          parseSitemap: parseSitemap,
          normalizeTitle: normalizeTitle
        };
      }],
      "lib/online.js": [{
        "./parse": "lib/parse.js"
      }, function (module, exports, require) {
        'use strict';
        var parse = require('./parse');
        var PLAYER_HOSTS = /(^|\.)(ashdi\.vip|api\.ortified\.ws|api\.datavex\.ws|tortuga\.[a-z]+|zetvideo\.net|[a-z0-9-]*hdvb[a-z0-9-]*\.[a-z]+|uakino\.[a-z]+)$/i;
        var PLAYER_URL = /(?:https?:)?\/\/(?:[a-z0-9-]+\.)*(?:ashdi\.vip|api\.ortified\.ws|api\.datavex\.ws|tortuga\.[a-z]+|zetvideo\.net|[a-z0-9-]*hdvb[a-z0-9-]*\.[a-z]+)\/[^"'\s<>\\]+/gi;
        function attr(tag, name) {
          var m = tag.match(new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
          return m ? parse.decodeEntities(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4]) : null;
        }
        function absolute(url, host) {
          if (!url) return '';
          url = url.trim();
          if (url.indexOf('//') === 0) return 'https:' + url;
          if (/^https?:\/\//i.test(url)) return url;
          return host.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
        }
        function noPlayerButTrailer(players) {
          return !players.iframes.length && (players.trailer || players.seen.length > 0 && players.seen.every(function (h) {
            return /youtube|youtu\.be|^stat\.hdvb/i.test(h);
          }));
        }
        var DIAG_BIG = 60000;
        function diagSnippet(html, big) {
          html = String(html || '');
          if (big) return html.slice(0, DIAG_BIG);
          if (html.length <= 8000) return html;
          var m = html.search(/<iframe|playerjs|new\s+Playerjs|playlists-ajax|data-src=["'][^"']*(ashdi|hdvb|zetvideo|tortuga)|player/i);
          var body = html.search(/<body/i);
          var at = m >= 0 ? Math.max(0, m - 1500) : body >= 0 ? body : 0;
          return html.slice(at, at + 8000);
        }
        function seasonOf(s) {
          if (/\d+\s*[-–]\s*\d+[\s_-]*(сезон|sezon)/i.test(String(s || ''))) return null;
          var m = String(s || '').match(/(?:сезон|season|sezon)[\s_-]*(\d+)|(\d+)(?:st|nd|rd|th)?[\s_-]*(?:сезон|sezon|season)/i);
          return m ? Number(m[1] || m[2]) : null;
        }
        function urlSeason(url) {
          var n = seasonOf(url);
          return n && n < 10 ? n : null;
        }
        function episodeOf(s) {
          var m = String(s || '').match(/(\d+)\s*(?:сері|серия|епізод|episode)|(?:сері[яї]|серия|епізод|episode)\s*(\d+)|^\s*(\d+)\b/i);
          return m ? Number(m[1] || m[2] || m[3]) : null;
        }
        function parsePlayers(html, host, anyHost) {
          var playlist = null;
          var ajax = html.match(/<div\b[^>]*class=["'][^"']*playlists-ajax[^"']*["'][^>]*>/i);
          if (ajax) {
            var newsId = attr(ajax[0], 'data-news_id');
            if (newsId) playlist = {
              newsId: newsId,
              xfield: attr(ajax[0], 'data-xfname') || 'playlist'
            };
          }
          var iframes = [];
          var seen = [];
          var skip = function skip(src) {
            return /youtube|trailer|\.(js|css|png|jpe?g|webp|gif|svg|ico)(\?|$)/i.test(src);
          };
          var trailer = false;
          var add = function add(src) {
            if (!src || iframes.indexOf(src) >= 0) return;
            if (skip(src)) {
              if (/youtube|youtu\.be|trailer/i.test(src)) trailer = true;
              return;
            }
            iframes.push(src);
          };
          var re = /<iframe\b[^>]*>/gi;
          var m;
          while (m = re.exec(html)) {
            var src = absolute(attr(m[0], 'src') || attr(m[0], 'data-src') || '', host);
            if (!src) continue;
            try {
              var h = new URL(src).hostname;
              if (seen.indexOf(h) < 0) seen.push(h);
              if (!anyHost && !PLAYER_HOSTS.test(h) && h !== new URL(host).hostname) continue;
            } catch (e) {
              continue;
            }
            add(src);
          }
          var loose = html.match(PLAYER_URL) || [];
          loose.forEach(function (u) {
            var src = absolute(u.replace(/&amp;/g, '&'), host);
            try {
              var _h = new URL(src).hostname;
              if (seen.indexOf(_h) < 0) seen.push(_h);
            } catch (e) {
              return;
            }
            add(src);
          });
          return {
            playlist: playlist,
            iframes: iframes,
            seen: seen,
            trailer: trailer
          };
        }
        function parsePlaylist(html, host) {
          var labels = {};
          var episodes = [];
          var re = /<li\b([^>]*)>([\s\S]*?)<\/li>/gi;
          var m;
          while (m = re.exec(html)) {
            var open = '<li' + m[1] + '>';
            var file = attr(open, 'data-file');
            var id = attr(open, 'data-id');
            var text = parse.stripTags(m[2]);
            if (file) episodes.push({
              id: id || '',
              voice: attr(open, 'data-voice') || '',
              title: text,
              file: absolute(file, host)
            });else if (id != null) labels[id] = text;
          }
          return episodes.map(function (ep) {
            var parts = ep.id ? ep.id.split('_') : [];
            var names = [];
            for (var i = 1; i <= parts.length; i++) {
              var _label = labels[parts.slice(0, i).join('_')];
              if (_label && names.indexOf(_label) < 0) names.push(_label);
            }
            if (ep.voice && names.indexOf(ep.voice) < 0) names.push(ep.voice);
            var label = names.filter(function (n) {
              return !/^(озвучування|озвучка|озвучення)$/i.test(n.trim());
            }).map(function (n) {
              return n.trim().replace(/^плеєр\s+/i, '');
            }).join(' · ');
            return {
              group: label || 'UAKino',
              title: ep.title,
              file: ep.file
            };
          });
        }
        function parseEpisodeLinks(html, host, pageUrl) {
          var base = '';
          try {
            base = new URL(pageUrl).pathname.replace(/\/+$/, '');
          } catch (e) {}
          var episodes = [];
          var seasonPages = [];
          var re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
          var m;
          while (m = re.exec(html)) {
            var href = attr('<a' + m[1] + '>', 'href');
            if (!href) continue;
            var url = absolute(href, host);
            var path = void 0;
            try {
              path = new URL(url).pathname;
            } catch (e) {
              continue;
            }
            if (base && path.indexOf(base + '/') !== 0) continue;
            var ep = path.match(/season-(\d+)-episode-(\d+)\/?$/i);
            if (ep) {
              var inner = m[2];
              var title = parse.stripTags((inner.match(/class=["'][^"']*vi-title[^"']*["'][^>]*>([\s\S]*?)<\/div>/i) || [])[1] || '');
              var label = parse.stripTags((inner.match(/class=["'][^"']*vi-rate[^"']*["'][^>]*>([\s\S]*?)<\/div>/i) || [])[1] || '');
              episodes.push({
                season: Number(ep[1]),
                episode: Number(ep[2]),
                url: url,
                title: title,
                label: label
              });
              continue;
            }
            if (/\/(sezon|season)-\d+\/?$/i.test(path) && seasonPages.indexOf(url) < 0) seasonPages.push(url);
          }
          return {
            episodes: episodes,
            seasonPages: seasonPages
          };
        }
        function jsString(html, key) {
          var re = new RegExp('[\\s,{]' + key + '\\s*:\\s*([\'"])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1');
          var m = html.match(re);
          if (!m) return null;
          return m[2].replace(/\\(.)/g, function (s, c) {
            return c === 'n' ? '\n' : c;
          });
        }
        function parseQualities(str, base) {
          var out = {};
          String(str || '').split(/,(?=\s*(?:\[|https?:|\/\/))/).forEach(function (part) {
            var m = part.trim().match(/^\[([^\]]*)\](.+)$/);
            var label = m && m[1] || 'auto';
            if (out[label]) return;
            (m ? m[2] : part).split(/\s+or\s+/i).some(function (u) {
              var link = mediaUrl(u, base);
              if (link) out[label] = link;
              return !!link;
            });
          });
          return out;
        }
        function parseSubtitles(str, base) {
          if (!str) return [];
          return String(str).split(/,(?=\s*\[)/).map(function (part) {
            var m = part.trim().match(/^\[([^\]]*)\](.+)$/);
            return {label: m ? m[1] : 'Субтитри', url: mediaUrl(m ? m[2] : part, base, true)};
          }).filter(function (s) {
            return !!s.url;
          });
        }
        function toStream(file, subtitle, base) {
          var q = parseQualities(file, base);
          var keys = Object.keys(q);
          if (!keys.length) return null;
          var best = keys.slice().sort(function (a, b) {
            return (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0);
          })[0];
          return {
            url: q[best],
            quality: keys.length > 1 ? q : null,
            qualityLabel: best,
            subtitles: parseSubtitles(subtitle, base)
          };
        }
        function flatten(nodes, path, out) {
          (nodes || []).forEach(function (n) {
            if (Array.isArray(n.folder)) flatten(n.folder, path.concat(n.title || ''), out);else if (n.file) out.push({
              path: path,
              title: n.title || '',
              file: n.file,
              subtitle: n.subtitle || ''
            });
          });
          return out;
        }
        function parsePlayerjs(html) {
          var file = jsString(html, 'file') || jsString(html, 'hls');
          if (!file) return null;
          var subtitle = jsString(html, 'subtitle') || '';
          var trimmed = file.trim();
          if (trimmed[0] === '[' && trimmed[1] !== ']' && /^\[\s*\{/.test(trimmed)) {
            var data;
            try {
              data = JSON.parse(trimmed);
            } catch (e) {
              return null;
            }
            return {
              folders: flatten(data, [], [])
            };
          }
          if (trimmed[0] === '#') {
            var decoded = decodePlayerjs(trimmed);
            if (!decoded) return null;
            return parsePlayerjs('{file:"' + decoded.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '", subtitle:"' + subtitle.replace(/"/g, '\\"') + '"');
          }
          return {
            file: trimmed,
            subtitle: subtitle
          };
        }
        function base64Binary(b64) {
          if (typeof atob === 'function') return atob(b64);
          return Buffer.from(b64, 'base64').toString('latin1');
        }
        function decodePlayerjs(file) {
          if (!/^#2/.test(file)) return null;
          var s = file.slice(2).replace(/\\\//g, '/');
          var isTrash = function isTrash(chunk) {
            try {
              return /^[a-z]{2,12}_[0-9a-f]{16,64}$/i.test(base64Binary(chunk));
            } catch (e) {
              return false;
            }
          };
          var removeOne = function removeOne() {
            var runs = [];
            var re = /\/\/([A-Za-z0-9+]+={0,2})/g;
            var m;
            while (m = re.exec(s)) {
              runs.push({
                at: m.index,
                run: m[1]
              });
              re.lastIndex = m.index + 1;
            }
            for (var _i = 0, _runs = runs; _i < _runs.length; _i++) {
              var r = _runs[_i];
              if (/=$/.test(r.run) && isTrash(r.run)) {
                s = s.slice(0, r.at) + s.slice(r.at + 2 + r.run.length);
                return true;
              }
            }
            for (var _i2 = 0, _runs2 = runs; _i2 < _runs2.length; _i2++) {
              var _r = _runs2[_i2];
              for (var len = _r.run.length - _r.run.length % 4; len >= 8; len -= 4) {
                if (isTrash(_r.run.slice(0, len))) {
                  s = s.slice(0, _r.at) + s.slice(_r.at + 2 + len);
                  return true;
                }
              }
            }
            return false;
          };
          for (var guard = 0; guard < 200 && removeOne(); guard++) {}
          var out = '';
          try {
            out = decodeURIComponent(escape(base64Binary(s)));
          } catch (e) {
            return null;
          }
          return /^\s*(\[|https?:|\{)/.test(out) ? out : null;
        }
        var TinyCache = function () {
          function TinyCache(ttl) {
            _classCallCheck(this, TinyCache);
            this.ttl = ttl;
            this.map = new Map();
          }
          return _createClass(TinyCache, [{
            key: "wrap",
            value: function wrap(key, fn) {
              var _this = this;
              var e = this.map.get(key);
              if (e && (e.pending || Date.now() < e.exp)) return e.p;
              if (this.map.size > 100) this.map.delete(this.map.keys().next().value);
              var entry = {
                pending: true,
                exp: 0,
                p: null
              };
              entry.p = Promise.resolve().then(fn).then(function (v) {
                entry.pending = false;
                entry.exp = Date.now() + _this.ttl;
                return v;
              }, function (err) {
                if (_this.map.get(key) === entry) _this.map.delete(key);
                throw err;
              });
              this.map.set(key, entry);
              return entry.p;
            }
          }]);
        }();
        function createOnline(_ref3) {
          var host = _ref3.host,
            fetchText = _ref3.fetchText,
            searchSite = _ref3.searchSite,
            _ref3$name = _ref3.name,
            name = _ref3$name === void 0 ? 'UAKino' : _ref3$name,
            _ref3$anyPlayer = _ref3.anyPlayer,
            anyPlayer = _ref3$anyPlayer === void 0 ? false : _ref3$anyPlayer;
          var cache = new TinyCache(20 * 60 * 1000);
          var _lastFail = null;
          host = host.replace(/\/+$/, '');
          function checkUrl(url, players) {
            var u;
            try {
              u = new URL(url);
            } catch (e) {
              throw Object.assign(new Error('bad url'), {
                status: 400
              });
            }
            var own = u.hostname.replace(/^www\./, '') === new URL(host).hostname.replace(/^www\./, '');
            var ok = own || players && (anyPlayer || PLAYER_HOSTS.test(u.hostname));
            if (!ok || !/^https?:$/.test(u.protocol)) throw Object.assign(new Error('url is not allowed'), {
              status: 403
            });
            return u.toString();
          }
          var htmlCache = new Map();
          var bust = 0;
          function forget() {
            cache.map.clear();
            htmlCache.clear();
            bust = Date.now();
          }
          function fresh(url) {
            if (!bust || Date.now() - bust > 10 * 60 * 1000) return url;
            return url + (url.indexOf('?') >= 0 ? '&' : '?') + '_uak=' + bust;
          }
          function pageHtml(url) {
            if (htmlCache.has(url)) return htmlCache.get(url);
            if (htmlCache.size >= 8) htmlCache.delete(htmlCache.keys().next().value);
            var p = fetchText(url, {});
            htmlCache.set(url, p);
            p.catch(function () {
              if (htmlCache.get(url) === p) htmlCache.delete(url);
            });
            return p;
          }
          function findPages(_x4) {
            return _findPages.apply(this, arguments);
          }
          function _findPages() {
            _findPages = _asyncToGenerator(_regenerator().m(function _callee6(_ref4) {
              var _ref4$title, title, _ref4$original, original, _ref4$query, query, _ref4$year, year, _ref4$yearEnd, yearEnd, serial, _ref4$titles, extra, variants, titles, found, lastError, _iterator5, _step5, _loop2, cand, qs, list, best, y, exactBefore, seen, _t11;
              return _regenerator().w(function (_context7) {
                while (1) switch (_context7.p = _context7.n) {
                  case 0:
                    _ref4$title = _ref4.title, title = _ref4$title === void 0 ? '' : _ref4$title, _ref4$original = _ref4.original, original = _ref4$original === void 0 ? '' : _ref4$original, _ref4$query = _ref4.query, query = _ref4$query === void 0 ? '' : _ref4$query, _ref4$year = _ref4.year, year = _ref4$year === void 0 ? null : _ref4$year, _ref4$yearEnd = _ref4.yearEnd, yearEnd = _ref4$yearEnd === void 0 ? null : _ref4$yearEnd, serial = _ref4.serial, _ref4$titles = _ref4.titles, extra = _ref4$titles === void 0 ? [] : _ref4$titles;
                    variants = parse.titleVariants([title, original, query].concat(extra || []));
                    titles = variants.match;
                    found = new Map();
                    lastError = null;
                    _iterator5 = _createForOfIteratorHelper(variants.search);
                    _context7.p = 1;
                    _loop2 = _regenerator().m(function _loop2() {
                      var q, yq, _iterator6, _step6, item, _t1, _t10;
                      return _regenerator().w(function (_context6) {
                        while (1) switch (_context6.p = _context6.n) {
                          case 0:
                            q = _step5.value;
                            yq = Number(year) || 0;
                            if (!Array.from(found.values()).some(function (p) {
                              return p.score >= 100 && (!yq || !p.year || Math.abs(p.year - yq) <= 1);
                            })) {
                              _context6.n = 1;
                              break;
                            }
                            return _context6.a(2, 1);
                          case 1:
                            _context6.p = 1;
                            _t1 = _createForOfIteratorHelper;
                            _context6.n = 2;
                            return searchSite(q);
                          case 2:
                            _iterator6 = _t1(_context6.v);
                            try {
                              for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
                                item = _step6.value;
                                if (!found.has(item.id)) {
                                  found.set(item.id, Object.assign({}, item, {
                                    score: parse.scoreTitle(item, titles),
                                    season: seasonOf(item.title) || urlSeason(item.url),
                                    titleSeason: seasonOf(item.title),
                                    year: parse.yearOf(item),
                                    latin: !/[\u0400-\u04ff]/.test(q)
                                  }));
                                }
                              }
                            } catch (err) {
                              _iterator6.e(err);
                            } finally {
                              _iterator6.f();
                            }
                            _context6.n = 4;
                            break;
                          case 3:
                            _context6.p = 3;
                            _t10 = _context6.v;
                            lastError = _t10;
                          case 4:
                            return _context6.a(2);
                        }
                      }, _loop2, null, [[1, 3]]);
                    });
                    _iterator5.s();
                  case 2:
                    if ((_step5 = _iterator5.n()).done) {
                      _context7.n = 5;
                      break;
                    }
                    return _context7.d(_regeneratorValues(_loop2()), 3);
                  case 3:
                    if (!_context7.v) {
                      _context7.n = 4;
                      break;
                    }
                    return _context7.a(3, 5);
                  case 4:
                    _context7.n = 2;
                    break;
                  case 5:
                    _context7.n = 7;
                    break;
                  case 6:
                    _context7.p = 6;
                    _t11 = _context7.v;
                    _iterator5.e(_t11);
                  case 7:
                    _context7.p = 7;
                    _iterator5.f();
                    return _context7.f(7);
                  case 8:
                    if (!(!found.size && lastError)) {
                      _context7.n = 9;
                      break;
                    }
                    throw lastError;
                  case 9:
                    if (Array.from(found.values()).some(function (p) {
                      return p.score >= 100;
                    })) {
                      _context7.n = 10;
                      break;
                    }
                    cand = Array.from(found.values()).filter(function (p) {
                      return p.latin || p.score > 0;
                    }).sort(function (a, b) {
                      return b.score - a.score;
                    }).slice(0, 8);
                    _context7.n = 10;
                    return Promise.all(cand.map(function () {
                      var _ref5 = _asyncToGenerator(_regenerator().m(function _callee4(p) {
                        var names, s, _t7, _t8;
                        return _regenerator().w(function (_context4) {
                          while (1) switch (_context4.p = _context4.n) {
                            case 0:
                              _context4.p = 0;
                              _t7 = parse;
                              _context4.n = 1;
                              return pageHtml(p.url);
                            case 1:
                              names = _t7.pageNames.call(_t7, _context4.v).filter(function (n) {
                                return !seasonOf(n) || seasonOf(n) === (p.titleSeason || 1);
                              });
                              s = names.reduce(function (m, n) {
                                return Math.max(m, parse.scoreTitle({
                                  title: n
                                }, titles));
                              }, 0);
                              if (s > p.score) {
                                p.score = s;
                                if (!p.original) p.original = names.filter(function (n) {
                                  return parse.altNames(p).indexOf(n) < 0;
                                })[0] || '';
                              }
                              _context4.n = 3;
                              break;
                            case 2:
                              _context4.p = 2;
                              _t8 = _context4.v;
                            case 3:
                              return _context4.a(2);
                          }
                        }, _callee4, null, [[0, 2]]);
                      }));
                      return function (_x11) {
                        return _ref5.apply(this, arguments);
                      };
                    }()));
                  case 10:
                    if (serial) {
                      qs = titles.map(parse.baseTitle);
                      found.forEach(function (p) {
                        if (p.score >= 100) parse.altNames(p).forEach(function (n) {
                          var b = parse.baseTitle(n);
                          if (!/\s\d{1,2}$/.test(b) && qs.indexOf(b) < 0) qs.push(b);
                        });
                      });
                      found.forEach(function (p) {
                        if (p.season) return;
                        parse.altNames(p).some(function (n) {
                          var m = parse.baseTitle(n).match(/^(.*\S)\s+(\d{1,2})$/);
                          if (m && Number(m[2]) > 0 && qs.indexOf(m[1]) >= 0) {
                            p.season = Number(m[2]);
                            p.score = Math.max(p.score, 100);
                            return true;
                          }
                          return false;
                        });
                      });
                    }
                    list = Array.from(found.values()).filter(function (p) {
                      return p.score >= 50;
                    });
                    best = list.reduce(function (m, p) {
                      return Math.max(m, p.score);
                    }, 0);
                    list = list.filter(function (p) {
                      return p.score === best;
                    });
                    y = Number(year) || 0;
                    if (!(y || list.length > 1)) {
                      _context7.n = 12;
                      break;
                    }
                    _context7.n = 11;
                    return Promise.all(list.slice(0, 8).map(function () {
                      var _ref6 = _asyncToGenerator(_regenerator().m(function _callee5(p) {
                        var meta, _t9, _t0;
                        return _regenerator().w(function (_context5) {
                          while (1) switch (_context5.p = _context5.n) {
                            case 0:
                              _context5.p = 0;
                              _t9 = parse;
                              _context5.n = 1;
                              return pageHtml(p.url);
                            case 1:
                              meta = _t9.pageMeta.call(_t9, _context5.v, p.url);
                              p.type = meta.type;
                              if (meta.year) p.year = meta.year;
                              if (meta.title && /^Рейтинг IMDb/i.test(p.title)) {
                                p.title = meta.title;
                                if (meta.original) p.original = meta.original;
                              }
                              _context5.n = 3;
                              break;
                            case 2:
                              _context5.p = 2;
                              _t0 = _context5.v;
                              p.type = parse.pageMeta('', p.url).type;
                            case 3:
                              return _context5.a(2);
                          }
                        }, _callee5, null, [[0, 2]]);
                      }));
                      return function (_x12) {
                        return _ref6.apply(this, arguments);
                      };
                    }()));
                  case 11:
                    list.slice(8).forEach(function (p) {
                      p.type = parse.pageMeta('', p.url).type;
                    });
                    exactBefore = list.filter(function (p) {
                      return p.score >= 100;
                    });
                    list = list.filter(function (p) {
                      if (p.type && serial !== undefined && serial !== null && p.type !== (serial ? 'serial' : 'film')) return false;
                      if (y && p.year) {
                        var laterSeason = serial && p.season > 1;
                        var endYear = serial && Number(yearEnd) && p.year === Number(yearEnd);
                        if (laterSeason ? p.year < y - 1 : Math.abs(p.year - y) > 1 && !endYear) return false;
                      }
                      return true;
                    });
                    if (!list.length && exactBefore.length) list = exactBefore.map(function (p) {
                      return Object.assign({}, p, {
                        relaxed: true
                      });
                    });
                  case 12:
                    seen = {};
                    list = list.filter(function (p) {
                      var key = parse.baseTitle(parse.altNames(p)[0]) + '|' + (p.season || 0) + '|' + (p.year || '');
                      if (seen[key]) return false;
                      seen[key] = true;
                      return true;
                    });
                    list.sort(function (a, b) {
                      return (a.season || 0) - (b.season || 0) || (a.year || 0) - (b.year || 0);
                    });
                    return _context7.a(2, list.map(function (_ref7) {
                      var id = _ref7.id,
                        url = _ref7.url,
                        t = _ref7.title,
                        o = _ref7.original,
                        poster = _ref7.poster,
                        season = _ref7.season,
                        score = _ref7.score,
                        py = _ref7.year,
                        relaxed = _ref7.relaxed;
                      return Object.assign({
                        id: id,
                        url: url,
                        title: t,
                        type: _ref7.type, original: o || '',
                        poster: poster,
                        season: season,
                        score: score,
                        year: py
                      }, relaxed ? {
                        relaxed: true
                      } : {});
                    }));
                }
              }, _callee6, null, [[1, 6, 7, 8]]);
            }));
            return _findPages.apply(this, arguments);
          }
          function stream(_x5, _x6) {
            return _stream.apply(this, arguments);
          }
          function _stream() {
            _stream = _asyncToGenerator(_regenerator().m(function _callee8(url, referer) {
              return _regenerator().w(function (_context9) {
                while (1) switch (_context9.n) {
                  case 0:
                    url = checkUrl(url, true);
                    return _context9.a(2, cache.wrap('stream:' + url, _asyncToGenerator(_regenerator().m(function _callee7() {
                      var own, html, first, p, again, p2, enc, snap, src, js, s, _t12, _t13;
                      return _regenerator().w(function (_context8) {
                        while (1) switch (_context8.p = _context8.n) {
                          case 0:
                            own = new URL(url).hostname === new URL(host).hostname;
                            _context8.n = 1;
                            return fetchText(own ? url : fresh(url), own ? {
                              referer: referer || host + '/'
                            } : {
                              referer: referer || host + '/',
                              player: true
                            });
                          case 1:
                            html = _context8.v;
                            first = html;
                            p = parsePlayerjs(html);
                            if (!(!p && !own)) {
                              _context8.n = 5;
                              break;
                            }
                            _context8.p = 2;
                            _context8.n = 3;
                            return fetchText(url, {
                              referer: referer || host + '/',
                              player: true,
                              backup: true
                            });
                          case 3:
                            again = _context8.v;
                            p2 = parsePlayerjs(again);
                            if (p2) {
                              html = again;
                              p = p2;
                            }
                            _context8.n = 5;
                            break;
                          case 4:
                            _context8.p = 4;
                            _t12 = _context8.v;
                          case 5:
                            if (!(!p && new URL(url).hostname === new URL(host).hostname)) {
                              _context8.n = 6;
                              break;
                            }
                            return _context8.a(2, streamFromPage(url, html));
                          case 6:
                            if (!(!p && /Контент недоступний|сторінка недоступна|Файл не знайдено|File not found|Video not found/i.test(String(first || '').slice(0, 20000)))) {
                              _context8.n = 7;
                              break;
                            }
                            _lastFail = null;
                            throw Object.assign(new Error('відео прибрали з плеєра (' + new URL(url).hostname + ': «контент недоступний»)'), {
                              status: 410
                            });
                          case 7:
                            if (p) {
                              _context8.n = 13;
                              break;
                            }
                            enc = (html.match(/[\s,{]file\s*:\s*['"](#\d)/) || [])[1];
                            _lastFail = {
                              url: url,
                              html: diagSnippet(first),
                              at: Date.now()
                            };
                            if (!/(^|\.)moonanime\.[a-z]+$/i.test(new URL(url).hostname)) {
                              _context8.n = 12;
                              break;
                            }
                            snap = diagSnippet(first, true);
                            src = (String(first).match(/["']([^"']*ma-source\.js[^"']*)["']/) || [])[1];
                            if (!src) {
                              _context8.n = 11;
                              break;
                            }
                            _context8.p = 8;
                            _context8.n = 9;
                            return fetchText(new URL(src, url).href, {
                              referer: url,
                              player: true
                            });
                          case 9:
                            js = _context8.v;
                            snap += '\n<!-- ma-source.js -->\n' + String(js).slice(0, Math.max(0, DIAG_BIG - snap.length));
                            _context8.n = 11;
                            break;
                          case 10:
                            _context8.p = 10;
                            _t13 = _context8.v;
                            snap += '\n<!-- ma-source.js: ' + _t13.message + ' -->';
                          case 11:
                            _lastFail = {
                              url: url,
                              html: snap.slice(0, DIAG_BIG + 2000),
                              at: Date.now()
                            };
                          case 12:
                            throw Object.assign(new Error('не вдалося знайти відео в плеєрі' + (enc ? ' (шифр ' + enc + ')' : '')), {
                              noPlayer: true
                            });
                          case 13:
                            if (!p.folders) {
                              _context8.n = 14;
                              break;
                            }
                            return _context8.a(2, {
                              items: p.folders.map(function (f) {
                                return {
                                  group: f.path.filter(function (x) {
                                    return !seasonOf(x);
                                  }).map(function (x) {
                                    return x.trim();
                                  }).join(' / ') || name,
                                  season: seasonOf(f.path.join(' ')),
                                  title: f.title,
                                  episode: episodeOf(f.title),
                                  stream: toStream(f.file, f.subtitle, url)
                                };
                              }).filter(function (i) {
                                return i.stream;
                              })
                            });
                          case 14:
                            s = toStream(p.file, p.subtitle, url);
                            if (s) {
                              _context8.n = 15;
                              break;
                            }
                            _lastFail = {
                              url: url,
                              html: diagSnippet(first),
                              at: Date.now()
                            };
                            throw Object.assign(new Error('порожнє посилання на відео'), {
                              noPlayer: true
                            });
                          case 15:
                            return _context8.a(2, s);
                        }
                      }, _callee7, null, [[8, 10], [2, 4]]);
                    }))));
                }
              }, _callee8);
            }));
            return _stream.apply(this, arguments);
          }
          function streamFromPage(_x7, _x8) {
            return _streamFromPage.apply(this, arguments);
          }
          function _streamFromPage() {
            _streamFromPage = _asyncToGenerator(_regenerator().m(function _callee9(url, html) {
              var players, errors, _iterator7, _step7, src, s, _t14, _t15;
              return _regenerator().w(function (_context0) {
                while (1) switch (_context0.p = _context0.n) {
                  case 0:
                    players = parsePlayers(html, host, anyPlayer);
                    errors = [];
                    _iterator7 = _createForOfIteratorHelper(players.iframes.slice(0, 6));
                    _context0.p = 1;
                    _iterator7.s();
                  case 2:
                    if ((_step7 = _iterator7.n()).done) {
                      _context0.n = 7;
                      break;
                    }
                    src = _step7.value;
                    if (!(new URL(src).hostname === new URL(host).hostname)) {
                      _context0.n = 3;
                      break;
                    }
                    return _context0.a(3, 6);
                  case 3:
                    _context0.p = 3;
                    _context0.n = 4;
                    return stream(src, url);
                  case 4:
                    s = _context0.v;
                    return _context0.a(2, Object.assign({}, s.items && s.items.length ? s.items[0].stream : s, {
                      player: src
                    }));
                  case 5:
                    _context0.p = 5;
                    _t14 = _context0.v;
                    errors.push(new URL(src).hostname + ': ' + _t14.message);
                  case 6:
                    _context0.n = 2;
                    break;
                  case 7:
                    _context0.n = 9;
                    break;
                  case 8:
                    _context0.p = 8;
                    _t15 = _context0.v;
                    _iterator7.e(_t15);
                  case 9:
                    _context0.p = 9;
                    _iterator7.f();
                    return _context0.f(9);
                  case 10:
                    if (!/пройдіть\s+авторизацію|змініть\s+країну/i.test(parse.stripTags(html))) {
                      _context0.n = 11;
                      break;
                    }
                    throw Object.assign(new Error(name + ': для цієї серії сайт показує лише трейлер — серії він відкриває тільки з українського IP або після входу в акаунт'), {
                      status: 403
                    });
                  case 11:
                    if (!noPlayerButTrailer(players)) {
                      _context0.n = 12;
                      break;
                    }
                    throw Object.assign(new Error(name + ': для цієї серії на сайті лише трейлер — серія ще не вийшла або сайт показує її тільки з українського IP'), {
                      noPlayer: true
                    });
                  case 12:
                    if (!errors.length) _lastFail = {
                      url: url,
                      html: diagSnippet(html),
                      at: Date.now()
                    };
                    throw Object.assign(new Error(name + ': плеєр на сторінці серії не знайдено (' + (errors.join('; ') || 'iframe/хости: ' + (players.seen.join(', ') || 'немає')) + ')'), {
                      noPlayer: true
                    });
                  case 13:
                    return _context0.a(2);
                }
              }, _callee9, null, [[3, 5], [1, 8, 9, 10]]);
            }));
            return _streamFromPage.apply(this, arguments);
          }
          function loadPage(_x9) {
            return _loadPage.apply(this, arguments);
          }
          function _loadPage() {
            _loadPage = _asyncToGenerator(_regenerator().m(function _callee10(url) {
              return _regenerator().w(function (_context12) {
                while (1) switch (_context12.n) {
                  case 0:
                    url = checkUrl(url, false);
                    return _context12.a(2, cache.wrap('page:' + url, _asyncToGenerator(_regenerator().m(function _callee1() {
                      var html, page, season, players, items, playlistError, ask, got, again, retry, body, found, episodes, _iterator8, _step8, sp, seenEp, errors, inline, st, n, _iterator9, _step9, _loop3, onlyTrailer, diag, filmTitle, isTrailer, _t18, _t19, _t20, _t21, _t22, _t23, _t24;
                      return _regenerator().w(function (_context11) {
                        while (1) switch (_context11.p = _context11.n) {
                          case 0:
                            _context11.n = 1;
                            return pageHtml(url);
                          case 1:
                            html = _context11.v;
                            page = parse.parsePage(html, url, host);
                            season = seasonOf(page.title);
                            players = parsePlayers(html, host, anyPlayer);
                            items = [];
                            playlistError = '';
                            if (!players.playlist) {
                              _context11.n = 10;
                              break;
                            }
                            _context11.p = 2;
                            ask = function () {
                              var _ref0 = _asyncToGenerator(_regenerator().m(function _callee0(page) {
                                var userHash, ajax, text, data, _t16;
                                return _regenerator().w(function (_context1) {
                                  while (1) switch (_context1.p = _context1.n) {
                                    case 0:
                                      userHash = (page.match(/dle_login_hash\s*=\s*['"]([^'"]+)['"]/) || [])[1];
                                      ajax = host + '/engine/ajax/playlists.php?news_id=' + encodeURIComponent(players.playlist.newsId) + '&xfield=' + encodeURIComponent(players.playlist.xfield) + (userHash ? '&user_hash=' + userHash : '') + '&time=' + Date.now();
                                      _context1.n = 1;
                                      return fetchText(ajax, {
                                        xhr: true,
                                        referer: url
                                      });
                                    case 1:
                                      text = _context1.v;
                                      _context1.p = 2;
                                      data = JSON.parse(text);
                                      if (!(data && data.success === false)) {
                                        _context1.n = 3;
                                        break;
                                      }
                                      return _context1.a(2, {
                                        body: '',
                                        error: 'плейлист: ' + (data.message || 'відмова сайту')
                                      });
                                    case 3:
                                      return _context1.a(2, {
                                        body: data ? String(data.response || '') : ''
                                      });
                                    case 4:
                                      _context1.p = 4;
                                      _t16 = _context1.v;
                                      return _context1.a(2, {
                                        body: text
                                      });
                                  }
                                }, _callee0, null, [[2, 4]]);
                              }));
                              return function ask(_x13) {
                                return _ref0.apply(this, arguments);
                              };
                            }();
                            _context11.n = 3;
                            return ask(html);
                          case 3:
                            got = _context11.v;
                            if (!got.error) {
                              _context11.n = 8;
                              break;
                            }
                            _context11.p = 4;
                            _context11.n = 5;
                            return fetchText(url + (url.indexOf('?') >= 0 ? '&' : '?') + '_uak=' + Date.now(), {
                              referer: host + '/'
                            });
                          case 5:
                            again = _context11.v;
                            _context11.n = 6;
                            return ask(again);
                          case 6:
                            retry = _context11.v;
                            if (!retry.error) got = retry;
                            _context11.n = 8;
                            break;
                          case 7:
                            _context11.p = 7;
                            _t18 = _context11.v;
                          case 8:
                            if (got.error) playlistError = got.error;
                            body = got.body;
                            items = parsePlaylist(body, host).filter(function (ep) {
                              return !/трейлер|trailer/i.test(ep.group + ' ' + ep.title);
                            }).map(function (ep) {
                              return {
                                group: ep.group,
                                season: season,
                                title: ep.title,
                                episode: episodeOf(ep.title),
                                url: ep.file
                              };
                            });
                            _context11.n = 10;
                            break;
                          case 9:
                            _context11.p = 9;
                            _t19 = _context11.v;
                            if (players.iframes.length) {
                              _context11.n = 10;
                              break;
                            }
                            throw _t19;
                          case 10:
                            if (items.length) {
                              _context11.n = 21;
                              break;
                            }
                            found = parseEpisodeLinks(html, host, url);
                            episodes = found.episodes;
                            _iterator8 = _createForOfIteratorHelper(found.seasonPages.slice(0, 20));
                            _context11.p = 11;
                            _iterator8.s();
                          case 12:
                            if ((_step8 = _iterator8.n()).done) {
                              _context11.n = 17;
                              break;
                            }
                            sp = _step8.value;
                            if (!(sp === url)) {
                              _context11.n = 13;
                              break;
                            }
                            return _context11.a(3, 16);
                          case 13:
                            _context11.p = 13;
                            _t20 = episodes;
                            _t21 = parseEpisodeLinks;
                            _context11.n = 14;
                            return pageHtml(sp);
                          case 14:
                            episodes = _t20.concat.call(_t20, _t21(_context11.v, host, url).episodes);
                            _context11.n = 16;
                            break;
                          case 15:
                            _context11.p = 15;
                            _t22 = _context11.v;
                          case 16:
                            _context11.n = 12;
                            break;
                          case 17:
                            _context11.n = 19;
                            break;
                          case 18:
                            _context11.p = 18;
                            _t23 = _context11.v;
                            _iterator8.e(_t23);
                          case 19:
                            _context11.p = 19;
                            _iterator8.f();
                            return _context11.f(19);
                          case 20:
                            seenEp = {};
                            episodes = episodes.filter(function (e) {
                              return seenEp[e.url] ? false : seenEp[e.url] = true;
                            });
                            episodes.sort(function (a, b) {
                              return a.season - b.season || a.episode - b.episode;
                            });
                            items = episodes.map(function (e) {
                              return {
                                group: name,
                                season: e.season,
                                episode: e.episode,
                                title: 'Серія ' + e.episode + (e.label ? ' · ' + e.label : ''),
                                url: e.url
                              };
                            });
                          case 21:
                            errors = [];
                            if (!items.length) {
                              inline = parsePlayerjs(html);
                              if (inline && inline.folders) {
                                items = inline.folders.map(function (f) {
                                  return {
                                    group: f.path.filter(function (x) {
                                      return !seasonOf(x);
                                    }).map(function (x) {
                                      return x.trim();
                                    }).join(' / ') || name,
                                    season: seasonOf(f.path.join(' ')) || season,
                                    title: f.title,
                                    episode: episodeOf(f.title),
                                    stream: toStream(f.file, f.subtitle, url)
                                  };
                                }).filter(function (i) {
                                  return i.stream;
                                });
                              } else if (inline) {
                                st = toStream(inline.file, inline.subtitle, url);
                                if (st) items.push({
                                  group: name,
                                  season: season,
                                  title: page.title,
                                  episode: null,
                                  stream: st
                                });
                              }
                            }
                            if (items.length) {
                              _context11.n = 28;
                              break;
                            }
                            n = 0;
                            _iterator9 = _createForOfIteratorHelper(players.iframes.slice(0, 6));
                            _context11.p = 22;
                            _loop3 = _regenerator().m(function _loop3() {
                              var src, s, group, _t17;
                              return _regenerator().w(function (_context10) {
                                while (1) switch (_context10.p = _context10.n) {
                                  case 0:
                                    src = _step9.value;
                                    n++;
                                    _context10.p = 1;
                                    _context10.n = 2;
                                    return stream(src, url);
                                  case 2:
                                    s = _context10.v;
                                    group = players.iframes.length > 1 ? name + ' · плеєр ' + n : name;
                                    if (s.items) items = items.concat(s.items.map(function (i) {
                                      return Object.assign({}, i, {
                                        group: i.group === name ? group : i.group,
                                        season: i.season || season,
                                        player: src
                                      });
                                    }));else items.push({
                                      group: group,
                                      season: season,
                                      title: page.title,
                                      episode: null,
                                      stream: s,
                                      player: src
                                    });
                                    _context10.n = 4;
                                    break;
                                  case 3:
                                    _context10.p = 3;
                                    _t17 = _context10.v;
                                    errors.push(new URL(src).hostname + ': ' + _t17.message);
                                  case 4:
                                    return _context10.a(2);
                                }
                              }, _loop3, null, [[1, 3]]);
                            });
                            _iterator9.s();
                          case 23:
                            if ((_step9 = _iterator9.n()).done) {
                              _context11.n = 25;
                              break;
                            }
                            return _context11.d(_regeneratorValues(_loop3()), 24);
                          case 24:
                            _context11.n = 23;
                            break;
                          case 25:
                            _context11.n = 27;
                            break;
                          case 26:
                            _context11.p = 26;
                            _t24 = _context11.v;
                            _iterator9.e(_t24);
                          case 27:
                            _context11.p = 27;
                            _iterator9.f();
                            return _context11.f(27);
                          case 28:
                            if (items.length) {
                              _context11.n = 31;
                              break;
                            }
                            onlyTrailer = noPlayerButTrailer(players);
                            if (!/пройдіть\s+авторизацію|змініть\s+країну|увійдіть,?\s+щоб\s+дивитис|доступн\w*\s+лише\s+(для\s+)?зареєстрован/i.test(parse.stripTags(html))) {
                              _context11.n = 29;
                              break;
                            }
                            throw Object.assign(new Error(name + ': сайт показує лише трейлер — відео доступне тільки з українського IP або після входу в акаунт'), {
                              status: 403
                            });
                          case 29:
                            if (!(onlyTrailer || /soon-tv|скоро\s+(на\s+сайті|вийде)|очікуєм/i.test(html))) {
                              _context11.n = 30;
                              break;
                            }
                            throw Object.assign(new Error(name + ': на сторінці лише трейлер — відео ще не вийшло або сайт не показує його з цього IP (лише з українського)'), {
                              noPlayer: true
                            });
                          case 30:
                            diag = [];
                            if (playlistError) diag.push(playlistError);
                            if (errors.length) diag.push(errors.slice(0, 3).join('; '));else if (players.iframes.length) diag.push('плеєри: ' + players.iframes.length);
                            diag.push('iframe/хости: ' + (players.seen.length ? players.seen.slice(0, 6).join(', ') : 'немає'));
                            if (/Playerjs/i.test(html)) diag.push('є Playerjs');
                            if (!errors.length) _lastFail = {
                              url: url,
                              html: diagSnippet(html),
                              at: Date.now()
                            };
                            throw Object.assign(new Error(name + ': відео на сторінці не знайдено (' + diag.join('; ') + ')'), {
                              noPlayer: true
                            });
                          case 31:
                            filmTitle = String(page.title || '').replace(/\s+(дивит[иь]с[яь]|смотреть|онлайн)(\s.*)?$/i, '');
                            if (items.length > 1 && items.every(function (i) {
                              return !i.season;
                            }) && parse.pageMeta(html, url).type === 'film') {
                              isTrailer = function isTrailer(i) {
                                return /\/(shorts|trailers?)\//i.test(i.stream && i.stream.url || i.url || '');
                              };
                              if (items.some(function (i) {
                                return !isTrailer(i);
                              })) items = items.filter(function (i) {
                                return !isTrailer(i);
                              });
                              items = items.map(function (i) {
                                var voice = String(i.title || '').trim();
                                return Object.assign({}, i, {
                                  group: voice && !/^не визначено$/i.test(voice) && voice !== filmTitle ? voice : i.group,
                                  title: filmTitle || i.title,
                                  episode: null
                                });
                              });
                            }
                            if (items.length === 1 && !items[0].episode && !items[0].season && filmTitle) {
                              items[0] = Object.assign({}, items[0], {
                                title: filmTitle
                              });
                            }
                            return _context11.a(2, {
                              url: url,
                              title: page.title,
                              original: page.original,
                              year: page.year,
                              poster: page.poster,
                              season: season,
                              items: items
                            });
                        }
                      }, _callee1, null, [[22, 26, 27, 28], [13, 15], [11, 18, 19, 20], [4, 7], [2, 9]]);
                    }))));
                }
              }, _callee10);
            }));
            return _loadPage.apply(this, arguments);
          }
          function loadBackup(_x0) {
            return _loadBackup.apply(this, arguments);
          }
          function _loadBackup() {
            _loadBackup = _asyncToGenerator(_regenerator().m(function _callee11(b) {
              var referer, title, season, items, players, n, _iterator0, _step0, _loop4, _iterator1, _step1, e, _t26, _t27, _t28;
              return _regenerator().w(function (_context14) {
                while (1) switch (_context14.p = _context14.n) {
                  case 0:
                    if (!(!b || _typeof(b) !== 'object')) {
                      _context14.n = 1;
                      break;
                    }
                    throw Object.assign(new Error('немає запасу'), {
                      noPlayer: true
                    });
                  case 1:
                    referer = String(b.page || host + '/');
                    title = String(b.title || '');
                    season = seasonOf(title);
                    items = [];
                    players = (b.players || []).filter(function (src) {
                      try {
                        checkUrl(src, true);
                        return true;
                      } catch (e) {
                        return false;
                      }
                    }).slice(0, 6);
                    n = 0;
                    _iterator0 = _createForOfIteratorHelper(players);
                    _context14.p = 2;
                    _loop4 = _regenerator().m(function _loop4() {
                      var src, s, group, _t25;
                      return _regenerator().w(function (_context13) {
                        while (1) switch (_context13.p = _context13.n) {
                          case 0:
                            src = _step0.value;
                            n++;
                            _context13.p = 1;
                            _context13.n = 2;
                            return stream(src, referer);
                          case 2:
                            s = _context13.v;
                            group = players.length > 1 ? name + ' · плеєр ' + n : name;
                            if (s.items) items = items.concat(s.items.map(function (i) {
                              return Object.assign({}, i, {
                                group: i.group === name ? group : i.group,
                                season: i.season || season,
                                player: src
                              });
                            }));else items.push({
                              group: group,
                              season: season,
                              title: title,
                              episode: null,
                              stream: s,
                              player: src
                            });
                            _context13.n = 4;
                            break;
                          case 3:
                            _context13.p = 3;
                            _t25 = _context13.v;
                          case 4:
                            return _context13.a(2);
                        }
                      }, _loop4, null, [[1, 3]]);
                    });
                    _iterator0.s();
                  case 3:
                    if ((_step0 = _iterator0.n()).done) {
                      _context14.n = 5;
                      break;
                    }
                    return _context14.d(_regeneratorValues(_loop4()), 4);
                  case 4:
                    _context14.n = 3;
                    break;
                  case 5:
                    _context14.n = 7;
                    break;
                  case 6:
                    _context14.p = 6;
                    _t26 = _context14.v;
                    _iterator0.e(_t26);
                  case 7:
                    _context14.p = 7;
                    _iterator0.f();
                    return _context14.f(7);
                  case 8:
                    _iterator1 = _createForOfIteratorHelper((b.episodes || []).slice(0, 400));
                    _context14.p = 9;
                    _iterator1.s();
                  case 10:
                    if ((_step1 = _iterator1.n()).done) {
                      _context14.n = 15;
                      break;
                    }
                    e = _step1.value;
                    _context14.p = 11;
                    checkUrl(e.src, true);
                    _context14.n = 13;
                    break;
                  case 12:
                    _context14.p = 12;
                    _t27 = _context14.v;
                    return _context14.a(3, 14);
                  case 13:
                    items.push({
                      group: e.group || name,
                      season: Number(e.season) || null,
                      episode: Number(e.episode) || null,
                      title: e.title || 'Серія ' + e.episode,
                      url: e.src
                    });
                  case 14:
                    _context14.n = 10;
                    break;
                  case 15:
                    _context14.n = 17;
                    break;
                  case 16:
                    _context14.p = 16;
                    _t28 = _context14.v;
                    _iterator1.e(_t28);
                  case 17:
                    _context14.p = 17;
                    _iterator1.f();
                    return _context14.f(17);
                  case 18:
                    items.sort(function (a, b2) {
                      return (a.season || 0) - (b2.season || 0) || (a.episode || 0) - (b2.episode || 0);
                    });
                    if (items.length) {
                      _context14.n = 19;
                      break;
                    }
                    throw Object.assign(new Error(name + ': сайт недоступний, а збережених плеєрів немає'), {
                      noPlayer: true
                    });
                  case 19:
                    return _context14.a(2, {
                      url: referer,
                      title: title,
                      year: b.year,
                      poster: b.poster,
                      season: season,
                      items: items,
                      backup: true
                    });
                }
              }, _callee11, null, [[11, 12], [9, 16, 17, 18], [2, 6, 7, 8]]);
            }));
            return _loadBackup.apply(this, arguments);
          }
          function route(_x1, _x10) {
            return _route.apply(this, arguments);
          }
          function _route() {
            _route = _asyncToGenerator(_regenerator().m(function _callee12(pathname, params) {
              var serial, _t29;
              return _regenerator().w(function (_context15) {
                while (1) switch (_context15.n) {
                  case 0:
                    if (!(pathname === '/online/search')) {
                      _context15.n = 2;
                      break;
                    }
                    serial = params.get('serial');
                    _context15.n = 1;
                    return findPages({
                      title: params.get('title') || '',
                      original: params.get('original') || params.get('title_original') || '',
                      query: params.get('query') || params.get('Query') || '',
                      year: params.get('year') || null,
                      yearEnd: params.get('year_end') || null,
                      serial: serial === null || serial === '' ? undefined : serial === '1' || serial === 'true',
                      titles: params.getAll ? params.getAll('alt') : []
                    });
                  case 1:
                    _t29 = _context15.v;
                    return _context15.a(2, {
                      pages: _t29
                    });
                  case 2:
                    if (!(pathname === '/online/page')) {
                      _context15.n = 3;
                      break;
                    }
                    return _context15.a(2, loadPage(params.get('url') || ''));
                  case 3:
                    if (!(pathname === '/online/stream')) {
                      _context15.n = 4;
                      break;
                    }
                    return _context15.a(2, stream(params.get('url') || '', params.get('referer') ? checkUrl(params.get('referer'), false) : ''));
                  case 4:
                    return _context15.a(2, null);
                }
              }, _callee12);
            }));
            return _route.apply(this, arguments);
          }
          return {
            findPages: findPages,
            loadPage: loadPage,
            loadBackup: loadBackup,
            stream: stream,
            route: route,
            forget: forget,
            lastFail: function lastFail() {
              return _lastFail;
            }
          };
        }
        module.exports = {
          PLAYER_HOSTS: PLAYER_HOSTS,
          decodePlayerjs: decodePlayerjs,
          parseEpisodeLinks: parseEpisodeLinks,
          createOnline: createOnline,
          parsePlayers: parsePlayers,
          parsePlaylist: parsePlaylist,
          parsePlayerjs: parsePlayerjs,
          parseQualities: parseQualities,
          parseSubtitles: parseSubtitles,
          toStream: toStream,
          seasonOf: seasonOf,
          episodeOf: episodeOf
        };
      }],
      "lib/jackett.js": [{}, function (module, exports, require) {
        'use strict';
        function toJackett(r, base) {
          var page = r.page,
            torrent = r.torrent,
            meta = r.meta,
            peers = r.peers;
          var title = torrent.name || page.title;
          if (page.original && title.toLowerCase().indexOf(page.original.toLowerCase()) < 0) title += ' / ' + page.original;
          if (page.year && title.indexOf(String(page.year)) < 0) title += ' (' + page.year + ')';
          if (torrent.label && torrent.label !== torrent.name && title.indexOf(torrent.label) < 0) title += ' [' + torrent.label + ']';
          var serial = /сезон|season|сері[яї]|серии/i.test(torrent.name + ' ' + page.title);
          var created = meta && meta.created ? new Date(meta.created * 1000) : null;
          return {
            Tracker: 'UAKino',
            TrackerId: 'uakino',
            TrackerType: 'public',
            CategoryDesc: serial ? 'TV' : 'Movies',
            Category: serial ? [5000] : [2000],
            Title: title,
            Guid: torrent.url,
            Link: base + '/download?url=' + encodeURIComponent(torrent.url),
            Details: page.url,
            Poster: page.poster || null,
            PublishDate: (created && !isNaN(created) ? created : new Date()).toISOString(),
            Size: meta ? meta.size : 0,
            Files: meta ? meta.files : null,
            Seeders: peers ? peers.seeders : 0,
            Peers: peers ? peers.leechers : 0,
            InfoHash: meta ? meta.infoHash : null,
            MagnetUri: meta ? meta.magnet : null,
            DownloadVolumeFactor: 0,
            UploadVolumeFactor: 1
          };
        }
        module.exports = {
          toJackett: toJackett
        };
      }],
      "lib/search.js": [{
        "./parse": "lib/parse.js"
      }, function (module, exports, require) {
        'use strict';
        var parse = require('./parse');
        function simplify(q) {
          return q.split(/[:–—(]/)[0].replace(/[^0-9a-zA-ZÀ-ɏЀ-ӿ ]+/g, ' ').replace(/\s+/g, ' ').trim();
        }
        function searchDle(_x14, _x15, _x16, _x17) {
          return _searchDle.apply(this, arguments);
        }
        function _searchDle() {
          _searchDle = _asyncToGenerator(_regenerator().m(function _callee13(host, query, fetchText, source) {
            var q, queries, short, errors, ok, _i3, _queries, story, attempts, _i4, _attempts, _attempts$_i, method, url, body, list, err, _t30, _t31;
            return _regenerator().w(function (_context16) {
              while (1) switch (_context16.p = _context16.n) {
                case 0:
                  source = source || {};
                  q = String(query || '').trim();
                  if (!(q.length < 2)) {
                    _context16.n = 1;
                    break;
                  }
                  return _context16.a(2, []);
                case 1:
                  queries = [q];
                  short = simplify(q);
                  if (short.length >= 3 && short.toLowerCase() !== q.toLowerCase()) queries.push(short);
                  errors = [];
                  ok = false;
                  _i3 = 0, _queries = queries;
                case 2:
                  if (!(_i3 < _queries.length)) {
                    _context16.n = 10;
                    break;
                  }
                  story = _queries[_i3];
                  attempts = source.searchPath ? [['GET', host + source.searchPath + encodeURIComponent(story), null]] : [['POST', host + '/index.php?do=search', 'do=search&subaction=search&search_start=0&full_search=0&result_from=1&story=' + encodeURIComponent(story)], ['GET', host + '/index.php?do=search&subaction=search&story=' + encodeURIComponent(story), null]];
                  _i4 = 0, _attempts = attempts;
                case 3:
                  if (!(_i4 < _attempts.length)) {
                    _context16.n = 9;
                    break;
                  }
                  _attempts$_i = _slicedToArray(_attempts[_i4], 3), method = _attempts$_i[0], url = _attempts$_i[1], body = _attempts$_i[2];
                  _context16.p = 4;
                  _t30 = parse;
                  _context16.n = 5;
                  return fetchText(url, method === 'POST' ? {
                    method: method,
                    body: body
                  } : {});
                case 5:
                  list = _t30.parseList.call(_t30, _context16.v, host, source.linkRe);
                  ok = true;
                  if (!list.length) {
                    _context16.n = 6;
                    break;
                  }
                  return _context16.a(2, list);
                case 6:
                  _context16.n = 8;
                  break;
                case 7:
                  _context16.p = 7;
                  _t31 = _context16.v;
                  errors.push(method + ': ' + _t31.message);
                case 8:
                  _i4++;
                  _context16.n = 3;
                  break;
                case 9:
                  _i3++;
                  _context16.n = 2;
                  break;
                case 10:
                  if (ok) {
                    _context16.n = 11;
                    break;
                  }
                  err = new Error('пошук не вдався (' + errors.join('; ') + ')');
                  err.status = 502;
                  throw err;
                case 11:
                  return _context16.a(2, []);
              }
            }, _callee13, null, [[4, 7]]);
          }));
          return _searchDle.apply(this, arguments);
        }
        module.exports = {
          searchDle: searchDle,
          simplify: simplify
        };
      }],
      "lib/sources.js": [{}, function (module, exports, require) {
        'use strict';
        var SOURCES = [{
          id: 'uaserials',
          name: 'UASerials',
          host: 'https://uaserials.my'
        }, {
          id: 'uaflix',
          name: 'UAFlix',
          host: 'https://uafix.net',
          linkRe: /^\/(?!page\/|tags\/|xfsearch\/|user\/|index)[a-z-]+\/[a-z0-9-]+\/$/
        }, {
          id: 'eneyida',
          name: 'Eneyida',
          host: 'https://eneyida.tv'
        }, {
          id: 'uafilm',
          name: 'KlonUA',
          host: 'https://klonua.com'
        }, {
          id: 'kinotron',
          name: 'Kinotron',
          host: 'https://kinotron.tv',
          fallbackFor: 'uafilm'
        }, {
          id: 'animeua',
          name: 'AnimeUA',
          host: 'https://animeua.club',
          anime: true
        }];
        function getSource(id) {
          return SOURCES.filter(function (s) {
            return s.id === id;
          })[0] || null;
        }
        module.exports = {
          SOURCES: SOURCES,
          getSource: getSource
        };
      }]
    };
    var __cache = {};
    function __load(id) {
      if (__cache[id]) return __cache[id].exports;
      var mod = __modules[id];
      var module = __cache[id] = {
        exports: {}
      };
      mod[1](module, module.exports, function (spec) {
        if (!mod[0][spec]) throw new Error('module not bundled: ' + spec);
        return __load(mod[0][spec]);
      });
      return module.exports;
    }
    return __load("lib/client.js");
  }();
  if (window.uaLocalLoaded) return;
  window.uaLocalLoaded = true;
  window.uaLocalVersion = '2.3.1';
  // Lampa adapters based on public catalog formats in CakesTwix/cloudstream-extensions-uk.
  // Only metadata and ordinary player pages are fetched. No Android binaries are loaded.
  // MoviesTape uses a catalog search and a separate PlayerJS frame for each release.
  function moviesTape(src,fetchText){
    var host=src.host;
    function textOf(s){
      var tpl=document.createElement('template');
      tpl.innerHTML=String(s||'');
      return (tpl.content.textContent||'').replace(/\s+/g,' ').trim();
    }
    function norm(s){return textOf(s).toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/g,' ').trim();}
    function search(q){
      var keys=[q.title,q.original].filter(function(t,i,a){return t&&a.indexOf(t)===i;});
      function attempt(index){
        if(!keys[index])return Promise.resolve([]);
        var term=encodeURIComponent(keys[index]);
        return fetchText(host+'/engine/ajax/fastsearch.php?q='+term+'&scope=full&page=1&sort=relevance',
          {xhr:true,referer:host+'/search/?q='+term}).then(function(raw){
          var rows=(typeof raw==='string'?JSON.parse(raw):raw).results||[];
          var seen={},found=[];
          rows.forEach(function(r){
            var path=new URL(r.url,host+'/');
            if(path.origin!==host||!/^\/katalog_(filmiv|serialiv)\//.test(path.pathname)||seen[path.href])return;
            var serial=path.pathname.indexOf('/katalog_serialiv/')===0;
            var title=textOf(r.quick_title||r.title),orig=textOf(r.original_title);
            var score=0;
            keys.forEach(function(key){
              var value=norm(key);
              [norm(title),norm(orig)].forEach(function(t){
                if(t&&value&&t===value)score=Math.max(score,100);
                else if(value&&(' '+t+' ').indexOf(' '+value+' ')>=0)score=Math.max(score,65);
              });
            });
            if(!score||!title)return;
            if(!!q.serial!==serial)score-=40;
            if(q.year&&r.year)score+=Number(q.year)===Number(r.year)?8:-18;
            seen[path.href]=true;
            found.push({url:path.href,title:title,type:serial?"serial":"film",original:orig,year:r.year,poster:r.image,score:score});
          });
          return found.sort(function(a,b){return b.score-a.score;});
        }).catch(function(){return [];}).then(function(rows){
          if(index+1>=keys.length||(rows.length&&rows[0].score>=80))return rows;
          return attempt(index+1).then(function(other){
            return other.length&&(!rows.length||other[0].score>rows[0].score)?other:rows;
          });
        });
      }
      return attempt(0);
    }
    function checked(path,base){
      var url=new URL(path,base);
      if(!/^https:\/\/(?:creavio\.online|sniplyo\.online|moviestape\.lat)$/.test(url.origin))throw Error('MoviesTape · непідтримуваний плеєр');
      return url.href;
    }
    function loadPage(url){
      return fetchText(url,{}).then(function(html){
        var tpl=document.createElement('template');
        tpl.innerHTML=html;
        var frame=tpl.content.querySelector('iframe#pl[src],.video iframe[src*="stream.php"]');
        if(!frame)throw Error('MoviesTape · немає плеєра');
        var player=checked(frame.getAttribute('src'),url);
        var dub=html.match(/Переклад\s*:\s*<\/strong>\s*([^<]+)/i);
        var voice=dub?textOf(dub[1]):'MoviesTape';
        var series=url.indexOf('/katalog_serialiv/')>=0;
        var items=[];
        function parse(nodes,season,group){
          nodes.forEach(function(node,i){
            var title=textOf(node.title),m=title.match(/(?:сезон\s*(\d+)|(\d+)\s*сезон)/i);
            if(Array.isArray(node.folder)){
              var special=/спецвипуск/i.test(title);
              parse(node.folder,m?Number(m[1]||m[2]):special?'0':season,m||special?group:title||group);
              return;
            }
            if(!node.file||/трейлер/i.test(title))return;
            var quality={},best='',height=-1;
            String(node.file).split(/,(?=\s*\[)/).forEach(function(part){
              var label=part.match(/^\s*\[([^\]]+)\]\s*/);
              var link=checked(part.replace(/^\s*\[[^\]]+\]\s*/,'').trim(),player);
              var h=resolution(label&&label[1]);
              if(label)quality[label[1]]=link;
              if(h>height){height=h;best=link;}
            });
            var ep=title.match(/^(?:серія\s*)?(\d+)/i);
            items.push({title:title||'Дивитися',group:group,season:season,episode:series?(ep?Number(ep[1]):i+1):null,
              stream:{url:best,height:height,quality:Object.keys(quality).length?quality:null}});
          });
        }
        return fetchText(player,{referer:url}).then(function(raw){
          var m=raw.match(/\b(pl|file)\s*:\s*["']([^"']+)["']/i);
          if(!m)throw Error('MoviesTape · джерело не надало відео');
          var path=m[2].replace(/\\\//g,'/');
          if(m[1].toLowerCase()==='file')return [{file:path}];
          return fetchText(checked(path,player),{referer:player}).then(function(data){
            return typeof data==='string'?JSON.parse(data):data;
          });
        }).then(function(nodes){
          if(!Array.isArray(nodes))throw Error('MoviesTape · формат плейлиста не підтримується');
          parse(nodes,null,voice);
          return {items:items};
        });
      });
    }
    return {findPages:search,loadPage:loadPage};
  }
  var extraSites=[
    ['moviestape','MoviesTape','moviestape.lat'],
    ['bamboo','BambooUA','bambooua.com','article.swiper-slide','a.link-title','h2.label-3'],
    ['cikava','Цікава Ідея','cikava-ideya.top','.th-item','.th-in','.th-title'],
    ['doramy','Doramy World','doramy.world','article.type-dorama,article.type-show,article.type-film','h3.post-title a','h3.post-title span'],
    ['vezha','KinoVezha','kinovezha.tv','.movie-item','.movie-item__link','.movie-item__title'],
    ['serialno','Serialno','serialno.tv','.th-item','.th-in','.th-title'],
    ['ufdub','UFDub','ufdub.com','.short','.short-t','.short-t'],
    ['cx','UAKino CX','uakino.cx','.grid-items__item,.item','a.item__title,a[href]','.item__title'],
    ['animeon','AnimeON','animeon.club'],
    ['kinostrain','KinoStrain','kinostrain.com'],
    ['unimay','Unimay','api.unimay.media']
  ];
  extraSites.forEach(function(d){
    UAKinoLib.SOURCES.push({id:d[0],name:d[1],host:'https://'+d[2],adapter:d});
  });
  var kinoIndex, kinoUrl='https://raw.githubusercontent.com/lampac-nextgen/lampac/main/Core/data/kinoukr.json';
  var additions={kinoukr:['KinoUkr','kinoukr.tv'],ufme:['UAFilm','uafilm.me'],
    petlura:['UASerials.fm','uaserials.fm'],mikai:['Mikai','api.mikai.me']};
  Object.keys(additions).forEach(function(id){
    UAKinoLib.SOURCES.push({id:id,name:additions[id][0],host:'https://'+additions[id][1],extra:true});
  });
  // A missing metadata service must never prevent ordinary playback.
  function optional(task,ms,fallback){
    return new Promise(function(done){
      var timer=setTimeout(function(){done(fallback);},ms);
      Promise.resolve().then(task).then(function(v){clearTimeout(timer);done(v);},
        function(){clearTimeout(timer);done(fallback);});
    });
  }
  function metaJson(url){
    return request(url,{}).then(function(data){return typeof data==='string'?JSON.parse(data):data;});
  }
  function tmdbMeta(movie,path,language){
    return optional(function(){
      return new Promise(function(ok,fail){
        var api=Lampa.Api&&Lampa.Api.sources&&Lampa.Api.sources.tmdb;
        if(api&&api.get)return api.get(path,language?{langs:language}:{},ok,fail,{life:1440});
        if(!Lampa.TMDB||!Lampa.TMDB.api||!Lampa.TMDB.key)return ok(null);
        var net=new Lampa.Reguest();
        net.timeout(3000);
        var join=path.indexOf('?')<0?'?':'&';
        net.silent(Lampa.TMDB.api(path+join+'api_key='+encodeURIComponent(Lampa.TMDB.key())+
          (language?'&language='+encodeURIComponent(language):'')),ok,fail);
      });
    },3200,null);
  }
  // Cache only compact public title data, never TMDB URLs or API credentials.
  var titleCache=new Map();
  function titleInfo(movie,serial){
    var id=movie.tmdb_id||movie.themoviedb_id||((!movie.source||/^(tmdb|cub)$/i.test(movie.source))&&movie.id);
    if(!/^[1-9]\d*$/.test(String(id))||!enabled('ual_tmdb_titles'))return Promise.resolve(null);
    var path=(serial?'tv/':'movie/')+id,entry=titleCache.get(path);
    var known=movie.imdb_id||(movie.external_ids||{}).imdb_id;
    function checked(info){return info&&known&&info.imdb&&known!==info.imdb?null:info;}
    if(entry&&entry.until>Date.now())return entry.promise.then(checked);
    entry={until:Date.now()+1800000};
    entry.promise=tmdbMeta(movie,path+'?append_to_response=translations,alternative_titles,external_ids','uk-UA').then(function(data){
      if(!data||String(data.id)!==String(id))return null;
      var imdb=(data.external_ids||{}).imdb_id||data.imdb_id;
      function name(v){
        var t=v&&(v.title||v.name);
        return typeof t==='string'&&t.length<=180&&!/[<>]/.test(t)?t.trim():'';
      }
      var uk='',en='',others=[],translations=(data.translations||{}).translations,alt=data.alternative_titles||{};
      (Array.isArray(translations)?translations:[]).forEach(function(t){
        var n=t&&name(t.data);
        if(!n)return;
        if(t.iso_639_1==='uk'&&(!uk||t.iso_3166_1==='UA'))uk=n;
        if(t.iso_639_1==='en'&&(!en||t.iso_3166_1==='US'))en=n;
      });
      if(!uk)uk=name(data);
      var titles=alt.titles||alt.results;
      (Array.isArray(titles)?titles:[]).forEach(function(a){
        var n=name(a);
        if(!n||!/^(UA|US|GB|JP|KR|CN)$/.test(a.iso_3166_1))return;
        if(!uk&&a.iso_3166_1==='UA')uk=n;
        else if(others.length<6&&others.indexOf(n)<0)others.push(n);
      });
      return {uk:uk,en:en,others:others,imdb:/^tt\d+$/.test(imdb)?imdb:''};
    }).catch(function(){return null;});
    entry.promise.then(function(value){if(!value)entry.until=Date.now()+30000;});
    if(titleCache.size>=64)titleCache.delete(titleCache.keys().next().value);
    titleCache.set(path,entry);
    return entry.promise.then(checked);
  }
  function releaseNumber(c){
    if(c.source!=='hikka_ua')return 1;
    var plan=releasePlan(c);
    if(plan)return plan.mal.indexOf(+c.mal_id)+1;
    var names=[c.original_name,c.name,c.slug,c.seasons&&c.seasons[0]&&c.seasons[0].name].join(' ').replace(/[-_]/g,' ');
    var hint=names.match(/(?:^|\s)(?:season|сезон|s)\s*0*([1-9]\d?)\b/i)||names.match(/(?:^|\s)([1-9]\d?)(?:nd|rd|th|st)?\s+(?:season|сезон)/i);
    return hint?+hint[1]:1;
  }
  // A standalone release can use S01 locally, even for the second Hikka season.
  function hikkaRelease(c,p){
    if(c.source!=='hikka_ua'||!p)return 0;
    var slug=c.slug||(/^hua_/.test(c.id)?c.id.slice(4):''),mal=+(c.mal_id||c.myanimelist_id);
    var bySlug=!!(p.hikkaSlug&&slug),byMal=+p.malId>0&&mal>0;
    if(bySlug&&p.hikkaSlug!==slug||byMal&&+p.malId!==mal)return -1;
    return bySlug||byMal?1:0;
  }
  // Verified regular releases only. Counts exclude recaps, specials and announcements.
  // Keep both standalone plugins in sync (checked by the release tests).
  function releasePlan(c){
    if(!c||c.method==='movie'||c.media_type==='movie')return null;
    var tm=+(c.tmdb_id||c.themoviedb_id||(/^(tmdb|cub|lnum|num)$/i.test(c.source||'tmdb')&&c.id));
    var kb=+(c.kinobaza_id||(/^kb_/.test(c.id)&&c.id.slice(3)));
    var imdb=+String(c.imdb_id||(c.external_ids||{}).imdb_id||'').replace(/^tt/i,'');
    if(!releasePlan.list)releasePlan.list=[
      {tm:127532,kb:301053,imdb:21209876,slug:'solo-leveling',mal:[52299,58567],sizes:[12,13]},
      {tm:204832,kb:319653,imdb:21209804,slug:'mashle-magic-and-muscles',mal:[52211,55813],sizes:[12,12]},
      {tm:220542,kb:326638,imdb:26743760,slug:'the-apothecary-diaries',mal:[54492,58514,61987],sizes:[24,24,12]},
      {tm:73223,kb:142116,imdb:7441658,slug:'black-clover',mal:[34572,61967],sizes:[170,13]}
    ];
    if(!releasePlan.cache){
      releasePlan.cache=[];
      try{
        var saved=window.Lampa.Storage.get('ua_verified_seasons_v1',[]);
        if(Array.isArray(saved))saved.slice(-64).forEach(function(p){rememberPlan(p,false);});
      }catch(ignore){}
    }
    var plans=releasePlan.list;
    for(var i=0;i<plans.length;i++){
      var p=plans[i];
      if(c.source==='hikka_ua'){
        if(p.mal.indexOf(+c.mal_id)>=0)return p;
      }else if(tm>0?tm===p.tm:kb>0?kb===p.kb:imdb===p.imdb)return p;
    }
    // Learned layouts are bound to exact identifiers, never to a similar name.
    if(c.source==='hikka_ua')return releasePlan.cache.find(function(r){return r.mal.indexOf(+c.mal_id)>=0;})||null;
    if(tm>0)return releasePlan.cache.find(function(r){return r.tm===tm;})||null;
    return null;
  }
  function rememberPlan(p,save){
    if(!p||!Number.isSafeInteger(p.tm)||p.tm<1||!Array.isArray(p.mal)||!Array.isArray(p.sizes)||
       p.mal.length<2||p.mal.length>10||p.sizes.length!==p.mal.length||
       !p.mal.every(function(m,i){return Number.isSafeInteger(m)&&m>0&&p.mal.indexOf(m)===i;})||
       !p.sizes.every(function(n){return Number.isInteger(n)&&n>0&&n<=500;}))return false;
    if(!releasePlan.cache)releasePlan({});
    var cache=releasePlan.cache;
    if(releasePlan.list.concat(cache).some(function(r){
      return r.tm===p.tm||r.mal.some(function(m){return p.mal.indexOf(m)>=0;});
    }))return false;
    cache.push({tm:p.tm,mal:p.mal.slice(),sizes:p.sizes.slice()});
    if(cache.length>64)cache.shift();
    if(save)try{window.Lampa.Storage.set('ua_verified_seasons_v1',cache.slice());}catch(ignore){}
    return true;
  }
  function releaseOffset(p,s){
    var n=0;
    for(var i=0;i<s-1&&i<p.sizes.length;i++)n+=p.sizes[i];
    return n;
  }
  function absoluteEpisode(p,n){
    if(!Number.isInteger(n)||n<1)return null;
    for(var i=0;i<p.sizes.length;i++){
      if(n<=p.sizes[i])return {s:i+1,n:n};
      n-=p.sizes[i];
    }
    return null;
  }
  function animeMap(movie,serial,externalId){
    var plan=serial&&releasePlan(movie);
    var links,dates={},parts=[],seasons=(movie.seasons||[]).filter(function(s){return s.season_number>0;})
      .sort(function(a,b){return a.season_number-b.season_number;});
    var anime=movie.original_language==='ja'||(movie.genres||movie.genre_ids||[]).some(function(g){return (g.id||g)===16;});
    var tmdb=/^\d+$/.test(movie.id)&&(!movie.source||/^(tmdb|cub)$/i.test(movie.source));
    function lookup(){
      if(links)return links;
      var imdb=movie.imdb_id||(movie.external_ids||{}).imdb_id||externalId;
      var malId=Number(movie.mal_id||movie.myanimelist_id);
      // Ignore announced cours and extras in the quick search. These releases
      // also work offline when the external ID resolver times out.
      if(plan)return Promise.resolve(plan.mal.map(function(mal,i){
        return {myanimelist:mal,'themoviedb-season':i+1,media:'TV'};
      }).filter(function(r){return movie.source!=='hikka_ua'||+r.myanimelist===malId;}));
      if(!anime&&!malId&&!((movie.origin_country||[]).indexOf('JP')>=0&&imdb))return Promise.resolve([]);
      links=optional(function(){
        if(malId>0)return [{myanimelist:malId}];
        var ids=imdb||!tmdb?Promise.resolve({imdb_id:imdb}):tmdbMeta(movie,(serial?'tv/':'movie/')+movie.id+'/external_ids');
        return ids.then(function(data){
          if(!data||!/^tt\d+$/.test(data.imdb_id))return [];
          return metaJson('https://arm.haglund.dev/api/v2/imdb?id='+data.imdb_id).then(function(rows){
            var seen={};
            return rows.filter(function(r){
              if(!Number(r.myanimelist)||seen[r.myanimelist]||r.imdb!==data.imdb_id)return false;
              if(serial?r.media==='MOVIE':r.media!=='MOVIE')return false;
              if(tmdb&&r.themoviedb&&+r.themoviedb!==+movie.id)return false;
              seen[r.myanimelist]=true;return true;
            });
          });
        });
      },5100,[]);
      return links;
    }
    function place(a,ref){
      var date=Date.parse(a.startDate),s=ref&&ref['themoviedb-season'];
      var mal=+(a.externalLinks||{}).malId;
      if(plan&&plan.mal.indexOf(mal)>=0)return plan.mal.indexOf(mal)+1;
      if(s==null&&/^(ova|special)$/i.test(a.format))s=0;
      if(s==null){
        seasons.forEach(function(v){
          if(Date.parse(v.air_date)<=date+2*86400000)s=v.season_number;
        });
      }
      if(s==null){
        var match=String(a.slug||'').match(/(?:^|-)(?:(\d+)-sezon|sezon-(\d+))(?:-|$)/);
        if(match)s=Number(match[1]||match[2]);
        else if(movie.number_of_seasons===1||!seasons.length)s=1;
      }
      return s==null?null:Number(s);
    }
    // Learn only complete series backed by identical TMDB, IMDb and MAL IDs.
    // A partial response, a second cour without a season number, or a recap
    // must never shift the saved history of a different release.
    function learn(rows,records,refs){
      if(plan||!serial||!tmdb||rows.length<2||rows.length>10||rows.length!==refs.length)return;
      var layout={tm:+movie.id,sizes:[],mal:[]},total=0,previous=0;
      var imdb=movie.imdb_id||(movie.external_ids||{}).imdb_id||externalId;
      if(!/^tt[0-9]+$/.test(imdb))return;
      for(var i=0;i<rows.length;i++){
        var p=rows[i],a=records[p.url],ids=a.externalLinks||{},ref=refs.find(function(r){return +r.myanimelist===+p.mal;});
        var info=(a.details||{}).episodesInformation||{},date=Date.parse(a.startDate);
        if(!ref||ref.media!=='TV'||+ref.themoviedb!==layout.tm||ref.imdb!==imdb||
           ids.imdbId!==imdb||+ids.malId!==+p.mal||a.status!=='finished'||a.format!=='tv'||
           !(date>previous)||!Number.isInteger(+info.episodes)||+info.episodes<1||+info.episodes!==+info.episodesAired)return;
        var s=+ref['themoviedb-season'];
        if(s!==i+1){
          var hint=String(ids.hikkaSlug||'').match(/-(\d+)(?:nd|rd|th|st)-season-/);
          if(s!==1||!hint||+hint[1]!==i+1||/-(part|cour)-/.test(ids.hikkaSlug))return;
        }
        layout.mal.push(+p.mal);layout.sizes.push(+info.episodes);total+=+info.episodes;previous=date;
      }
      if(total!==+movie.number_of_episodes||!seasons.length)return;
      if(seasons.length===1){
        if(+seasons[0].season_number!==1||+seasons[0].episode_count!==total)return;
      }else if(seasons.length!==rows.length||!seasons.every(function(r,i){
        return +r.season_number===i+1&&+r.episode_count===layout.sizes[i];
      }))return;
      if(!rememberPlan(layout,true))return;
      plan=layout;
      rows.forEach(function(p,i){p.season=i+1;});
      if(window.SyncEpisodes&&window.SyncEpisodes.registerLayout)window.SyncEpisodes.registerLayout(layout);
    }
    function prepare(rows,records,refs){
      learn(rows,records,refs);
      var bySeason={};
      parts=rows.map(function(p){
        var a=records[p.url],s=p.season,part={mal:Number((a.externalLinks||{}).malId),season:s,
          start:Date.parse(a.startDate),count:Number(((a.details||{}).episodesInformation||{}).episodes)||0,offset:0};
        a.uaPart=part;
        (bySeason[s]||(bySeason[s]=[])).push(part);
        return part;
      });
      Object.keys(bySeason).forEach(function(k){
        var offset=0;
        bySeason[k].sort(function(a,b){return a.start-b.start;}).forEach(function(p){p.offset=offset;offset+=p.count;});
      });
    }
    function layout(a){
      var p=a.uaPart||{season:place(a),offset:0,start:Date.parse(a.startDate)};
      var s=p.season,info=seasons.filter(function(v){return v.season_number===s;})[0];
      var needsDate=!plan&&tmdb&&s!=null&&isFinite(p.start)&&(!s||p.offset||!info||Math.abs(Date.parse(info.air_date)-p.start)>2*86400000);
      if(needsDate&&!dates[s])dates[s]=tmdbMeta(movie,'tv/'+movie.id+'/season/'+s);
      if(plan&&plan.mal.indexOf(+(a.externalLinks||{}).malId)>=0){
        return Promise.resolve(function(num){return {season:s,number:num};});
      }
      return Promise.resolve(dates[s]).then(function(data){
        var eps=(data&&data.episodes)||[],gap=15,index=-1;
        eps.forEach(function(e,i){
          var delta=Math.abs(Date.parse(e.air_date)-p.start)/86400000;
          if(delta<gap){index=i;gap=delta;}
        });
        if(index>=0)p.offset=index;
        return function(num){
          var pos=num-1+p.offset,season=s,number=pos+1;
          if(eps[pos])number=eps[pos].episode_number;
          else if(info&&s>0){
            for(var i=seasons.indexOf(info);i<seasons.length-1;i++){
              var size=Number(seasons[i].episode_count);
              if(!size||pos<size)break;
              pos-=size;season=seasons[i+1].season_number;number=pos+1;
            }
          }
          return {season:season,number:number};
        };
      });
    }
    function identify(it,season){
      if(it.mal&&it.malEpisode)return Promise.resolve([it.mal,it.malEpisode]);
      if(!serial||!season||!it.episode||(!anime&&!parts.length))return Promise.resolve(null);
      return lookup().then(function(rows){
        var matching=rows.filter(function(r){return r['themoviedb-season']===Number(season);});
        var candidates=parts.filter(function(p){return p.season===Number(season)&&p.mal&&it.episode>p.offset&&(!p.count||it.episode<=p.offset+p.count);});
        if(candidates.length===1&&season!=='0'&&(!matching.length||matching.some(function(r){return r.myanimelist===candidates[0].mal;})))
          return [candidates[0].mal,it.episode-candidates[0].offset];
        if(matching.length===1&&season!=='0')return [matching[0].myanimelist,it.episode];
        var main=rows.filter(function(r){return r.media==='TV'&&r['themoviedb-season']==null;});
        if(main.length===1&&Number(season)===1)return [main[0].myanimelist,it.episode];
      });
    }
    function skips(it,season){
      return optional(function(){
        return identify(it,season).then(function(pair){
          if(!pair||!pair.every(function(v){return /^[1-9]\d*$/.test(v);}))return [];
          return metaJson('https://api.aniskip.com/v2/skip-times/'+pair.join('/')+'?types=op&types=ed&episodeLength=0').then(function(data){
            var out=[],seen={};
            (data.results||[]).forEach(function(r){
              var t=r.interval||{},start=t.startTime,end=t.endTime;
              if(!/^(op|ed)$/.test(r.skipType)||seen[r.skipType]||typeof start!=='number'||typeof end!=='number'||
                 !(start>=0&&end>start&&end-start<=300)||r.episodeLength&&end>r.episodeLength+1)return;
              seen[r.skipType]=true;out.push({start:start,end:end});
            });
            return out.sort(function(a,b){return a.start-b.start;});
          });
        });
      },1800,[]);
    }
    // A MAL release may be just one cour. Promote it only when the provider
    // gives a unique season for the same series, never by title alone.
    function match(rows){
      if(!serial)return Promise.resolve(rows);
      return lookup().then(function(refs){
        return rows.filter(function(p){
          if(!p.malId)return true;
          if(plan){
            var release=plan.mal.indexOf(+p.malId)+1;
            if(!release||movie.source==='hikka_ua'&&+p.malId!==+movie.mal_id)return false;
            p.season=release;p.mal=+p.malId;p.score=120;p.releaseOnly=true;
            return true;
          }
          var ref=refs.find(function(r){return +r.myanimelist===+p.malId;});
          if(!ref)return true;
          var s=+ref['themoviedb-season'];
          if(s>0&&refs.filter(function(r){return +r['themoviedb-season']===s;}).length===1&&
             tmdb&&+ref.themoviedb===+movie.id&&seasons.some(function(v){return +v.season_number===s;})){
            p.season=s;p.mal=+p.malId;p.score=120;p.releaseOnly=true;
          }
          return true;
        });
      });
    }
    return {lookup:lookup,place:place,prepare:prepare,layout:layout,skips:skips,match:match,plan:plan};
  }
  function extraClient(src,fetchText,base){
    var id=src.id,host=src.host,records=Object.create(null),serial,mapping;
    function json(url){return fetchText(url,{}).then(function(s){return typeof s==='string'?JSON.parse(s):s;});}
    function norm(s){return String(s||'').toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi,' ').trim();}
    function row(title,original,url,year,data){
      if(data)records[url]=data;
      return {title:title||original,original:original,url:url,year:year};
    }
    function htmlSearch(h,key){
      return fetchText(h+'/index.php?do=search&subaction=search&story='+key,{}).then(function(text){
        var tpl=document.createElement('template');tpl.innerHTML=text;
        var selector=id==='ufme'?'a.card-link__style':'.short-item';
        var rows=[];
        Array.prototype.forEach.call(tpl.content.querySelectorAll(selector),function(el){
          var a=el.querySelector('a.short-img')||el,t=el.querySelector('.th-title')||a,o=el.querySelector('.th-title-oname');
          var u=new URL(a.getAttribute('href')||'/',h);
          if(u.origin===h&&/\.html$/.test(u.pathname)){
            var card=row(t.textContent.trim(),o&&o.textContent.trim(),u.href);
            var detail=id==='ufme'?el.parentNode.nextElementSibling:null;
            var text=detail?detail.textContent:'';
            var y=text.match(/(?:Рік виходу\s*:|Фільм,|Серіал,)\s*((?:19|20)\d\d)/i);
            if(y)card.year=Number(y[1]);
            if(id==='ufme'&&/Фільм,|Серіал,/i.test(text))card.type=/Серіал,/i.test(text)?'serial':'film';
            rows.push(card);
          }
        });
        return rows;
      });
    }
    function search(q){
      var k=encodeURIComponent(q);
      if(id==='kinoukr'){
        if(!kinoIndex)kinoIndex=json(kinoUrl).then(function(db){
          return Object.keys(db).filter(function(path){return /^[\w.-]+\.html$/.test(path);}).map(function(path){
            var r=db[path];return {path:path,r:r,n:norm(r.name),o:norm(r.eng_name)};
          });
        }).catch(function(e){kinoIndex=null;throw e;});
        return kinoIndex.then(function(data){
          var needle=norm(q);
          return data.filter(function(x){return needle&&(x.n.indexOf(needle)>=0||x.o.indexOf(needle)>=0);})
            .map(function(x){var p=row(x.r.name,x.r.eng_name,host+'/'+x.path,x.r.year,x.r);
              p.imdb=x.r.imdb_id;p.tmdb=x.r.tmdb_id;
              if(x.r.ashdi)p.type=/^serial/.test(x.r.ashdi)?'serial':'film';
              return p;});
        });
      }
      if(id==='mikai')return json(host+'/v1/anime/search?page=1&limit=24&sort=year&order=desc&name='+k).then(function(d){
        return (d.result||[]).filter(function(a){return a.id&&!a.isDisabled;}).map(function(a){
          var n=a.details.names;
          var p=row(n.name,n.nameEnglish||n.nameNative,'https://mikai.me/anime/'+Number(a.id)+'-'+encodeURIComponent(a.slug||'anime'),a.year,a);
          var ids=a.externalLinks||{};
          p.malId=ids.malId;p.hikkaSlug=ids.hikkaSlug;
          return p;
        });
      });
      return htmlSearch(host,k);
    }
    function findPages(q){
      serial=q.serial;
      var first=q.title||q.original;
      var keys=[first,q.original].concat(q.titles||[]).map(norm).filter(Boolean);
      function rank(rows){
        var seen=Object.create(null);
        return rows.filter(function(p){
          if(seen[p.url])return false;
          seen[p.url]=true;p.score=0;
          [p.title,p.original,p.nativeTitle].forEach(function(t){
            String(t||'').split(/\s+\/\s+/).forEach(function(part){
              var n=norm(part);
              keys.forEach(function(key){
                if(n===key)p.score=100;
                else if(key.length>=4&&(' '+n+' ').indexOf(' '+key+' ')>=0)p.score=Math.max(65,p.score);
              });
            });
          });
          if(p.score&&q.year&&p.year&&Math.abs(Number(p.year)-Number(q.year))>1)p.score-=40;
          return p.score>0;
        }).sort(function(a,b){return b.score-a.score;});
      }
      function byName(){
        return search(first).then(rank).then(function(rows){
          if(!rows.length&&q.hikkaSeason>1&&uaTerm(first)!==first){
            return search(uaTerm(first)).then(function(candidates){
              var base=norm(uaTerm(first));
              return candidates.filter(function(p){
                var name=norm(p.title);
                if(!base||name.indexOf(base)!==0)return false;
                p.score=75;p.needsRelease=true;
                return true;
              });
            });
          }
          return rows.length||!q.original||norm(first)===norm(q.original)?rows:search(q.original).then(rank);
        });
      }
      if(id!=='mikai'||!q.mapping)return byName();
      mapping=q.mapping;
      return mapping.lookup().then(function(refs){
        var found=[],next=0;
        function worker(){
          if(next>=refs.length)return;
          var ref=refs[next++];
          return search(String(ref.myanimelist)).then(function(rows){
            rows.forEach(function(p){
              var a=records[p.url];
              if(Number((a.externalLinks||{}).malId)!==Number(ref.myanimelist))return;
              p.score=120;p.mal=ref.myanimelist;
              if(serial)p.season=mapping.place(a,ref);
              found.push(p);
            });
          }).catch(function(){}).then(worker);
        }
        // searchOne already accounts for time waiting in the serial Android
        // queue. A separate wall-clock timeout used to discard valid MAL hits.
        return Promise.all([worker(),worker(),worker()]).then(function(){
          if(!found.length)return byName().then(mapping.match);
          var rows=found.slice().sort(function(a,b){return Date.parse(records[a.url].startDate)-Date.parse(records[b.url].startDate);});
          mapping.prepare(rows,records,refs);
          var groups=Object.create(null);
          return rows.filter(function(p){
            if(!serial||p.season==null)return true;
            var key=String(p.season);
            if(groups[key]){groups[key].push(p.url);return false;}
            groups[key]=records[p.url].uaParts=[p.url];
            return true;
          });
        });
      });
    }
    function loadPage(url,partOnly){
      var d=records[url];
      if(!partOnly&&d&&d.uaParts&&d.uaParts.length>1){
        return Promise.all(d.uaParts.map(function(u){return loadPage(u,true);})).then(function(pages){
          var items=[];
          pages.forEach(function(p){items=items.concat(p.items);});
          return {items:items.sort(function(a,b){return a.episode-b.episode;}),web:url};
        });
      }
      function web(){return {items:[],web:url};}
      if(id==='mikai')return Promise.all([json(host+'/public/v1/anime/'+Number(d.id)+'/player'),
        serial&&mapping?mapping.layout(d):null]).then(function(pair){
        var v=pair[0],layout=pair[1];
        var ids=((v.result||{}).anime||{}).ids||{};
        if(+ids.mal&&+(d.externalLinks||{}).malId&&+ids.mal!==+d.externalLinks.malId)throw Error('Інший реліз Mikai');
        var items=[];
        ((v.result||{}).releases||[]).forEach(function(r){
          var voice=(r.teams||[]).map(function(t){return t.name;}).join(' + ')||src.name;
          if(r.kind==='subtitles'||r.kind==='sub')voice='Субтитри · '+voice;
          (r.episodes||[]).forEach(function(ep){
            var link=(ep.sources||[]).map(function(s){return String(s.embedUrl||'').replace(/^\/\//,'https://');})
              .filter(function(u){return /^https:\/\/(ashdi\.vip|tortuga\.(tw|wtf|vip))\//i.test(u);})[0];
            if(!link)return;
            var num=Number(ep.number),pos=layout?layout(num):{season:1,number:num};
            if(serial&&!(num>0))return;
            items.push({group:voice,episode:serial?pos.number:null,season:serial?pos.season:null,
              referrer:url,syncVerified:!!d.uaPart,mal:Number(ids.mal||(d.externalLinks||{}).malId),malEpisode:serial?num:null,
              title:serial?'Серія '+pos.number:d.details.names.name,url:link});
          });
        });
        return {items:items,web:url,malId:ids.mal,hikkaSlug:ids.hikka};
      }).catch(web);
      if(id==='petlura')return base.loadPage(url).catch(web);
      function tryPlayers(links){
        function next(i){
          if(!links[i])return Promise.resolve(web());
          return base.stream(links[i],url).then(function(v){
            if(v.items&&v.items.length)return {items:v.items,web:url};
            if(v.url&&!serial)return {items:[{group:src.name,stream:v}],web:url};
            return next(i+1);
          },function(){return next(i+1);});
        }
        return next(0);
      }
      if(id==='kinoukr'){
        var links=[];
        if(/^(vod|serial)\/\d+$/.test(d.ashdi))links.push('https://ashdi.vip/'+d.ashdi);
        if(/^(vod|embed)\/\d+$/.test(d.tortuga))links.push('https://tortuga.tw/'+d.tortuga);
        return tryPlayers(links);
      }
      return fetchText(url,{}).then(function(text){
        var links=[],tpl=document.createElement('template');tpl.innerHTML=text;
        Array.prototype.forEach.call(tpl.content.querySelectorAll('[data-player-backup-url],iframe[src],[data-player-url]'),function(el){
          ['data-player-backup-url','src','data-player-url'].forEach(function(attr){
            var link=el.getAttribute(attr);
            if(/^https:\/\/(hdvbua\.pro|ashdi\.vip)\//i.test(link)&&links.indexOf(link)<0)links.push(link);
          });
        });
        return tryPlayers(links);
      },web);
    }
    return {findPages:findPages,loadPage:loadPage,stream:base.stream};
  }
  function uaTerm(t){
    return String(t||'').replace(/\s*[-–—:,(]*\s*(?:\d+(?:st|nd|rd|th)?\s*(?:сезон|season)|(?:сезон|season)\s*\d+)\s*\)?$/i,'').trim()||t;
  }
  function alternateClient(src,fetchText,base){
    var mirror={id:src.id,name:src.name,host:'https://uaserials.com',
      adapter:['','','','.uas-card','a[href]','.uas-card__title']};
    var second=catalogClient(mirror,fetchText,UAKinoLib.createClient({source:mirror,fetchText:fetchText}).online);
    var chosen=base;
    return {
      findPages:function(q){
        return second.findPages(q).catch(function(err){
          return [];
        }).then(function(rows){
          if(rows.length){chosen=second;return rows;}
          return base.findPages(q);
        });
      },
      loadPage:function(u){return chosen.loadPage(u);},
      stream:function(u,r){return chosen.stream(u,r);}
    };
  }
  function catalogClient(src,fetchText,base){
    if(src.id==='moviestape')return moviesTape(src,fetchText);
    var id=src.id,host=src.host,d=src.adapter,enc=encodeURIComponent,targetSeason;
    function json(url){return fetchText(url,{}).then(function(v){return typeof v==='string'?JSON.parse(v):v;});}
    function doc(html){
      var tpl=document.createElement('template');
      tpl.innerHTML=html;
      return tpl.content;
    }
    function all(root,sel){return Array.prototype.slice.call(root.querySelectorAll(sel));}
    function norm(s){return String(s||'').toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi,' ').trim();}
    function absolute(path){
      if(!path)return '';
      try{var url=new URL(path,host+'/');return url.protocol==='https:'?url.href:'';}catch(e){return '';}
    }
    function number(t){return Number((String(t).match(/\d+/)||[])[0])||null;}
    function page(title,path,original,year){
      return {title:String(title||'').trim(),url:absolute(path),original:original||'',year:year||''};
    }
    function cards(html){
      return all(doc(html),d[3]).map(function(el){
        var a=(el.matches(d[4])?el:el.querySelector(d[4]))||el.querySelector('a[href]');
        var t=el.querySelector(d[5])||a;
        if(!a||!t)return null;
        var title=t.textContent.trim()||t.getAttribute('alt')||a.getAttribute('title');
        var quality=all(el,'.item__label,.quality,.fquality,.movie-quality,.full-quality,.film-quality,.short-quality,.uas-card__quality,.th-quality').map(function(tag){return tag.textContent;}).join(' ');
        var orig=el.querySelector('.uas-card__orig,.short-t-or');
        var result=page(title,a.getAttribute('href'),orig&&orig.textContent);
        var yearTag=el.querySelector('.uas-card__year,.th-year,.movie-year,a[href*="/xfsearch/year/"]');
        if(yearTag)result.year=number(yearTag.textContent);
        if(el.querySelector('.th-series,.uas-card__season'))result.type='serial';
        if(id==='serialno'){
          var flag=el.querySelector('a[href*="/xfsearch/country/"]');
          if(flag)result.country=flag.textContent.trim();
        }
        if(id==='cx'&&/сезон/i.test(quality))result.type='serial';
        result.quality=quality;
        return result;
      });
    }
    function search(q){
      if(d && d.search)return d.search.call(src,q,fetchText,doc);
      var key=enc(q);
      if(id==='animeon')return json(host+'/api/anime?search='+key).then(function(v){
        return (v.results||[]).map(function(r){
          var p=page(r.titleUa,'/anime/'+r.id,r.titleEn||r.slug,r.year);
          if(r.type==='movie')p.type='film';
          else if(r.type==='tv')p.type='serial';
          p.hikkaSlug=r.hikkaSlug;p.malId=r.malId;return p;
        });
      });
      if(id==='unimay')return json(host+'/v1/release/search?title='+key+'&page=0').then(function(v){
        return (v.content||[]).map(function(r){return page(r.names.ukr,'/v1/release?code='+enc(r.code),r.names.eng);});
      });
      if(id==='kinostrain')return json('https://api.kinostrain.com/api/search?q='+key+'&limit=10').then(function(v){
        return (v.data||[]).map(function(r){
          var film=r.type==='movie'||r.format==='film';
          var n=targetSeason||r.firstReadySeason&&r.firstReadySeason.number||1;
          var p=page(r.name,film?'/movie-'+enc(r.slug):'/'+enc(r.slug)+'/season-'+n,r.originalName,targetSeason?null:r.yearStart);
          p.type=film?'film':'serial';p.imdb=r.imdbId;p.tmdb=r.tmdbId;
          if(p.type==='serial')p.season=n;
          return p;
        });
      });
      var opts={},url=host+'/';
      if(id==='doramy')return fetchText(url+'?s='+key,{}).then(cards).then(function(rows){
        return rows.length?rows:fetchText(url+'?s='+key+'&post_type=dorama',{}).then(cards);
      });
      else if(id==='cx')url+='index.php?do=search&subaction=search&story='+key;
      else if(id==='uaserials')url+='search/'+key+'/';
      else{
        if(id==='ufdub')url+='index.php?do=search';
        opts.body='do=search&subaction=search&story='+key;
      }
      return fetchText(url,opts).then(cards);
    }
    function findPages(query){
      var titles=[query.title,query.original].filter(Boolean);
      if(d && d.search && query.serial)titles=titles.map(uaTerm);
      // KinoStrain indexes the whole show by its original year and first season.
      targetSeason=id==='kinostrain'&&query.hikkaSeason>1?query.hikkaSeason:null;
      if(targetSeason)titles=titles.map(function(t){
        return uaTerm(t.replace(/\s+season\s+\d+\s*:.+$/i,''));
      });
      function ranked(rows){
        var seen={};
        return rows.filter(function(p){
          if(!p||!p.title||p.url.indexOf(host+'/')!==0||seen[p.url])return false;
          seen[p.url]=true;
          p.score=0;
          titles.forEach(function(t){
            var key=norm(t);
            if(!key)return;
            [norm(p.title),norm(p.original)].forEach(function(s){
              if(s===key)p.score=Math.max(p.score,100);
              else if((' '+s+' ').indexOf(' '+key+' ')>=0)p.score=Math.max(p.score,75);
            });
          });
          if(!p.score||targetSeason&&p.score<100)return false;
          if(p.year&&query.year)p.score+=Math.abs(Number(p.year)-Number(query.year))<=1?8:-40;
          return true;
        }).sort(function(a,b){return b.score-a.score;});
      }
      return search(titles[0]).then(ranked).then(function(rows){
        if(rows.length||!titles[1]||norm(titles[1])===norm(titles[0]))return rows;
        return search(titles[1]).then(ranked);
      });
    }
    function item(url,voice,ep,season,direct){
      var it={group:voice||src.name,episode:ep||null,season:season||null,title:ep?'Серія '+ep:src.name,url:url};
      if(direct)it.stream={url:url};
      return it;
    }
    function pack(items){
      return {items:items.filter(function(it){return it&&it.url;}).sort(function(a,b){return a.episode-b.episode;})};
    }
    function nuxt(root,film,meta,requested){
      var tag=root.querySelector('#__NUXT_DATA__');
      if(!tag)return [];
      var nodes=JSON.parse(tag.textContent),items=[];
      function ref(i){return typeof i==='number'?nodes[i]:i;}
      nodes.forEach(function(s){
        if(!s||s.playerData==null)return;
        var data=ref(s.playerData)||{},season=ref(s.number)||1;
        if(requested&&+season!==requested)return;
        if(targetSeason&&s.releaseDate!=null)meta.year=String(ref(s.releaseDate)||'').slice(0,4);
        var eps=ref(s.episodes);
        // Older KinoStrain seasons can omit episodes and key playerData by episode.
        var numbers=Array.isArray(eps)&&eps.length?eps.map(function(idx,i){
          var ep=ref(idx);
          return ep&&ref(ep.number)||i+1;
        }):film?[]:Object.keys(data).filter(function(key){return /^[1-9]\d*$/.test(key);}).map(Number);
        if(!numbers.length)numbers=[null];
        numbers.forEach(function(n){
          var players=ref(data[n||1])||data;
          Object.keys(players).forEach(function(key){
            var links=ref(players[key]);
            if(!Array.isArray(links))return;
            links.forEach(function(raw){
              var rec=ref(raw);
              if(!rec||rec.link==null)return;
              var url=absolute(ref(rec.link));
              // KinoStrain stores movies in a synthetic season 1. Keep their Lampa type intact.
              items.push(item(url,ref(rec.name)||key,film?null:n,film?null:season,/\.(m3u8|mp4)(\?|$)/i.test(url)));
            });
          });
        });
      });
      return items;
    }
    function anime(url){
      var api=host+'/api/player/'+number(url.split('/').pop());
      return json(api+'/translations').then(function(data){
        var jobs=[];
        (data.translations||[]).forEach(function(t){
          (t.player||[]).forEach(function(pl){
            if(!/ashdi|tortuga|playerjs|direct/i.test(pl.name))return;
            jobs.push(json(api+'/episodes?take=1000&playerId='+enc(pl.id)+'&translationId='+enc(t.translation.id)+'&skip=0&includeAlternative=false').then(function(v){
              return (v.episodes||[]).map(function(e){
                return item(host+'/api/player/'+enc(e.id)+'/episode',t.translation.name+' · '+pl.name,e.episode,1);
              });
            }).catch(function(){return [];}));
          });
        });
        return Promise.all(jobs).then(function(parts){return pack([].concat.apply([],parts));});
      });
    }
    function loadPage(url){
      if(id==='unimay')return json(url).then(function(v){
        return pack((v.playlist||[]).map(function(ep){return item(absolute(ep.hls&&ep.hls.master),src.name,ep.number,1,true);}));
      });
      if(id==='animeon')return anime(url);
      if(['ufdub','cikava','doramy','kinostrain','bamboo'].indexOf(id)<0)return base.loadPage(url);
      return fetchText(url,{}).then(function(html){
        var root=doc(html),items=[];
        if(id==='kinostrain'){
          var meta={};
          var requested=Number((url.match(/\/season-(\d+)$/)||[])[1]);
          items=nuxt(root,/\/movie-/.test(url),meta,requested);
          if(requested){
            if(!items.length)throw Error('Інший сезон KinoStrain');
            return Object.assign(pack(items),meta);
          }
        }
        if(id==='ufdub'){
          var input=root.querySelector('iframe[src*="video.ufdub.com"],input[value*="video.ufdub.com"]');
          var player=input&&absolute(input.getAttribute('src')||input.getAttribute('value'));
          if(player&&player.indexOf('https://video.ufdub.com/')===0)return fetchText(player,{referer:url}).then(function(body){
            var links=body.match(/https:\/\/ufdub\.com\/video\/VIDEOS\.php\?[^'"<>\r\n]+/g)||[];
            return pack(links.map(function(link,i){
              var params=new URL(link).searchParams,t=params.get('Seriya')||'';
              if(/трейлер|trailer/i.test(t))return null;
              var it=item(absolute(link),params.get('TAB')||src.name,number(t)||i+1,null,true);
              it.title=t||it.title;
              return it;
            }));
          });
        }
        if(id==='bamboo'){
          var playlist=html.match(/(?:const|var|let)\s+playlist\s*=\s*(\[[\s\S]*?\])\s*;/);
          function walk(nodes,voice,season){
            nodes.forEach(function(node,i){
              if(Array.isArray(node.folder)){
                var isSeason=/сезон|season/i.test(node.title);
                walk(node.folder,isSeason?voice:node.title,isSeason?number(node.title):season);
              }else if(node.file && !/трейлер|trailer/i.test(node.title)){
                var file=absolute(node.file),ep=number(node.title);
                items.push(item(file,voice,ep||(nodes.length>1?i+1:null),season,/\.(mp4|m3u8)(\?|$)/i.test(file)));
              }
            });
          }
          if(playlist)walk(JSON.parse(playlist[1]),src.name,null);
        }
        if(id==='cikava'){
          var found=html.match(/switches\s*=\s*Object\((\{[\s\S]*?\})\s*\);/);
          var data=found&&JSON.parse(found[1]).Player1;
          if(typeof data==='string')items.push(item(absolute(data)));
          else Object.keys(data||{}).forEach(function(s){
            Object.keys(data[s]).forEach(function(e){items.push(item(absolute(data[s][e]),src.name,number(e),number(s)));});
          });
        }
        if(id==='doramy'){
          var voices={};
          all(root,'button.player-voice-btn').forEach(function(btn,i){voices[btn.getAttribute('data-translation')||i]=btn.textContent.trim();});
          all(root,'div.player-episodes').forEach(function(group){
            all(group,'button.player-episode-btn[data-src]').forEach(function(btn,i){
              items.push(item(absolute(btn.getAttribute('data-src')),voices[group.getAttribute('data-translation')||0],number(btn.textContent)||i+1,Number(group.getAttribute('data-season')||0)+1));
            });
          });
          if(!items.length)all(root,'button.player-voice-btn[data-src]').forEach(function(btn){items.push(item(absolute(btn.getAttribute('data-src')),btn.textContent.trim()));});
        }
        return items.length?pack(items):base.loadPage(url);
      });
    }
    function stream(url,referer){
      if(id==='animeon')return json(url).then(function(v){
        var link=v.videoUrl||v.fileUrl;
        return /\.(mp4|m3u8)(\?|$)/i.test(link)?{url:link}:base.stream(link,referer);
      });
      return base.stream(url,referer);
    }
    return {findPages:findPages,loadPage:loadPage,stream:stream};
  }
    // Bundled UAKino.best source. Share UA Local's ranking, playlist parser and player.
  UAKinoLib.SOURCES.push({
    id:'uakino_best',name:'UAKino.best',host:'https://uakino.best',
    adapter:{search:function(term,fetchText,doc){
      var host=this.host;
      term=String(term||'').trim();
      if(!term||/^\.+$/.test(term)||/[\/\\]/.test(term))return Promise.resolve([]);
      return fetchText(host+'/search/'+encodeURIComponent(term)+'/',{}).then(function(html){
        var root=doc(html),results=[];
        // A zero-result page still has a carousel of unrelated recommendations.
        var resultsRoot=root.querySelector('#dle-content,[data-search-results],.search-results');
        if(!resultsRoot){
          var invalid=new Error('Не розпізнано сторінку пошуку');
          invalid.ukvReason=invalid.message;throw invalid;
        }
        var cards=resultsRoot.querySelectorAll('.movie-item.short-item,.movie-item,.short-item,article');
        Array.prototype.forEach.call(cards,function(card){
          var a=card.querySelector('a.movie-title[href],h2 a[href]');
          if(!a)return;
          var url=a.getAttribute('href').trim().replace(/^http:\/\/uakino\.best\//i,host+'/');
          if(/^\/[^/]/.test(url))url=host+url;
          if(url.indexOf(host+'/')!==0)return;
          var path=url.slice(host.length);
          if(!/^\/(?:filmy|seriesss|animeukr|cartoon)\/(?:[\w-]+\/)*\d+-[^/?#]+\.html$/i.test(path))return;
          function text(sel){var el=card.querySelector(sel);return el?el.textContent.trim():'';}
          var year=text('a[href*="/find/year/"]').match(/(?:19|20)\d{2}/);
          var season=text('.full-season').match(/(\d+)\s*сезон/i)||path.match(/(\d+)-sezon\b/i);
          var series=season||/^\/(?:seriesss\/|cartoon\/cartoonseries\/|animeukr\/anime-series\/)/i.test(path);
          results.push({uaBest:true,url:url,title:a.textContent.trim(),year:year?+year[0]:null,
            type:series?'serial':'film',season:season?+season[1]:null,quality:text('.full-quality')});
        });
        return results;
      });
    }}
  });

  function uaBestOriginal(title,season){
    if(!season)return title;
    // Site metadata combines the English name, a season suffix and sometimes a Cyrillic і.
    var name=uaTerm(title).replace(/([a-z])і(?=[a-z])/gi,'$1i');
    if(/^Ore dake Level Up na Ken$/i.test(name))return name+' / Solo Leveling';
    return name;
  }

  // TMDB may supply only a Japanese original. A known release must also
  // match the site's own English title before we accept the catalog alias.
  function uaBestRelease(p,movie){
    var plan=p.season&&p.original&&releasePlan(movie);
    if(!plan||!plan.slug||!plan.sizes[p.season-1])return false;
    return p.original.split(/\s+\/\s+/).some(function(name){
      return name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')===plan.slug;
    });
  }

  function uaBestVoice(value){
    // 'Le-Doyen (1-8) · Le-Doyen' is one track, not two studios.
    var m=value.match(/^(.+?)\s*\(\d+\s*[-–]\s*\d+\)\s*·\s*(.+)$/);
    return m&&m[1].toLowerCase()===m[2].toLowerCase()?m[2]:value;
  }

  function uaBestQuick(pages,q,identity){
    // Finish playlists for the best matches before requesting more detail pages.
    // An explicit Hikka season is always preferred. Full search keeps every season.
    var rows=pages.filter(function(p){
      return (!q.hikkaSeason||!p.season||p.season===q.hikkaSeason)&&identity(p)>0;
    });
    rows.sort(function(a,b){
      return identity(b)-identity(a)||(a.season||1)-(b.season||1)||b.score-a.score;
    });
    return rows.slice(0,q.serial?2:1);
  }
  // No dependency on HAOS or any LAN service in auto mode.
  var relay='',transport=null;
  var mode='auto'; // auto, direct or the URL of your own UA Local server
  var autoVoices=true; // Can also be changed in Lampa settings
  function getOption(key,fallback){
    try{return Lampa.Storage.get(key,fallback);}catch(e){return fallback;}
  }
  mode=getOption('ual_transport',mode);
  autoVoices=!/^(false|0)$/.test(String(getOption('ual_auto_voices',autoVoices)));
  function enabled(key){return !/^(false|0)$/.test(String(getOption(key,true)));}
  function settings(){
    var api=Lampa.SettingsApi;
    if(!api||!api.addComponent||!api.addParam)return;
    api.addComponent({component:'ua_local',name:'ua-local_v2.3.1',icon:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 3v18l15-9z"/></svg>'});
    api.addParam({component:'ua_local',param:{name:'ual_transport',type:'input',values:'',default:mode},
      field:{name:'Підключення',description:'auto і direct — безпосередньо з пристрою Lampa. Можна вказати адресу власного UA Local із портом. Після зміни перезапустіть Lampa.'}});
    api.addParam({component:'ua_local',param:{name:'ual_auto_voices',type:'trigger',default:autoVoices},
      field:{name:'Автопошук озвучок',description:'Шукати під час відкриття картки. Після зміни перезапустіть Lampa.'}});
    api.addParam({component:'ua_local',param:{name:'ual_auto_extended',type:'trigger',default:true},
      field:{name:'Розширений автопошук',description:'Після швидкого пошуку по черзі перевіряти UASerials, Eneyida, KinoVezha, UAFilm, а для аніме також AnimeON. Потрібен увімкнений автопошук озвучок. Зміни діють з наступної картки.'}});
    api.addParam({component:'ua_local',param:{name:'ual_tmdb_titles',type:'trigger',default:true},
      field:{name:'Назви з TMDB',description:'Використовувати переклади й альтернативні назви під час повного пошуку.'}});
    UAKinoLib.SOURCES.forEach(function(src){
      api.addParam({component:'ua_local',param:{name:'ual_src_'+src.id,type:'trigger',default:true},
        field:{name:src.name,description:'Джерело · '+src.host.replace(/^https?:\/\//,'')+' · Зміни діють з наступної картки.'}});
    });
  }
  function connect(){
    if(transport)return transport;
    transport=new Promise(function(done){
      var base=String(mode||'auto').trim().replace(/\/+$/,'');
      if(base==='auto'||base==='direct')return done();
      if(!/^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(base))return done();
      var xhr=new XMLHttpRequest();
      try{
        xhr.open('GET',base+'/',true);
        xhr.timeout=2200;
        xhr.onload=function(){
          if(xhr.status===200&&xhr.responseText.indexOf('UA Local працює.')===0){
            relay=base+'/source';
          }
          done();
        };
        xhr.onerror=xhr.ontimeout=xhr.onabort=function(){done();};
        xhr.send();
      }catch(e){done();}
    });
    return transport;
  }
  var nativeQueue=[],nativeBusy=0,activeNative=null;
  function discardClosed(){
    nativeQueue=nativeQueue.filter(function(job){if(job.valid())return true;job.skip();return false;});
    if(activeNative&&!activeNative.valid()&&activeNative.abort)activeNative.abort();
  }
  function runNative(){
    while(nativeBusy<1&&nativeQueue.length){
      var work=nativeQueue.shift();
      if(!work.valid()){work.skip();continue;}
      nativeBusy++;activeNative=work;
      work.send().then(nativeFinished,nativeFinished);
    }
  }
  function nativeFinished(){activeNative=null;nativeBusy--;setTimeout(runNative,150);}
  function request(url,opts,valid,onQueue){
    return connect().then(function(){
      if(valid&&!valid())throw Error('Пошук завершено');
      // The Android TV queue also applies when the transport uses a relay.
      if(!window.AndroidJS&&!(Lampa.Platform&&typeof Lampa.Platform.is==='function'&&Lampa.Platform.is('android')))return sendRequest(url,opts);
      return new Promise(function(resolve,reject){
        var priority=/^https:\/\/(?:api\.)?kinostrain\.com\//i.test(url);
        if(onQueue)onQueue(true);
        nativeQueue[priority?'unshift':'push']({
          valid:valid||function(){return true;},
          skip:function(){if(onQueue)onQueue(false);reject(Error('Пошук завершено'));},
          send:function(){
            if(onQueue)onQueue(false);
            return sendRequest(url,opts,this).then(resolve,reject);
          }
        });
        runNative();
      });
    });
  }
    function ukvResponse(code,body,header) {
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
  function sendRequest(url, opts, owner) {
    opts = opts || {};
    return new Promise(function(resolve,reject){
      var net = new Lampa.Reguest();
      net.timeout(17000);
      var nativeMode = !relay && window.AndroidJS && net.native;
      var headers = {};
      if (nativeMode && opts.referer) headers.Referer = opts.referer;
      if (nativeMode && opts.xhr) headers['X-Requested-With']='XMLHttpRequest';
      var target = relay ? relay+'?url='+encodeURIComponent(url)+'&ref='+encodeURIComponent(opts.referer||'')+'&xhr='+(opts.xhr?1:0) : url;
      // Some TV bridges drop both callbacks. Keep the single native queue moving.
      var watchdog=setTimeout(function(){
        reject(Error('Час очікування минув'));
        if(net.clear)net.clear();
      },17500);
      if(owner)owner.abort=function(){
        clearTimeout(watchdog);reject(Error('Пошук завершено'));
        try{if(net.clear)net.clear();}catch(ignore){}
      };
      try{net[nativeMode?'native':'silent'](target,function(text){
        clearTimeout(watchdog);
        if(url.indexOf('https://uakino.best/')===0){
          var notice=ukvResponse(200,text,'');
          if(notice){
            var error=new Error(notice.title);
            error.ukvReason=notice.title;error.ukvStop=!!notice.hold;
            reject(error);return;
          }
        }
        resolve(text);
      },function(r){
        clearTimeout(watchdog);
        var error=new Error('Помилка мережі '+(r && r.status || ''));
        error.status=Number(r && r.status || 0);
        if(url.indexOf('https://uakino.best/')===0){
          var marker='';
          try{marker=r.getResponseHeader('cf-mitigated');}catch(ignore){}
          var notice=ukvResponse(error.status,r&&r.responseText,marker);
          if(notice){error.ukvReason=notice.title;error.ukvStop=!!notice.hold;}
        }
        reject(error);
      },opts.body||false,{dataType:'text',headers:headers});}catch(err){clearTimeout(watchdog);reject(err);}
    });
  }
  function clean(s){return String(s||'').replace(/[<>&]/g,'').slice(0,160);}
  function artwork(path,size){
    if(!path)return '';
    if(/^https?:\/\//i.test(path))return path;
    try{return Lampa.TMDB.image('t/p/'+size+path)||'';}catch(e){return '';}
  }
  function seasonDetails(movie,season,done){
    if(!season&&Number(movie.number_of_seasons)>1)return;
    var s=Number(season||1),plan=releasePlan(movie);
    if(!Number.isInteger(s)||s<0)return;
    var tm=plan?plan.tm:+(movie.tmdb_id||movie.themoviedb_id||(/^(tmdb|cub)$/i.test(movie.source||'tmdb')&&movie.id));
    var data={},sources=Lampa.Api&&Lampa.Api.sources||{};
    function add(rows,offset,prefer){
      (rows||[]).forEach(function(ep){
        var n=+ep.episode_number-offset;
        if(!(n>0)||plan&&plan.sizes[s-1]&&n>plan.sizes[s-1])return;
        var old=data[n]||{};
        data[n]=Object.assign({},old,ep,{episode_number:n,name:prefer&&old.name||ep.name||old.name,
          still_path:ep.still_path||old.still_path});
      });
      done(data);
    }
    var slug=plan&&plan.slug||movie.kinobaza_id&&movie.slug;
    if(slug&&s>0&&sources.kbua_channels&&sources.kbua_channels.seasons){
      try{
        sources.kbua_channels.seasons({slug:slug},[s],function(result){
          if(result&&result[s]&&Array.isArray(result[s].episodes))add(result[s].episodes,0,true);
        });
      }catch(ignore){}
    }
    if(!(tm>0))return;
    function fetchSeason(number){
      return tmdbMeta(movie,'tv/'+tm+'/season/'+number,'uk-UA').then(function(json){
        return json&&Array.isArray(json.episodes)?json.episodes:[];
      });
    }
    fetchSeason(s).then(function(rows){
      var offset=plan&&s>1?releaseOffset(plan,s):0;
      if(offset&&!rows.length)return fetchSeason(1).then(function(flat){add(flat,offset);});
      add(rows,offset&&rows.every(function(ep){return +ep.episode_number>offset;})?offset:0);
    }).catch(function(){});
  }
  function resolution(value){
    if(!value)return 0;
    if(typeof value==='object')return resolution(Object.keys(value).join(' '));
    var text=String(value).replace(/(\d)р/gi,'$1p');
    if(/(?:^|[^a-z0-9])(?:4k|uhd|2160p?|3840x2160)(?![a-z0-9])/i.test(text))return 2160;
    if(/(?:^|[^a-z0-9])(?:fhd|full[ -]?hd|1080p?|1920x1080)(?![a-z0-9])/i.test(text))return 1080;
    return /(?:^|[^a-z0-9])(?:hd|720p?|1280x720)(?![a-z0-9])/i.test(text)?720:0;
  }
  // Direct catalog items and cached playlists can bypass the PlayerJS parser.
  // Lampa may use a saved quality instead of the default URL.
  function playerStream(stream){
    var url=mediaUrl(stream&&stream.url),quality={},labels=[];
    if(!stream)return null;
    Object.keys(stream.quality||{}).forEach(function(label){
      var link=mediaUrl(stream.quality[label]);
      if(link&&label!=='__proto__'){quality[label]=link;labels.push(label);}
    });
    if(!url&&labels.length)url=quality[labels.sort(function(a,b){return resolution(b)-resolution(a);})[0]];
    if(!url)return null;
    var result=Object.assign({},stream,{url:url,quality:labels.length?quality:null});
    if(Array.isArray(stream.subtitles))result.subtitles=stream.subtitles.filter(function(sub){
      return sub&&mediaUrl(sub.url);
    });
    return result;
  }
  function streamHeight(stream){
    if(!stream)return 0;
    var hint=(String(stream.url||'').split('?')[0].match(/(?:^|[/_.-])(2160p|1080p|720p|4k)(?=[/_.-]|$)/i)||[])[1];
    return Math.max(resolution(hint),resolution(stream.quality),resolution(stream.qualityLabel),resolution(stream.height));
  }
  function badge(el,h){
    var text=h>=2160?'4K':h>=1080?'FHD':h>=720?'HD':'';
    var tag=el.children('.ual-quality');
    if(!text){tag.remove();return;}
    if(!tag.length)tag=$('<b class="ual-quality"></b>').prependTo(el);
    tag.text(text);
  }
  function timeline(movie,season,it,index,series){
    var name=movie.original_name||movie.original_title||movie.name||movie.title||String(movie.id);
    var n=series?Number(it.episode!=null?it.episode:index+1):null;
    if(window.SyncEpisodes&&window.SyncEpisodes.timeline&&Lampa.Timeline&&(series||window.SyncEpisodes.releaseCard)){
      return window.SyncEpisodes.timeline(movie,series?season:0,series?n:0,it);
    }
    var s=series?Number(season||1):null;
    var source=String(movie.source||'tmdb').toLowerCase();
    var tm=Number(movie.themoviedb_id||movie.tmdb_id||(/^(tmdb|cub|lnum|num)$/.test(source)&&movie.id));
    var imdb=String(movie.imdb_id||(movie.external_ids||{}).imdb_id||'').replace(/^tt/i,'');
    var mal=Number(movie.mal_id||movie.myanimelist_id);
    var id=tm>0?'tmdb:'+tm:/^\d+$/.test(imdb)&&+imdb?'imdb:'+Number(imdb):mal>0?'mal:'+mal:
      +movie.kinobaza_id>0?'kb:'+movie.kinobaza_id:source+':'+(movie.id||movie.slug||name+movie.release_date);
    var key=series?[s,s>10?':':'',n,name].join(''):'ua:film:'+id;
    var hash=Lampa.Utils&&Lampa.Utils.hash?Lampa.Utils.hash(key):key;
    var tl=Lampa.Timeline;
    if(tl&&tl.view){
      try{return tl.view(hash,tl.link?tl.link(movie,s,n):undefined);}catch(e){}
    }
    var storageKey='ua_local_time_'+hash;
    var t=Lampa.Storage&&Lampa.Storage.get(storageKey,{})||{};
    return {hash:hash,time:t.time||0,duration:t.duration||0,percent:t.percent||0,
      handler:function(percent,time,duration){
        if(Lampa.Storage)Lampa.Storage.set(storageKey,{percent:percent,time:time,duration:duration});
      }};
  }
  function progress(t){
    return Math.min(100,Math.max(0,Number(t.percent)||(t.duration?100*t.time/t.duration:0)||0));
  }
  function meter(box,t){
    var value=progress(t);
    var bar=$('<div class="ual-meter" role="progressbar"><div></div></div>').appendTo(box);
    bar.attr('aria-label','Переглянуто').attr('aria-valuenow',Math.round(value));
    bar.children().css('width',value+'%');
    return bar;
  }
  var playlistSession=null,playing=null,observeSize=null;
  function stopMeter(){
    if(!playing)return;
    playing.bar.remove();
    playing=null;
  }
  if(Lampa.Player&&Lampa.Player.listener&&Lampa.Player.listener.follow&&Lampa.PlayerVideo&&Lampa.PlayerVideo.listener){
    Lampa.Player.listener.follow('start',function(event){
      stopMeter();
      var video=event&&(event.data||event);
      if(playlistSession&&video&&video.playlist===playlistSession.external){
        Lampa.Player.playlist(playlistSession.list);
      }
      if(!video||!video.uaLocal||!video.timeline||!Lampa.Player.render){observeSize=null;return;}
      var container=$(Lampa.Player.render());
      if(container.length)playing={bar:meter(container,video.timeline).addClass('ual-live'),last:-1,
        root:container,quality:observeSize,max:0};
      observeSize=null;
    });
    Lampa.PlayerVideo.listener.follow('timeupdate',function(e){
      if(!playing||!e||!(e.duration>0)||!isFinite(e.current))return;
      var value=Math.round(1000*Math.max(0,Math.min(1,e.current/e.duration)))/10;
      if(value===playing.last)return;
      if(playing.quality&&playing.max<2160){
        var media=playing.root.find('video')[0];
        if(media&&media.videoWidth){
          var w=media.videoWidth,h=media.videoHeight;
          var high=w>=3840||h>=2160?2160:w>=1920||h>=1080?1080:w>=1280||h>=720?720:0;
          if(high>playing.max){
            playing.max=high;
            playing.quality(high);
          }
        }
      }
      playing.last=value;
      playing.bar.attr('aria-valuenow',Math.round(value)).children().css('width',value+'%');
    });
    Lampa.Player.listener.follow('destroy',stopMeter);
    Lampa.Player.listener.follow('close',function(){playlistSession=null;stopMeter();});
  }
  function enter(el,action){
    var last=0;
    el.on('hover:enter click',function(){
      if(Date.now()-last<250||!document.body.contains(this))return;
      last=Date.now();
      action(this);
    });
    return el;
  }
  function styles(){
    if(!document.getElementById('ua-local-grid-style')){
      $('<style id="ua-local-grid-style"></style>').text([
        '.ual-meta{margin:0 .42em .65em}',
        '.ual-options{display:flex;align-items:baseline;margin-bottom:.25em}',
        '.ual-options small{flex:0 0 6em;color:#b2c6d6;font-size:.86em}',
        '.ual-choices{display:flex;flex-wrap:wrap;min-width:0;flex:1}',
        '.ual-filter{margin:.22em .5em .22em 0;padding:.55em 1em;color:#e8f1f6;background:#263746;border-radius:.55em;cursor:pointer;font-size:.9em;line-height:1.2;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box}',
        '.ual-filter[aria-pressed=true]{color:#102a32;background:#97f1dd;font-weight:600}',
        '.ual-filter.focus,.ual-filter:hover{box-shadow:0 0 0 .13em white}',
        '@media(max-width:600px){.ual-options{display:block}.ual-options small{display:block;margin:.6em 0 .2em}}',
        '.ual-card{width:100%;min-width:0;margin-top:1em;font-size:.94em;color:#f1f6fa;box-sizing:border-box;text-align:left}',
        '.ual-card-head{display:flex;align-items:center;flex-wrap:wrap;margin-bottom:.72em}',
        '.ual-card-head small,.ual-heading{font-size:.74em;letter-spacing:.09em;font-weight:700;text-transform:uppercase;color:#c7d7e6}',
        '.ual-heading{display:flex;align-items:center;margin:.8em 0 .38em}',
        '.ual-heading:before{content:"";width:.26em;height:1em;background:#ecf586;margin-right:.55em;border-radius:.15em}',
        '.ual-card-voices{display:flex;flex-wrap:wrap;align-content:flex-start;overflow-y:auto;overflow-x:hidden;max-height:34vh;box-sizing:border-box;padding:.32em;scrollbar-width:thin;scrollbar-color:#edf588 transparent}',
        '.ual-card-voices::-webkit-scrollbar{width:.25em}.ual-card-voices::-webkit-scrollbar-thumb{background:#edf588;border-radius:.25em}',
        '.ual-card.ual-raised{position:relative;z-index:5;background:rgba(12,25,40,.97);border-radius:.75em;box-shadow:0 0 0 .45em rgba(12,25,40,.97)}',
        '.ual-card .ual-voice{flex-shrink:0;white-space:normal;word-break:break-word}',
        '.ual-card .ual-filter{background:rgba(35,57,77,.9);border:1px solid #678199;color:#f4f9ff;font-weight:600;border-radius:1.4em;max-width:100%;margin:.22em .45em .22em 0;padding:.55em .95em}',
        '.ual-card .ual-filter[aria-pressed=true]{border-color:#edf588;box-shadow:inset 0 0 0 1px #edf588}',
        '.ual-card .ual-filter.focus,.ual-card .ual-filter:hover{background:#edf588;color:#142134;box-shadow:0 0 0 .12em white}',
        '.ual-voice em{display:inline-block;margin-left:.55em;background:#edf588;color:#182837;border-radius:1em;padding:.1em .46em;font-size:.84em;font-weight:700;font-style:normal}',
        '.ual-pending{font-size:.9em;letter-spacing:.03em;text-transform:none;font-weight:400;white-space:pre;margin-left:.28em}',
        '.ual-filter>*{pointer-events:none}',
        '.ual-quality{font-size:.76em;font-weight:800;display:inline-block;padding:.12em .52em;background:#edf588;color:#172738;border-radius:.38em;margin-right:.6em;line-height:1.2;vertical-align:.08em}',
        '.ual-filter.focus .ual-quality,.ual-filter:hover .ual-quality{background:#162e40;color:#f4ff9d}',
        '.ual-meter{position:absolute;left:0;bottom:0;height:.24em;width:100%;background:rgba(221,237,250,.28);z-index:2;overflow:hidden;pointer-events:none}',
        '.ual-meter>div{height:100%;background:#eff987}',
        '.ual-meter.ual-live{height:3px;z-index:30;background:rgba(255,255,255,.15)}',
        '.ual-alt{display:inline-block;margin:.55em .4em .2em}',
        '.ual-action{padding:.85em 1em;background:#263746;color:#fff;border-radius:.55em;cursor:pointer;margin:.4em 0}',
        '.ual-action.focus,.ual-action:hover{background:#97f1dd;color:#102a32}',
        '.ual-grid{display:flex;flex-wrap:wrap;padding:.08em}',
        '.ual-tile{box-sizing:border-box;width:23.39%;margin:.8%;overflow:hidden;border-radius:.65em;background:#233141;color:#f1f7fa;cursor:pointer;transition:background .12s,color .12s}',
        '.ual-tile>*{pointer-events:none}',
        '.ual-tile.focus,.ual-tile:focus{background:#97f1dd;color:#102a32;outline:0;box-shadow:0 0 0 .14em white}',
        '@media(hover:hover){.ual-tile:hover{background:#97f1dd;color:#102a32}}',
        '.ual-row{position:relative;padding-top:56.25%;background:linear-gradient(135deg,#315963,#172234);color:white}',
        '.ual-row img{position:absolute;inset:0;left:0;top:0;width:100%;height:100%;object-fit:cover}',
        '.ual-row:after{content:"";position:absolute;bottom:0;left:0;right:0;height:58%;background:linear-gradient(transparent,rgba(4,12,22,.85))}',
        '.ual-row b,.ual-row i{position:absolute;z-index:1;bottom:.65em}',
        '.ual-row b{left:.8em;font-size:.92em;font-weight:600;text-shadow:0 1px 3px #101820}',
        '.ual-row i{right:.65em;width:1.7em;height:1.7em;border-radius:50%;background:#ffffff40}',
        '.ual-tile.focus i{background:#97f1dd;color:#102a32}',
        '.ual-row i:before{content:"";position:absolute;top:28%;left:40%;border-left:.58em solid currentColor;border-top:.39em solid transparent;border-bottom:.39em solid transparent}',
        '.ual-caption{display:block;font-size:.94em;padding:.65em .8em;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}',
        '@media(max-width:900px){.ual-tile{width:48.4%}}',
        '@media(max-width:480px){.ual-tile{width:98.4%}}',
        '.ual-host .ual-go:before{content:"";width:0;height:0;border-left:.66em solid currentColor;border-top:.4em solid transparent;border-bottom:.4em solid transparent;margin-right:.65em}',
        ".ual-host{position:relative;top:var(--ual-pan,0px)}",
        ".ual-host .ual-card{--ual-gold:var(--sk-a,#f6d585);width:100%;margin-top:1em;color:#f5f7fa;box-sizing:border-box;font-size:1em;max-height:78vh;overflow:auto;scrollbar-width:thin;padding:.25em}",
        ".ual-host .ual-card-voices,.ual-host .ual-sources,.ual-host .ual-seasons{max-height:none;overflow:visible;padding:0;display:flex;flex-wrap:wrap;margin:0 -.18em .5em;align-content:start}",
        ".ual-host .ual-heading{margin:.7em 0 .38em;color:#b7bcc7}",
        ".ual-host .ual-heading:before,.ual-host .ual-meter>div,.ual-host .ual-voice em,.ual-host .ual-quality{background:var(--ual-gold)}",
        ".ual-host .ual-card .ual-filter{font-size:.94em;padding:.76em 1.08em;background:#191b20ed;border:1px solid #ffffff24;border-radius:.4em;color:#f5f6f7;margin:.18em;display:inline-flex;align-items:center;white-space:normal}",
        ".ual-host .ual-card .ual-source,.ual-host .ual-card [data-season]{padding:.6em 1.05em;border-radius:2em;background:#23252af5}",
        ".ual-host .ual-card .ual-voice:after{content:\"\";margin-left:.62em;width:.45em;height:.45em;border-radius:50%;background:#53dc93;flex-shrink:0}",
        ".ual-host .ual-card .ual-filter[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--ual-gold)!important;color:var(--ual-gold);border-color:transparent;background:#272620}",
        ".ual-host .ual-card .ual-filter.focus,.ual-host .ual-card .ual-filter:hover,.ual-host .ual-card .ual-go{background:var(--ual-gold);color:#12151c;border-color:transparent}",
        ".ual-host .ual-card .ual-filter.focus,.ual-host .ual-card .ual-tile.focus,.ual-host .ual-card .ual-tile:hover{box-shadow:0 0 0 .16em white!important}",
        ".ual-host .ual-tools{display:flex;align-items:center;margin:.55em 0 .85em;flex-wrap:wrap}",
        ".ual-host .ual-card .ual-go{border-radius:2em;padding:.67em 1.4em;font-weight:700}",
        ".ual-host .ual-count,.ual-host .ual-loading{font-size:.93em;color:#d0d6df;margin-left:1em}",
        ".ual-host .ual-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-gap:1.24em .86em;padding:.24em .22em .8em}",
        ".ual-host .ual-grid .ual-tile{width:auto;min-width:0;margin:0;background:transparent;border-radius:.8em;color:#fff}",
        ".ual-host .ual-row{overflow:hidden;border-radius:.8em}",
        ".ual-host .ual-row:after{display:none}",
        ".ual-host .ual-row b{left:.55em;top:.52em;bottom:auto;background:#0a1326d9;padding:.19em .5em;border-radius:.55em;font-size:.95em}",
        ".ual-host .ual-desc{display:flex;align-items:baseline;justify-content:space-between;margin:.62em .16em .56em;font-weight:600}",
        ".ual-host .ual-caption{font-size:1em;padding:0;margin-right:.4em;min-width:0}",
        ".ual-host time,.ual-host .ual-facts{font-size:.85em;font-variant-numeric:tabular-nums}",
        ".ual-host .ual-facts{margin:.62em .2em .55em;overflow:hidden;white-space:pre;text-overflow:ellipsis;color:#d5dce5}",
        ".ual-host .ual-track{position:relative;height:.25em;border-radius:1em;overflow:hidden}",
        ".ual-host .ual-card .ual-tile.focus{color:white;background:#ffffff0c}",
        "@media(max-width:950px){.ual-host .ual-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}",
        "@media(max-width:720px),(orientation:portrait){.ual-host .ual-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ual-host .ual-card{max-height:70vh}}"
      ].join('')).appendTo('head');
    }
  }
  function episodeGrid(box,group,play,movie,cache,changed){
    var items=group.items,season=group.season,serial=group.page.series;
    var fallback=artwork(movie.backdrop_path,'w780')||artwork(group.page.poster||movie.poster_path,'w500');
    var list=box.find('.ual-grid').empty();
    var threshold=Number(Lampa.Storage.get('sync_threshold',90))||90;
    // Cap live image nodes on TV even for series with hundreds of episodes.
    var tiles=[],visible=[],pageSize=40,ranges=box.find('.ual-pages').empty(),key=season||'1';
    function two(n){return n<10?'0'+n:String(n);}
    function decorate(map){
      if(!visible.length||!list[0].contains(visible[0].node[0]))return;
      visible.forEach(function(row){
        var ep=map[row.num]||{},tile=row.node;
        var caption=ep.name||row.label;
        var image=artwork(ep.still_path,'w300')||fallback;
        var img=tile.find('img');
        if(/^https:\/\/static\.tvmaze\.com\//.test(image))image=image.replace('/original_untouched/','/medium_landscape/');
        if(image&&img.attr('src')!==image){
          img.off('error').on('error',function(){
            if(fallback&&img.attr('src')!==fallback)img.attr('src',fallback);else img.hide();
          }).attr('src',image).show();
        }else if(!image)img.hide();
        tile.find('.ual-caption').text(caption);
        var mins=+ep.runtime||Math.round(row.seconds/60)||+(movie.episode_run_time||[])[0]||+movie.runtime||0;
        tile.find('time').text(mins?two(Math.floor(mins/60))+':'+two(mins%60):'');
        var date=/^\d{4}-\d\d-\d\d/.test(ep.air_date||'')?ep.air_date.slice(5,10).split('-').reverse().join('.'):'';
        var meta=[+ep.vote_average>0?'★ '+Number(ep.vote_average).toFixed(1):'',date,group.voice].filter(Boolean).join('   •   ');
        tile.find('.ual-facts').text(meta);
        tile.attr('title',caption+' · '+meta).attr('aria-label',(serial?'Серія '+row.num+' · ':'')+caption+' · '+meta);
      });
    }
    items.forEach(function(it,i){
      var n=it.episode!=null?it.episode:i+1;
      var t=timeline(movie,season,it,i,serial),pct=progress(t);
      var label=String(it.title||'').trim();
      if(!serial)label=movie.title||label||group.voice;
      else if(!label||/^(серія|епізод|episode)?\s*\d+$/i.test(label)||label===movie.name||label===movie.title)label='Серія '+n;
      tiles.push({num:n,label:label,seconds:t.duration,pct:pct});
    });
    function showPage(page){
      visible.forEach(function(row){row.node=null;});
      visible=tiles.slice(page*pageSize,(page+1)*pageSize);
      list.empty();
      ranges.children().attr('aria-pressed','false').eq(page).attr('aria-pressed','true');
      visible.forEach(function(row,offset){
        var n=row.num,pct=row.pct,i=page*pageSize+offset;
        var tile=$('<div class="ual-tile selector" role="button"><div class="ual-row"><img alt="" loading="lazy" decoding="async"><b></b></div><div class="ual-desc"><span class="ual-caption"></span><time></time></div><div class="ual-track"></div><div class="ual-facts"></div></div>');
        tile.find('b').text((pct>=threshold?'✓ ':'')+(serial?two(+n):'▶'));
        meter(tile.find('.ual-track'),{percent:pct});
        tile.attr({'data-episode':n,'data-ual-index':i});
        enter(tile,function(){play(i);});
        list.append(tile);
        row.node=tile;
      });
      list[0].resume=(tiles[index].node||visible[0].node)[0];
      decorate(cache[key]||{});
    }
    if(tiles.length>pageSize){
      for(var i=0;i<tiles.length;i+=pageSize){
        (function(start){
          var last=Math.min(start+pageSize,tiles.length)-1;
          var range=$('<div class="selector ual-filter" role="button"></div>').text(tiles[start].num+'–'+tiles[last].num).appendTo(ranges);
          enter(range,function(){showPage(start/pageSize);changed(list[0].resume);});
        })(i);
      }
    }
    var go=box.find('.ual-go').off('hover:enter click'),index=0;
    function count(update){
      var resume=-1,first=-1,seen=0;
      tiles.forEach(function(row,i){
        if(update){
          var t=timeline(movie,season,items[i],i,serial);
          row.pct=progress(t);
          if(row.node)row.node.find('.ual-meter').attr('aria-valuenow',Math.round(row.pct)).children().css('width',row.pct+'%');
          if(row.node)row.node.find('b').text((row.pct>=threshold?'✓ ':'')+(serial?two(+row.num):'▶'));
        }
        if(row.pct>=threshold)seen++;
        else{if(first<0)first=i;if(row.pct>0&&resume<0)resume=i;}
      });
      index=resume>=0?resume:Math.max(0,first);
      var next=tiles[index];
      if(!next){go.hide();return;}
      var prefix=resume>=0?'Продовжити':first<0?'Повторити':'Дивитися';
      var code=serial?' · '+(season?'S'+two(+season):'')+'E'+two(+next.num):'';
      go.show().text(prefix+code);
      box.find('.ual-count').text(serial?'Переглянуто '+seen+' з '+tiles.length:group.voice);
      if(next.node)list[0].resume=next.node[0];
    }
    count(false);
    if(!tiles.length)return;
    showPage(Math.floor(index/pageSize));
    enter(go,function(){play(index);});
    box[0].updateProgress=function(){count(true);};
    box[0].repaintEpisodes=decorate;

    if(!serial||cache[key])return;
    cache[key]={};
    seasonDetails(movie,season,function(data){
      cache[key]=data;
      if(box[0].activeSeason===key&&box[0].repaintEpisodes)box[0].repaintEpisodes(data);
    });
  }
  try{settings();}catch(e){console.warn('UA Local settings',e);}
  var previousReset;
  function attachCard(e){
    var movie=window.SyncEpisodes&&window.SyncEpisodes.releaseCard?window.SyncEpisodes.releaseCard(e.data.movie):e.data.movie,activity=e.object.activity,root=activity.render();
    var actions=root.find('.full-start-new__buttons, .full-start__buttons').first();
    if(!actions.length||root.find('.ual-card').length)return;
    styles();
    var start=actions.closest('.full-start-new,.full-start');
    if(!start.length)start=actions.parent();
    var fullButton=$('<div class="full-start__button selector ual-full-search"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M5 3v18l15-9z"/></svg><span>Усі джерела</span></div>');
    actions.prepend(fullButton);
    start.addClass('ual-host');
    var strip=$('<div class="ual-card"></div>').appendTo(start);
    var displayed=null,opening=false;
    function inlineLoad(promise,next,back){
      resumeCard();
      var id=++run;opening=true;
      strip.find('.ual-loading').text('Завантаження…');
      function valid(){return id===run&&live()&&previousReset===cleanup;}
      promise.then(function(data){
        if(!valid())return;
        opening=false;strip.find('.ual-loading').empty();next(data);
      }).catch(function(err){
        if(!valid())return;
        opening=false;strip.find('.ual-loading').empty();
        Lampa.Noty.show(clean(err.message)||'Джерело недоступне');
        if(back)back();
      });
    }
    var query={title:movie.title||movie.name,original:movie.original_title||movie.original_name||'',
      year:String(movie.release_date||movie.first_air_date||'').slice(0,4),
      yearEnd:String(movie.last_air_date||'').slice(0,4),serial:movie.method!=='movie'&&movie.media_type!=='movie'&&!!(movie.name||movie.original_name||movie.first_air_date||movie.method==='tv'||movie.media_type==='tv'),titles:[]};
    var activeSources=UAKinoLib.SOURCES.filter(function(s){return enabled('ual_src_'+s.id);});
    var searchQuery=query;
    if(movie.source==='hikka_ua'&&query.serial)query.hikkaSeason=releaseNumber(movie);
    query.mapping=animeMap(movie,query.serial);
    if(query.serial&&movie.source!=='hikka_ua'){
      var plan=query.mapping.plan;
      query.kinoSeasons=plan?plan.sizes.map(function(_,i){return i+1;}):
        (movie.seasons||[]).filter(function(r){
          return +r.season_number>0&&+r.episode_count>0&&(!r.air_date||r.air_date<=new Date().toISOString().slice(0,10));
        }).map(function(r){return +r.season_number;});
    }
    var stillCache={},current=null,searching=null,run=0,dialog=null,returnTo=fullButton[0],during=false;
    var control=Lampa.Controller;
    var autoTimer,fullQueued=false,kinoTimer,light=false,outstanding=0,drain;
    var scanId=0,expanding='';
    function live(){return document.body.contains(strip[0]);}
    if(previousReset)previousReset();
    function cleanup(){
      clearTimeout(autoTimer);clearTimeout(kinoTimer);
      run++;opening=false;
      strip.find('.ual-loading').empty();
      // Lampa can keep the old card in the DOM while opening another one.
      scanId++;drain=null;searching=null;
      if(loading&&!current)strip.empty();
      loading=light=fullQueued=voiceScan=false;expanding='';
      fullButton.attr('aria-busy','false');
      strip.find('.ual-pending').empty();
      resetCard();
      if(previousReset===cleanup)previousReset=null;
      discardClosed();
    }
    cleanup.owner=activity;previousReset=cleanup;
    function resumeCard(){
      if(previousReset!==cleanup&&onCard()){
        if(previousReset)previousReset();
        previousReset=cleanup;
      }
    }
    function onCard(){
      if(!live()||!start[0].getClientRects().length)return false;
      var name=control.enabled().name;
      return name==='full_start'||name==='content';
    }
    function focusCard(target){
      if(!onCard())return;
      if(control.collectionSet)control.collectionSet(start);
      if(target&&control.collectionFocus)control.collectionFocus(target,start);
    }
    function buttonRows(box,selector){
      // Read actual flex rows on each press: late results and TV scaling can reflow them.
      var column=null,verticalTarget=null;
      function adjacent(el,dir){
        var rect=el.getBoundingClientRect();
        if(verticalTarget!==el)column=(rect.left+rect.right)/2;
        var rows=[],row,index=-1;
        var buttons=box.find(selector).filter(function(){
          var r=this.getBoundingClientRect();return r.width&&r.height;
        });
        buttons.each(function(){
          var r=this.getBoundingClientRect();
          if(!row||r.top>=row.bottom-1){
            row={bottom:r.bottom,best:null,distance:Infinity};
            rows.push(row);
          }
          if(this===el)index=rows.length-1;
          var distance=Math.abs((r.left+r.right)/2-column);
          if(distance<row.distance){row.distance=distance;row.best=this;}
        });
        var step=dir==='up'?-1:1;
        var next=index<0?null:rows[index+step];
        verticalTarget=next&&next.best;
        return verticalTarget;
      }
      adjacent.reset=function(){verticalTarget=null;};
      return adjacent;
    }
    // The TV detail page may be a translated, clipped layer, not a scrolling document.
    // Pan the existing card and scroll its inline grid while the remote is inside it.
    var cardTarget=null,cardController=null,releaseCard=null,frame=0,settle=0;
    var cardRows=buttonRows(strip,'.selector');
    function revealCard(){
      if(!cardTarget||during||!onCard()||!strip[0].contains(cardTarget))return;
      var box=strip[0],height=window.innerHeight,gap=Math.max(14,height*.045);
      var bounds=box.getBoundingClientRect(),t=cardTarget.getBoundingClientRect();
      var tile=$(cardTarget).hasClass('ual-tile');
      if(tile){
        var heading=strip.find('.ual-sources').prev()[0];
        var headTop=heading&&heading.getBoundingClientRect().top;
        // Align the active source and its heading when both still fit above this row.
        if(heading&&t.bottom-headTop+14<=bounds.height)box.scrollTop+=Math.floor(headTop-bounds.top-6);
        t=cardTarget.getBoundingClientRect();
      }
      if(t.top<bounds.top+5)box.scrollTop+=Math.floor(t.top-bounds.top-6);
      else if(t.bottom>bounds.bottom-5)box.scrollTop+=Math.ceil(t.bottom-bounds.bottom+6);
      t=cardTarget.getBoundingClientRect();
      var prior=box._ualOffset||0;
      var shift=Math.min(0,prior+Math.min(0,Math.floor(height-gap-t.bottom)));
      if(t.top<gap*2)shift=Math.min(0,prior+Math.ceil(gap*2-t.top));
      if(t.top-prior>gap*2&&t.bottom-prior<height-gap)shift=0;
      if(tile&&bounds.height>height*.5){
        shift=Math.min(0,Math.round(height*.12-(bounds.top-prior)));
      }
      box._ualOffset=shift;
      start[0].style.setProperty('--ual-pan',shift+'px');
    }
    function followCard(){
      if(!cardTarget)return;
      if(frame)cancelAnimationFrame(frame);
      clearTimeout(settle);
      frame=requestAnimationFrame(function(){frame=0;revealCard();});
      settle=setTimeout(revealCard,350);
    }
    function resetCard(){
      cardTarget=null;
      cardRows.reset();
      clearTimeout(settle);
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      strip[0]._ualOffset=0;
      start[0].style.removeProperty('--ual-pan');
      strip.scrollTop(0);
      window.removeEventListener('resize',followCard);
      if(releaseCard)releaseCard();
    }
    function cardFocus(el){
      resumeCard();
      if(during||!onCard())return;
      cardTarget=el;
      revealCard();
      followCard();
      window.addEventListener('resize',followCard);
      var state=control.enabled(),pad=state.controller;
      if(!pad||pad===cardController||!control.collectionFocus)return;
      if(releaseCard)releaseCard();
      cardController=pad;
      var undo=[];
      function wrap(key,fn){
        var original=pad[key],own=Object.prototype.hasOwnProperty.call(pad,key);
        function handler(){
          if(!fn()&&typeof original==='function')return original.apply(this,arguments);
        }
        pad[key]=handler;
        undo.push(function(){
          if(pad[key]!==handler)return;
          if(own)pad[key]=original;else delete pad[key];
        });
      }
      releaseCard=function(){
        undo.forEach(function(f){f();});
        releaseCard=cardController=null;
      };
      wrap('gone',function(){resetCard();return false;});
      ['up','down','left','right'].forEach(function(dir){
        wrap(dir,function(){
          var from=cardTarget;
          if(!from||during||!onCard()||!strip[0].contains(from))return false;
          var dest;
          if(dir==='up'||dir==='down'){
            dest=cardRows(from,dir);
            if(!dest&&dir==='up')dest=fullButton[0];
            if(!dest){resetCard();return false;}
          }else{
            cardRows.reset();
            var cells=strip.find('.selector').filter(function(){return this.getClientRects().length;});
            dest=cells[cells.index(from)+(dir==='left'?-1:1)];
          }
          if(dest===fullButton[0])resetCard();
          if(dest)control.collectionFocus(dest,start);
          return true;
        });
      });
    }
    actions.find('.selector').on('hover:focus.ual focus.ual',function(){resumeCard();if(cardTarget)resetCard();});
    if(Lampa.Player&&Lampa.Player.listener&&!window.__ualInlineRefresh){
      window.__ualInlineRefresh=true;
      var updateTimer;
      if(Lampa.Timeline&&Lampa.Timeline.listener)Lampa.Timeline.listener.follow('update',function(){
        if(!previousReset||playing)return;
        var owner=previousReset;
        clearTimeout(updateTimer);
        updateTimer=setTimeout(function(){if(owner===previousReset&&owner.update)owner.update();},180);
      });
      Lampa.Player.listener.follow('destroy',function(){
        if(previousReset&&previousReset.update)previousReset.update();
      });
    }
    cleanup.update=function(){
      if(!live()||!current)return;
      if(strip[0].updateProgress)strip[0].updateProgress();
    };
    function dismiss(){
      var old=dialog;
      dialog=null;
      if(old&&old.releaseKeys)old.releaseKeys();
      if(old&&document.body.contains(old[0]))Lampa.Modal.close();
    }
    function close(){
      run++;
      dismiss();
      during=false;
      if(!live())return;
      control.toggle('full_start');
      if(control.enabled().name!=='full_start'){
        if(activity.toggle)activity.toggle();
        else control.toggle('content');
      }
      var target=returnTo;
      if(!target||!start[0].contains(target)||!target.getClientRects().length)target=fullButton[0];
      focusCard(target);
    }
    function open(title,html,target,back){
      if(!live())return;
      dismiss();
      if(cardTarget)resetCard();
      dialog=html;
      during=true;
      Lampa.Modal.open({title:clean(title),html:html,size:'large',select:target,
        onBack:function(){if(dialog===html)back();}});

    }
    function menu(title,labels,choose,back){
      var box=$('<div class="ual-menu"></div>');
      labels.forEach(function(label,i){
        enter($('<div class="selector ual-action"></div>').text(label).appendTo(box),function(){
          if(dialog===box)choose(i);
        });
      });
      open(title,box,box.children()[0],back);
    }
    function load(promise,next,back,message){
      var id=++run;
      function cancel(){if(id===run){run++;back();}}
      menu(message||'UA Local',['Завантаження… Скасувати'],cancel,cancel);
      var owner=dialog;
      function active(){return id===run && live() && dialog===owner && document.body.contains(owner[0]);}
      promise.then(function(data){
        if(active())next(data);
      }).catch(function(err){
        if(!active())return;
        Lampa.Noty.show(clean(err.message)||'Джерело недоступне');
        back();
      });
    }
    // Keep provider ranking separate from identity checks shared by all clients.
    function canon(value){
      return String(value||'').toLowerCase().replace(/['’ʼ]/g,'').replace(/[\s.,:;!?()\[\]"/_\-–—]+/g,' ').trim();
    }
    function baseTitle(t){
      var n=canon(t);
      return query.serial?n.replace(/ (?:сезон|season|s) ?\d+$| \d+ сезон$/,''):n;
    }
    var alt=movie.alternative_titles||[];
    var aliases=[query.original,movie.original_title,movie.original_name,movie.title_ua,movie.title_en,movie.title,movie.name]
      .concat(alt.titles||alt.results||alt,movie.synonyms||[],(movie.translations||{}).translations||[])
      .map(function(v){
        v=v&&v.data||v;
        return baseTitle(typeof v==='string'?v:v&&(v.title||v.name));
      }).filter(function(n){return n&&(n!==baseTitle(query.title)||n===baseTitle(query.original));});
    function useTitles(info){
      if(!info||!live())return;
      var names=[],keys=[];
      [info.uk,info.en,query.title,query.original].concat(info.others).forEach(function(t){
        var k=baseTitle(t);
        if(!k||keys.indexOf(k)>=0)return;
        keys.push(k);
        if(k!==baseTitle(query.title)&&aliases.indexOf(k)<0)aliases.push(k);
        names.push(t);
      });
      // Preserve an explicit season from the original card and keep the UI title unchanged.
      var first=info.uk||query.title;
      if(query.serial&&uaTerm(query.title)!==query.title)first=query.title;
      var rest=names.filter(function(n){return baseTitle(n)!==baseTitle(first);});
      searchQuery=Object.assign({},query,{title:first,original:rest.shift()||query.original,titles:rest.slice(0,3),imdb:info.imdb});
      if(info.imdb&&!movie.imdb_id)searchQuery.mapping=animeMap(movie,query.serial,info.imdb);
    }
    function originalMatch(p){
      return [p.original,p.title].some(function(name){
        return String(name||'').split(/\s+\/\s+/).some(function(t){
          var n=baseTitle(t);return n&&aliases.indexOf(n)>=0;
        });
      });
    }
    function titleType(url){
      var path=String(url||'').split(/[?#]/)[0];
      if(/\/(?:serials?|serialy|series|tv|multserialy|season-\d+)(?:\/|$)/i.test(path))return 'serial';
      if(/\/(?:film|films|filmy|movie|movies)\/|\/movie-/i.test(path))return 'film';
      return '';
    }
    function readDetail(p,html){
      if(typeof html!=='string'||!/<(?:title|h1)\b/i.test(html))return;
      var template=document.createElement('template');
      template.innerHTML=html;
      var doc=template.content;
      function field(sel){var el=doc.querySelector(sel);return el?el.textContent.trim():'';}
      var title=field('title'),year=field('a[href*="/xfsearch/year/"],.release-year,.full-year').match(/(?:19|20)\d\d/);
      var label=html.match(/Рік(?: виходу)?\s*:\s*(?:<[^>]+>\s*){0,5}((?:19|20)\d{2})/i);
      if(label||!p.year&&year)p.year=Number(label?label[1]:year[0]);
      var orig=field('[itemprop="alternativeHeadline"],.origintitle,.foriginal,.oname,.original-title,.title-original,.orig-title,h1 + .alt-title');
      if(orig&&orig.length<140)p.original=p.uaBest?uaBestOriginal(orig,p.season):orig;
      if(/^https:\/\/uaserials\.fm\//i.test(p.url)&&!query.serial&&label&&Number(label[1])===Number(query.year)){
        // A shortened original is usable only with an exact localized film heading and year.
        var heading=field('h1 .oname_ua'),a=canon(orig),b=canon(query.original);
        var tail=a.split(' ').slice(-2).join(' ');
        p.fmAlias=!!heading&&canon(heading)===canon(query.title)&&a.length>=8&&
          (b.indexOf(a+' ')===0||(tail.length>=9&&tail.indexOf(' ')>0&&
          (' '+b).slice(-tail.length-1)===' '+tail));
      }
      if(!p.type)p.type=titleType(p.url)||(/^(?:мульт)?серіал|\d+\s*сезон/i.test(title)?'serial':/^(?:мульт)?фільм/i.test(title)?'film':'');
      var main=doc.querySelector('main,article,.full-story,.fullstory')||doc;
      function external(key,domain,pattern){
        var links=main.querySelectorAll('a[href*="'+domain+'"]');
        if(links.length!==1)return;
        var m=links[0].getAttribute('href').match(pattern);
        if(!m)return;
        if(key==='tmdb'&&/\/tv\//i.test(m[0])!==!!query.serial)p.idConflict=true;
        if(p[key]&&Number(String(p[key]).replace(/^tt/,''))!==Number(m[1]))p.idConflict=true;
        else p[key]=m[1];
      }
      external('imdb','imdb.com/title/',/^(?:https?:)?\/\/(?:www\.|m\.)?imdb\.com\/title\/tt(\d+)\b/i);
      external('tmdb','themoviedb.org/',/^(?:https?:)?\/\/(?:www\.)?themoviedb\.org\/(?:[a-z-]+\/)?(?:movie|tv)\/(\d+)\b/i);
      external('malId','myanimelist.net/anime/',/^(?:https?:)?\/\/(?:www\.)?myanimelist\.net\/anime\/(\d+)\b/i);
      var country=field('a[href*="/xfsearch/country/"]');
      if(country)p.country=country;
    }
    function identity(p,data){
      var type=p.type||titleType(p.url),imdb=movie.imdb_id||(movie.external_ids||{}).imdb_id||searchQuery.imdb;
      var episodes=data&&data.items&&data.items.some(function(it){return it.episode!=null||it.season!=null;});
      if(episodes&&!type)type='serial';
      if(type)p.type=type;
      if(p.idConflict||(type&&type!==(query.serial?'serial':'film'))||(!query.serial&&episodes))return -1;
      var tmdb=movie.tmdb_id||movie.themoviedb_id||((!movie.source||/^(tmdb|cub)$/i.test(movie.source))&&movie.id);
      var release=hikkaRelease(movie,p),player=hikkaRelease(movie,data);
      if(release<0||player<0)return -1;
      var verified=release>0||player>0;
      function conflict(a,b){
        a=String(a||'').replace(/^tt/i,'');b=String(b||'').replace(/^tt/i,'');
        if(!/^\d+$/.test(a)||!/^\d+$/.test(b)||!Number(a)||!Number(b))return false;
        if(Number(a)!==Number(b))return true;
        verified=true;
        return false;
      }
      if(conflict(p.imdb,imdb)||conflict(p.tmdb,tmdb)||
         conflict(p.malId||p.mal,movie.mal_id||movie.myanimelist_id)||conflict(p.malId,p.mal))return -1;
      if(data&&query.serial&&data.items&&data.items.length&&Number(movie.number_of_episodes)>1&&
         !episodes&&!p.season&&!data.season&&!p.mal)return 0;
      if(p.needsRelease&&release<=0&&player<=0)return data?-1:0;
      if(verified||p.mal)return 3;
      if(query.hikkaSeason>1&&+p.season>1&&+p.season!==query.hikkaSeason)return -1;
      var y=Number(p.year),start=Number(query.year),end=Number(query.yearEnd);
      var later=query.serial&&Number(p.season)>1;
      var sameYear=y&&start&&Math.abs(y-start)<=1;
      if(y&&start&&!sameYear&&!(later&&y>=start&&(!end||y<=end+1)))return -1;
      var original=originalMatch(p)||(p.uaBest&&uaBestRelease(p,movie));
      if(original)return 2;
      var exact=String(p.title||'').split(/\s+\/\s+/).some(function(t){return baseTitle(t)===baseTitle(query.title);});
      if(!exact&&!(later&&p.score>=100))return 0;
      // An international alias can differ from the native title. Require independent corroboration.
      if(p.original&&query.original&&canon(p.original)!==canon(query.title)){
        if(!(y&&y===start&&type&&(movie.original_language!=='en'||p.fmAlias&&type==='film')))return 0;
      }
      if(!original&&p.country&&movie.origin_country&&movie.origin_country.length){
        var code={'Румунія':'RO','США':'US','Україна':'UA','Японія':'JP','Велика Британія':'GB','Франція':'FR','Німеччина':'DE','Канада':'CA','Італія':'IT','Іспанія':'ES'}[p.country];
        if(code&&movie.origin_country.indexOf(code)<0)return 0;
      }
      if(sameYear||later&&y&&y>=start)return 1;
      if(!start&&type&&exact)return 1;
      return 0;
    }
    var checks=Object.create(null),statusButton;
    var ukvStop=null;
    function issue(err){
      if(err&&err.ukvReason)return err.ukvReason;
      if(err&&/лише трейлер/i.test(err.message))return 'Сайт повернув лише трейлер';
      if(err&&err.noPlayer)return 'На сторінці не знайдено відео';
      if(err&&/^(Інший сезон|Не збігається тип)/.test(err.message))return err.message;
      var code=Number(err&&err.status);
      if(code===403)return 'Доступ обмежено (403)';
      if(code===429)return 'Ліміт запитів (429)';
      if(code)return 'Недоступне (HTTP '+code+')';
      if(err&&err.message==='Невідомий формат пошуку')return err.message;
      if(err&&(err.message==='Відео недоступне'||err.message==='Час очікування минув'))return err.message;
      return 'Помилка запиту';
    }
    function stateOf(src){
      if(activeSources.indexOf(src)<0)return 'Вимкнено';
      if(pages.some(function(p){return p.hit.src.id===src.id;}))return 'Озвучки знайдено';
      if(alternates.some(function(r){return r.hit.src.id===src.id;}))return 'Інші збіги';
      var web=webPages.find(function(w){return w.name===src.name;});
      if(web)return web.note||'На сайті';
      if(!loading&&checks[src.id]==='Перевірка збігів…')return 'Збіги не підтверджено';
      return checks[src.id]||'Не перевірено';
    }
    function showReport(){
      if(!live())return;
      if(statusButton)return;
      statusButton=enter($('<div class="full-start__button selector ual-status"><span>Стан джерел</span></div>').appendTo(actions),function(el){
        returnTo=el;
        var labels=UAKinoLib.SOURCES.map(function(s){return s.name+' · '+stateOf(s);});
        menu('Стан джерел',labels,close,close);
      });
      if(onCard()&&control.enabled().name==='full_start'&&control.collectionAppend)control.collectionAppend(statusButton);
    }
    function searchOne(src){
      if(src.id==='uakino_best'&&ukvStop){
        checks[src.id]=ukvStop.ukvReason;
        return Promise.resolve(null);
      }
      var id=scanId,stage=expanding;
      return new Promise(function(resolve){
        var settled=false,usable=false;
        checks[src.id]='Пошук…';
        // Android serializes requests across providers. Charge this search only
        // while it can make progress, including all of its follow-up queries.
        var timer,started,remaining=15000,waiting=0,inFlight=0,autoCalls=0;
        function updateClock(){
          if(settled)return;
          if(waiting&&waiting===inFlight){
            if(timer!=null){
              clearTimeout(timer);
              timer=null;
              remaining-=Date.now()-started;
            }
          }else if(timer==null){
            started=Date.now();
            timer=setTimeout(function(){finish(null,'Час очікування минув');},Math.max(0,remaining));
          }
        }
        function onQueue(queued){
          waiting+=queued?1:-1;
          updateClock();
        }
        updateClock();
        function finish(hit,reason){
          if(settled)return;
          settled=true;
          usable=!!hit;
          if(id===scanId)checks[src.id]=reason||(hit?'Перевірка збігів…':'Нічого не знайдено');
          clearTimeout(timer);
          resolve(hit);
        }
        var detailPages=Object.create(null),trackRequests=Object.create(null);
        function valid(){
          // Previously accepted results can still play when the user returns.
          return live()&&(!settled||usable)&&(id===scanId||usable&&previousReset===cleanup);
        }
        function fetchSearch(url,options){
          if(src.id==='uakino_best'&&ukvStop)return Promise.reject(ukvStop);
          if(!valid())return Promise.reject(new Error('Пошук завершено'));
          // Give each quick provider its own bounded search + detail budget.
          var limit=src.id==='uakino_best'?5:src.id==='animeon'?10:src.id==='mikai'?6:4;
          if(light&&stage===expanding&&src.id==='animeon'&&q.kinoSeasons&&q.kinoSeasons.length>1){
            var track=url.match(/\/player\/(\d+)\/episodes\?/);
            if(track){
              var key=track[1],max=q.kinoSeasons.length>2?2:3;
              trackRequests[key]=(trackRequests[key]||0)+1;
              if(trackRequests[key]>max)return Promise.reject(Error('Ліміт автопошуку'));
            }
          }
          if(light&&stage===expanding&&autoCalls++>=limit)return Promise.reject(Error('Ліміт автопошуку'));
          inFlight++;
          outstanding++;
          function complete(){
            inFlight--;
            updateClock();
            outstanding--;
            if(!outstanding&&drain){var cb=drain;drain=null;cb();}
          }
          return request(url,options,valid,onQueue)
          .then(function(text){complete();return text;},function(err){
            if(src.id==='uakino_best'&&err&&err.ukvStop)ukvStop=err;
            complete();throw err;
          }).then(function(text){
            var p=detailPages[url];
            if(p){
              readDetail(p,text);
              if(identity(p)<0)throw Error('Інша назва або рік');
            }
            return text;
          });
        }
        var online=UAKinoLib.createClient({source:src,fetchText:fetchSearch}).online;
        if(src.extra)online=extraClient(src,fetchSearch,online);
        else if(src.adapter)online=catalogClient(src,fetchSearch,online);
        else if(src.id==='uaserials')online=alternateClient(src,fetchSearch,online);
        var q=searchQuery;
        Promise.resolve().then(function(){return online.findPages(q);}).then(function(rows){
          // Adapters search two names. Allow one further alias only when no match is confirmed.
          if(light||!rows||src.id==='mikai'||!(src.extra||src.adapter||src.id==='uaserials')||
             rows.some(function(p){return identity(p)>0;}))return rows;
          var extra=q.titles[0]||(rows.length&&canon(q.original)!==canon(q.title)&&q.original);
          if(!extra)return rows;
          return optional(function(){
            return online.findPages(Object.assign({},q,{title:extra,original:'',titles:[]})).then(function(more){
              return rows.concat(more.filter(function(p){return !rows.some(function(old){return old.url===p.url;});}));
            });
          },2200,rows);
        }).then(function(pages){
          if(src.id==='animeon'&&pages&&q.mapping)return q.mapping.match(pages);
          if(src.id!=='kinostrain'||!pages||!q.kinoSeasons||!q.kinoSeasons.length)return pages;
          // Each season URL must parse its own numbered player. Keep requests
          // in the normal queue and restrict expansion to one verified series.
          var root=pages.find(function(p){return p.type==='serial'&&identity(p)>0&&/\/season-\d+$/.test(p.url);});
          if(!root)return pages;
          q.kinoSeasons.slice(0,light?3:10).forEach(function(s){
            if(!Number.isInteger(s)||s<1||s===+root.season)return;
            pages.push(Object.assign({},root,{season:s,url:root.url.replace(/\d+$/,String(s))}));
          });
          return pages;
        }).then(function(pages){
          if(src.id==='uakino_best'&&light)pages=uaBestQuick(pages,q,identity);
          (pages||[]).forEach(function(p){
            // AnimeUA appends a bare season number to some verified series titles.
            if(src.id==='animeua'&&p.type==='serial'&&Number(p.season)>1){
              var stem=p.title.replace(/\s+\d+$/,'');
              if(stem!==p.title&&Number(p.title.slice(stem.length))===Number(p.season)&&
                 baseTitle(stem)===baseTitle(q.title))p.original=stem;
            }
            detailPages[p.url]=p;
          });
          finish(pages&&pages.length?{src:src,online:online,pages:pages,cache:[]}:null);
        },function(err){finish(null,issue(err));});
      }).catch(function(err){checks[src.id]=issue(err);return null;});
    }
    var webPages=[],webButton;
    var webInfo=$('<div class="ual-web-info" style="font-size:.78em;color:#d5e2eb"></div>').insertAfter(strip);
    function webMenu(){
      var choices=[],labels=[];
      webPages.forEach(function(w){
        choices.push(w);
        labels.push(w.name+' · '+w.title+(w.note?' · '+w.note:'')+' ↗');
      });
      menu('Відкрити на сайті',labels,function(i){
        var choice=choices[i],url=choice.url;
        close();
        try{
          if(window.AndroidJS&&typeof window.AndroidJS.openBrowser==='function')return window.AndroidJS.openBrowser(url);
          var tab=window.open(url,'_blank');
          if(tab){tab.opener=null;return;}
        }catch(e){}
        Lampa.Noty.show('Відкрийте у браузері '+url);
      },close);
    }
    function addWeb(hit,j,url,info){
      if(!live()||url!==hit.pages[j].url||!/^https:\/\//.test(url)||webPages.some(function(w){return w.url===url;}))return;
      webPages.push({url:url,title:hit.pages[j].title,name:hit.src.name,note:info.note});
      var voices=info.voices||[],details=[info.quality,info.note].concat(voices.slice(0,4)).filter(Boolean);
      if(info.episodeCount)details.push('Серій: '+info.episodeCount);
      if(voices.length>4)details.push('ще '+(voices.length-4));
      if(info.note)details=[];
      if(details.length&&query.serial)details.unshift(hit.pages[j].title);
      if(details.length)$('<div style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis"></div>').text('На сайті ↗ · '+hit.src.name+' · '+details.join(' · ')).appendTo(webInfo);
      if(!webButton){
        webButton=enter($('<div class="full-start__button selector ual-web"><span></span></div>').appendTo(actions),function(el){returnTo=el;webMenu();});
        if(onCard()&&control.enabled().name==='full_start'&&control.collectionAppend)control.collectionAppend(webButton);
      }
      webButton.find('span').text('На сайті ↗ '+webPages.length);
    }
    function groupPage(hit,j,data,manual){
      var candidate=hit.pages[j];
      if(data){
        if(!candidate.year&&data.year)candidate.year=data.year;
        if(!candidate.original&&data.original)candidate.original=data.original;
      }
      // UAFlix and AnimeON can wrap a verified film in one S01E01 entry per track.
      if(!query.serial&&/^(uaflix|animeon)$/.test(hit.src.id)&&data&&Array.isArray(data.items)&&
          (candidate.type||titleType(candidate.url))==='film'&&identity(candidate)>0&&
          data.items.every(function(i){return +i.episode===1&&(i.season==null||+i.season===1);})){
        data=Object.assign({},data,{items:data.items.map(function(i){
          return Object.assign({},i,{season:null,episode:null});
        })});
      }
      var rank=identity(candidate,data);
      if(rank<0)throw Error('Не збігається тип, рік або ідентифікатор');
      if(!manual&&!rank){
        // Some UASerials embeds return a single player without episode numbers.
        if(hit.src.id==='uaserials'&&query.serial&&identity(candidate)>0&&
           candidate.url.indexOf('https://uaserials.com/')===0&&data&&data.items&&data.items.length){
          addWeb(hit,j,candidate.url,{note:'Вибір серії на сайті'});
          return {webOnly:true};
        }
        throw Error('Перевірте назву, тип і рік');
      }
      if(data&&data.web)addWeb(hit,j,data.web,data);
      if(data&&data.web&&!data.items.length)return {webOnly:true};
      if(!data||!data.items||!data.items.length)throw Error('Відео недоступне');
      var p=hit.pages[j],series=query.serial||data.items.some(function(it){return it.episode!=null;});
      var groups=[],seasons=[];
      var part=movie.source==='hikka_ua'&&series&&!(+movie.number_of_seasons>1);
      var rel=releaseNumber(movie);
      var localRelease=part&&(hikkaRelease(movie,p)>0||hikkaRelease(movie,data)>0);
      var multi=data.items.some(function(i){return +i.season>1;});
      var split=series&&releasePlan(movie);
      // Some pages use 1–25, others have an independent 1–13 release, even
      // within the same source. Infer numbering separately for each track.
      var spans=Object.create(null);
      function pageSeason(it){
        var season='';
        [it.season,data.season,p.season].some(function(value){
          var match=String(value==null?'':value).trim().match(/^(?:(?:сезон|season|s)\s*)?(\d+)$/i);
          if(!match)return false;
          season=String(Number(match[1]));
          return true;
        });
        return season;
      }
      if(split)data.items.forEach(function(it){
        var s=pageSeason(it),key=s+'|'+(it.group||''),n=+it.episode;
        if(it.malEpisode||n<1||!Number.isInteger(n))return;
        var span=spans[key]||(spans[key]={min:n,max:n});
        span.min=Math.min(n,span.min);span.max=Math.max(n,span.max);
      });
      data.items.forEach(function(it){
        var season='';
        if(series){
          season=pageSeason(it);
          if(p.releaseOnly&&+p.season>0)season=String(p.season);
          if(split&&season!=='0'){
            var span=spans[season+'|'+(it.group||'')],num=+it.episode;
            var mal=+(it.mal||p.mal||p.malId||data.malId),release=split.mal.indexOf(mal)+1;
            if(mal&&!release)return;
            if(release){
              if(+season>1&&+season!==release)return;
              season=String(release);
              if(+it.malEpisode>0)it=Object.assign({},it,{episode:+it.malEpisode});
            }else if(!multi&&+p.season>1){
              season=String(+p.season);
            }else if(!multi&&localRelease){
              season=String(rel);
            }else if(!season)season='1';
            // A continuous season can coexist with another track numbered locally.
            // Only split when the track itself provides evidence of absolute numbering.
            if(!release&&hit.src.id!=='kinostrain'&&span&&span.max>split.sizes[+season-1]&&
               (+season===1&&!multi||+season>1&&span.min>releaseOffset(split,+season))){
              var local=absoluteEpisode(split,num);
              if(!local||+season>1&&local.s!==+season)return;
              season=String(local.s);
              it=Object.assign({},it,{episode:local.n});
            }
            var last=movie.last_episode_to_air;
            var confirmed=+season>1&&last&&+last.season_number===+season&&+last.episode_number>=+it.episode;
            if(!confirmed&&(!split.sizes[+season-1]||+it.episode>split.sizes[+season-1]))return;
          }
          if(part){
            if(+it.mal&&+movie.mal_id&&+movie.mal_id!==+it.mal)return;
            var localFirst=season==='1'&&!multi&&(localRelease||(+it.mal>0&&+it.mal===+movie.mal_id)||+p.season===rel);
            if(season==='0'||season&&+season!==rel&&!localFirst)return;
            // Do not attach bonus entries to the completed Hikka season in Sync.
            if(movie.status==='Ended'&&+movie.number_of_episodes>0&&+it.episode>+movie.number_of_episodes)return;
            season=String(rel);
          }else if(!season&&movie.number_of_seasons===1)season='1';
        }
        var voice=String(it.group||'').trim()||hit.src.name;
        if(season!==''&&seasons.indexOf(season)<0)seasons.push(season);
        if(p.uaBest)voice=uaBestVoice(voice);
        var same=groups.filter(function(g){return g.season===season&&g.voice===voice;});
        // Each film stream gets a button. A series groups only distinct episode numbers.
        var bucket=series&&same.filter(function(g){
          return it.episode==null||!g.numbers[it.episode];
        })[0];
        if(!bucket){
          bucket={season:season,voice:voice,label:voice.toLowerCase().replace(/\s+/g,' ').trim(),slot:same.length,
            items:[],numbers:Object.create(null),height:resolution(voice)};
          groups.push(bucket);
        }
        if(it.episode!=null)bucket.numbers[it.episode]=true;
        bucket.items.push(it);
        bucket.height=Math.max(bucket.height,resolution(it.quality),streamHeight(it.stream));
      });
      if(!groups.length)throw Error(part?'Інший сезон Hikka':'Інший сезон або спецвипуск');
      seasons.sort(function(a,b){return (a==='0'?Infinity:Number(a))-(b==='0'?Infinity:Number(b));});
      if(groups.length===1&&!groups[0].height)groups[0].height=resolution(data.quality)||resolution(p.quality);
      return {hit:hit,j:j,p:p,series:series,groups:groups,seasons:seasons,poster:data.poster||p.poster};
    }
    function pageFor(hit,j,manual){
      var now=Date.now(),old=hit.cache[j];
      if(old&&now-old.time<300000)return old.promise;
      var entry={time:now};
      hit.cache[j]=entry;
      entry.promise=Promise.resolve().then(function(){
        return hit.online.loadPage(hit.pages[j].url);
      }).then(function(data){return groupPage(hit,j,data,manual);}).catch(function(err){
        if(hit.cache[j]===entry)delete hit.cache[j];
        throw err;
      });
      return entry.promise;
    }
    // A voice always belongs to one page. Never share playback between providers.
    var pages=[],alternates=[],serialId=0,loading=false;
    function variants(season){
      var out=[];
      pages.forEach(function(p){
        p.groups.forEach(function(g){if(g.season===season)out.push(g);});
      });
      return out;
    }
    function seasons(){
      var all=[];
      pages.forEach(function(p){
        p.seasons.forEach(function(k){if(all.indexOf(k)<0)all.push(k);});
      });
      function rank(k){return k==='0'?1e5:Number(k);}
      return all.sort(function(a,b){return rank(a)-rank(b);});
    }
    function seasonLabel(s){return s==='0'?'Спецвипуски':s;}
    function firstGroup(page){
      return page.groups.filter(function(g){return g.season===page.seasons[0];})[0]||page.groups[0];
    }
    function accept(page){
      var first=pages.indexOf(page)<0;
      if(first){
        // Collapse only identical player + voice + episode sets. Keep distinct backup players.
        function signature(g){
          var list=[];
          for(var i=0;i<g.items.length;i++){
            var it=g.items[i],url=it.stream&&it.stream.url||it.url||it.player;
            if(typeof url!=='string'||!/^https?:\/\//i.test(url))return '';
            list.push(JSON.stringify([url,String(it.episode||0),it.quality||'',typeof it.player==='string'?it.player:'']));
          }
          return JSON.stringify([g.season,g.label,g.height,list.sort()]);
        }
        var keys=Object.create(null);
        pages.forEach(function(old){old.groups.forEach(function(g){keys[signature(g)]=true;});});
        page.groups=page.groups.filter(function(g){
          var key=signature(g);
          if(!key)return true;
          if(keys[key])return false;
          keys[key]=true;return true;
        });
        if(!page.groups.length){
          checks[page.hit.src.id]='Збігається з уже доданими озвучками';
          return false;
        }
        page.seasons=page.seasons.filter(function(s){return page.groups.some(function(g){return g.season===s;});});
        page.groups.forEach(function(g){g.page=page;g.key=++serialId;});
        pages.push(page);
      }
      // Prefer a numbered season without moving the cursor during an active selection.
      if(!current||(!current.season&&page.seasons.length&&!dialog&&!cardTarget))current=firstGroup(page);
    }
    // Season changes outside the bounded first pass reuse the verified show.
    // The request still goes through the same queue and is ignored on card exit.
    function fetchSelectedSeason(s){
      clearTimeout(kinoTimer);
      if(!query.kinoSeasons||query.kinoSeasons.indexOf(+s)<0||!current)return;
      var token=scanId;
      kinoTimer=setTimeout(function(){
        if(!live()||token!==scanId||!current||current.season!==s||previousReset!==cleanup)return;
        var show=pages.find(function(p){return p.hit.src.id==='kinostrain'&&/\/season-\d+$/.test(p.p.url);});
        if(!show||variants(s).some(function(g){return g.page.hit.src.id==='kinostrain';}))return;
        var hit=show.hit,url=show.p.url.replace(/\d+$/,s);
        var j=hit.pages.findIndex(function(p){return p.url===url;});
        if(j<0)j=hit.pages.push(Object.assign({},show.p,{season:+s,url:url}))-1;
        pageFor(hit,j).then(function(page){
          if(!live()||token!==scanId||previousReset!==cleanup||page.webOnly)return;
          accept(page);refresh();
        },function(err){if(token===scanId)checks.kinostrain=issue(err);});
      },250);
    }
    function chooseSeason(s){
      var list=variants(s);
      var same=list.filter(function(g){return g.voice===current.voice;});
      var provider=same.filter(function(g){return g.page.hit===current.page.hit;});
      current=provider.filter(function(g){return g.slot===current.slot;})[0]||provider[0]||same[0]||list[0];
      paintCard();
      fetchSelectedSeason(s);
      focusCard(strip.find('.ual-voice[aria-pressed=true]')[0]);
    }
    function siblings(g){
      return variants(g.season).filter(function(v){return v.label===g.label;});
    }
    // Two spellings of one studio on KinoStrain can point to different players.
    // Keep both choices visible. Never match subtitles or a different release.
    function kinoBackups(group,item){
      var page=group.page;
      if(page.hit.src.id!=='kinostrain'||!page.series||!group.season||item.episode==null)return [];
      function sameStudio(g){return /^(takozvuchimo|так,\s*озвучимо!)$/i.test(g.label);}
      if(!sameStudio(group))return [];
      return page.groups.filter(function(g){
        return g.season===group.season&&g.label!==group.label&&sameStudio(g)&&g.numbers[item.episode];
      });
    }
    function voiceButton(g){
      var button=$('<div class="ual-filter ual-voice selector" role="button"><span></span><em></em></div>');
      button.attr('data-ual-voice',g.key).find('span').text(g.voice);
      enter(button,function(el){
        returnTo=el;
        if(current.label!==g.label)current=g;
        paintCard();
        grid(siblings(current).length>1?'source':'episode');
      });
      return button;
    }
    function redraw(container){
      var list=variants(current.season),all=seasons(),choices=container.find('.ual-voices');
      var groups=Object.create(null),unique=[];
      list.forEach(function(g){
        if(!groups[g.label]){groups[g.label]=[];unique.push(g);}
        groups[g.label].push(g);
      });
      choices.children().each(function(){
        var key=this.getAttribute('data-ual-voice');
        if(!unique.some(function(g){return String(g.key)===key;}))$(this).remove();
      });
      unique.forEach(function(g){
        var opt=choices.children('[data-ual-voice="'+g.key+'"]');
        if(!opt.length){opt=voiceButton(g).appendTo(choices);}
        var family=groups[g.label];
        opt.find('em').text(family.length>1?String(family.length):'').toggle(family.length>1);
        opt.attr('aria-pressed',String(current.label===g.label)).attr('title',family.map(function(x){return x.page.hit.src.name;}).join(', '));
        badge(opt,Math.max.apply(null,family.map(function(x){return x.height;})));
      });
      var seasonRow=container.find('.ual-seasons');
      seasonRow.toggle(!!all.length);
      all.forEach(function(s,i){
        var opt=seasonRow.children('[data-season="'+s+'"]');
        if(!opt.length){
          opt=$('<div class="ual-filter selector" role="button"></div>').text((s!=='0'?'Сезон ':'')+seasonLabel(s)).attr('data-season',s);
          var before=seasonRow.children().eq(i);
          if(before.length)opt.insertBefore(before);else opt.appendTo(seasonRow);
          enter(opt,function(el){returnTo=el;chooseSeason(s);});
        }
        opt.attr('aria-pressed',String(s===current.season));
      });
      container.find('.ual-pending').text(loading?' · '+searchLabel():'');
      {
        var sources=container.find('.ual-sources'),counts=Object.create(null);
        sources.children('[data-source]').each(function(){
          var k=this.getAttribute('data-source');
          if(!groups[current.label].some(function(g){return String(g.key)===k;}))$(this).remove();
        });
        groups[current.label].forEach(function(g){
          var name=g.page.hit.src.name;
          counts[name]=(counts[name]||0)+1;
          var opt=sources.children('[data-source="'+g.key+'"]');
          if(!opt.length){
            opt=$('<div class="ual-filter ual-source selector" role="button"></div>').attr('data-source',g.key)
              .text(name+(counts[name]>1?' · '+counts[name]:'')).appendTo(sources);
            enter(opt,function(){current=g;paintCard();grid('episode');});
          }
          badge(opt,g.height);
          opt.attr('aria-pressed',String(g===current));
        });
        if(!alternates.length)container.find('.ual-alt').remove();
        if(alternates.length&&!container.find('.ual-alt').length){
          enter($('<div class="ual-filter ual-alt selector">Інші збіги</div>').appendTo(sources),results);
        }
      }
    }
    function paintCard(){
      if(!live()||!current)return;
      if(!strip.find('.ual-voices').length){
        strip.html('<div class="ual-card-head ual-seasons"></div><div class="ual-heading">Озвучка<span class="ual-pending"></span></div>'+
          '<div class="ual-card-voices ual-voices"></div><div class="ual-heading">Джерело</div><div class="ual-sources"></div>'+
          '<div class="ual-tools"><div class="ual-filter ual-go selector" role="button"></div><div class="ual-count"></div>'+
          '<div class="ual-loading" role="status"></div></div><div class="ual-pages ual-choices"></div><div class="ual-grid"></div>');
      }
      redraw(strip);
      if(displayed!==current){
        if(opening&&displayed){run++;opening=false;strip.find('.ual-loading').empty();}
        displayed=current;
        strip[0].activeSeason=current.season||'1';
        strip[0].repaintEpisodes=null;
        renderGroup(current);
      }
      var fresh=strip.find('.selector').not('.ual-tracked').addClass('ual-tracked');
      fresh.on('hover:focus.ual focus.ual',function(){cardFocus(this);});
      if(fresh.length&&onCard()&&!during){
        if(cardTarget&&strip[0].contains(cardTarget)&&control.collectionSet)focusCard(cardTarget);
        else if(control.collectionAppend)control.collectionAppend(fresh);
      }
      followCard();
      if(!returnTo||!start[0].contains(returnTo))returnTo=fullButton[0];
    }
    function refresh(){if(live()&&current)paintCard();}
    function addAlternate(row,checkOnly){
      var p=row.hit.pages[row.j],rank=identity(p);
      if(rank<0||!p.title||!p.url)return;
      var cleanTitle=canon(p.title);
      if(!cleanTitle||/^(?:трейлер|тизер|анонс|реклама|дивитися онлайн|без назви|trailer|teaser|undefined|null)$/.test(cleanTitle))return;
      if(/(?:^| )(трейлер|тизер|анонс|trailer|teaser)(?: |$)/.test(cleanTitle)&&cleanTitle!==canon(query.title))return;
      var titles=aliases.concat([baseTitle(query.title)]).filter(Boolean);
      var exact=[p.title,p.original].some(function(t){
        return String(t||'').split(/\s+\/\s+/).some(function(v){return titles.indexOf(baseTitle(v))>=0;});
      });
      if(rank<3&&!exact)return;
      if(alternates.concat(pages).some(function(other){return pageKey(other)===pageKey(row);}))return;
      if(checkOnly)return true;
      row.reason=row.reason||(!p.year?'Рік невідомий':p.original&&!originalMatch(p)?'Інша оригінальна назва':'Недостатньо даних');
      alternates.push(row);
      return true;
    }
    function pageKey(row){
      var p=row.hit.pages[row.j];
      return JSON.stringify([row.hit.src.id,String(p.season||''),p.url]);
    }
    function results(){
      var entries=alternates.slice().sort(function(a,b){
        return identity(b.hit.pages[b.j])-identity(a.hit.pages[a.j]);
      });
      function back(){if(current)grid('voice');else close();}
      menu('Інші збіги',entries.map(function(row){
        var p=row.hit.pages[row.j];
        return p.title+(p.original?' · '+p.original:'')+(p.type==='serial'?' · Серіал':p.type==='film'?' · Фільм':'')+(p.country?' · '+p.country:'')+(p.season&&!/сезон/i.test(p.title)?' · Сезон '+p.season:'')+(p.year?' · '+p.year:'')+' · '+row.hit.src.name+' · '+row.reason;
      }),function(i){
        var row=entries[i];
        load(pageFor(row.hit,row.j,true),function(page){
          if(page.webOnly)return webMenu();
          var index=alternates.indexOf(row);
          if(index>=0)alternates.splice(index,1);
          if(accept(page)===false){grid('voice');return;}
          current=firstGroup(page);
          paintCard();
          grid('voice');
        },results);
      },back);
    }
    function grid(focus,selected){
      if(!live()||!current)return;
      if(dialog){dismiss();during=false;control.toggle('full_start');}
      paintCard();
      var target=focus==='episode'?strip.find('[data-ual-index="'+selected+'"]')[0]||strip.find('.ual-grid')[0].resume:
        strip.find((focus==='source'?'.ual-source':'.ual-voice')+'[aria-pressed=true]')[0];
      if(target){returnTo=target;focusCard(target);}
    }
    function renderGroup(m){
      var page=m.page;
      episodeGrid(strip,m,play,movie,stillCache,function(target){
        paintCard();focusCard(target);
      });
      function play(n){
        if(opening||current!==m||!live())return;
        returnTo=strip.find('[data-ual-index="'+n+'"]')[0]||strip.find('.ual-go')[0];
        var attemptId=run+1,session={},selected=m;
        function resolveEpisode(group,index,initial){
          var item=group.items[index],series=group.page.series;
          var options=[group].concat(kinoBackups(group,item),siblings(group).filter(function(g){
            return g!==group&&g.page.series===series&&(!series||(item.episode!=null&&group.season!==''));
          }));
          function valid(){return initial?run===attemptId&&live():playlistSession===session;}
          function resolveStream(i){
            var candidate=options[i],origin=candidate.page;
            return pageFor(origin.hit,origin.j).then(function(fresh){
              if(!valid())throw Error('Скасовано');
              var bucket=fresh.groups&&fresh.groups.filter(function(g){
                return g.season===candidate.season&&g.voice===candidate.voice&&g.slot===candidate.slot;
              })[0];
              var entry=bucket&&(item.episode==null?bucket.items[index]:bucket.items.filter(function(e){return e.episode===item.episode;})[0]);
              if(!entry)throw Error('Ця серія недоступна');
              return Promise.resolve(entry.stream||origin.hit.online.stream(entry.url,entry.referrer||origin.p.url)).then(function(stream){
                if(stream&&stream.items&&stream.items.length){
                  var tracks=stream.items;
                  if(series&&origin.hit.src.id==='kinostrain'&&item.episode!=null){
                    tracks=tracks.filter(function(t){
                      return (t.season==null||+t.season===+candidate.season)&&
                        (t.episode==null?stream.items.length===1:+t.episode===+item.episode);
                    });
                  }
                  stream=tracks[0]&&tracks[0].stream;
                }
                stream=playerStream(stream);
                if(!stream)throw Error('Немає прямого посилання');
                return {stream:stream,entry:entry,choice:candidate};
              });
            }).catch(function(err){
              if(valid()&&options[i+1])return resolveStream(i+1);
              throw err;
            });
          }
          return resolveStream(0).then(function(result){
            return query.mapping.skips(result.entry,group.season).then(function(skips){result.skips=skips;return result;});
          });
        }
        function applyStream(video,result){
          var s=result.stream;
          video.url=s.url;
          if(s.quality)video.quality=s.quality;
          if(s.subtitles)video.subtitles=s.subtitles;
          if(result.skips.length)video.segments={skip:result.skips};
          if(result.choice!==selected)Lampa.Noty.show('UA Local · '+result.choice.page.hit.src.name+
            (result.choice.label!==selected.label?' · резервний плеєр':''));
          var h=streamHeight(s);
          if(h>result.choice.height){result.choice.height=h;if(live())paintCard();}
        }
        inlineLoad(resolveEpisode(selected,n,true),function(result){
          var entries=selected.items,season=selected.season;
          var list=entries.map(function(item,index){
            var num=item.episode!=null?item.episode:index+1,ep=(stillCache[season]||{})[num];
            var video={title:clean(page.series?'Серія '+num+(ep&&ep.name?' · '+ep.name:''):item.title||page.p.title),
              uaLocal:true,card:movie,timeline:timeline(movie,season,item,index,page.series)};
            if(page.series){
              if(!video.timeline.syncUnknown){
                video.season=video.timeline.season!=null?video.timeline.season:Number(season||1);
                video.episode=video.timeline.episode!=null?video.timeline.episode:Number(num);
              }
              video.thumbnail=artwork(ep&&ep.still_path||movie.backdrop_path,'w300');
            }
            if(index===n)applyStream(video,result);
            else video.url=function(call){
              if(playlistSession!==session)return;
              resolveEpisode(selected,index,false).then(function(next){
                if(playlistSession!==session)return;
                applyStream(video,next);
                call();
              }).catch(function(){
                if(playlistSession!==session)return;
                Lampa.Noty.show('UA Local · Серія недоступна');
                if(Lampa.Player.close)Lampa.Player.close();
              });
            };
            return video;
          });
          var first=Object.assign({},list[n]);
          // External players accept only resolved strings. Keep the lazy list for Lampa.
          first.playlist=list.map(function(v,i){
            if(i===n)return Object.assign({},v);
            var s=playerStream(entries[i].stream);
            if(s)return Object.assign({},v,{url:s.url,quality:s.quality,subtitles:s.subtitles});
          }).filter(Boolean);
          session.external=first.playlist;session.list=list;
          playlistSession=session;
          observeSize=function(height){
            if(!live()||height<=result.choice.height)return;
            result.choice.height=height;paintCard();
          };
          try{Lampa.Player.play(first);Lampa.Player.playlist(list);}catch(err){
            observeSize=null;playlistSession=null;
            Lampa.Noty.show('UA Local · Не вдалося запустити програвач');
          }
        },function(){grid('episode',n);});
      }
    }
    // UAKino 1.1: expose only the current card's track metadata and selection.
    // Search, title checks, playback and navigation still belong to UA Local.
    var kinoProvider=activeSources.find(function(s){return s.id==='uakino_best';});
    var voiceScan=false, kinoComplete=false;
    function kinoGroups(){
      var result=[];
      pages.forEach(function(page){
        if(page.hit.src===kinoProvider)result=result.concat(page.groups);
      });
      return result;
    }
    if(UAKinoLib.SOURCES.some(function(s){return s.id==='uakino_best';})){
      strip[0].ualKinoVoices={
        restrict:function(reason){
          if(!ukvStop){
            ukvStop=new Error(reason);ukvStop.ukvReason=reason;ukvStop.ukvStop=true;
          }
        },
        read:function(){
          var status=ukvStop?ukvStop.ukvReason:(kinoProvider?stateOf(kinoProvider):'Вимкнено');
          return {
            disabled:!kinoProvider, busy:loading, complete:kinoComplete,
            blocked:!!ukvStop||/\b(401|403|429)\b/.test(status),status:status,
            alternates:alternates.some(function(a){return a.hit.src===kinoProvider;}),
            rows:kinoGroups().map(function(g){
              return {key:g.key,voice:g.voice,season:g.season,height:g.height,
                episodes:g.page.series?g.items.length:0,selected:current===g};
            })
          };
        },
        search:function(){
          if(ukvStop||!kinoProvider||!live()||loading||!onCard())return false;
          resumeCard();
          clearTimeout(autoTimer);
          searching=null;
          begin(false,true);
          return true;
        },
        choose:function(key){
          if(!live()||!kinoProvider)return false;
          var group=kinoGroups().find(function(g){return g.key===key;});
          if(!group)return false;
          resumeCard();
          current=group;
          grid('episode');
          return true;
        }
      };
    }
    function begin(quick,onlyKino){
      if(searching)return searching;
      var id=scanId;
      function active(){return id===scanId&&live();}
      light=!!quick;
      voiceScan=!!onlyKino;
      if(!quick)kinoComplete=false;
      var anime=!!(query.mapping&&query.mapping.plan||movie.mal_id||movie.myanimelist_id||movie.source==='hikka_ua'||movie.original_language==='ja'||
        /^(ko|zh)$/.test(movie.original_language)&&Array.isArray(movie.genres)&&movie.genres.some(function(g){return g&&g.id===16;}));
      var sources=light?activeSources.filter(function(x){return x.id==='kinostrain'||x.id==='uaflix'||x.id==='kinotron'||x.id==='petlura'||anime&&x.id==='mikai';}):activeSources;
      if(onlyKino)sources=[kinoProvider];
      // petlura is UASerials.fm (already in the first pass). ufme is UAFilm.
      var extra=light&&enabled('ual_auto_extended')?activeSources.filter(function(x){
        return anime&&x.id==='animeon'||/^(uaserials|eneyida|vezha|ufme)$/.test(x.id);
      }):[];
      // Reuse a verified KinoStrain result when expanding the quick search.
      var kino=pages.filter(function(page){return page.hit.src.id==='kinostrain';});
      var missing=query.kinoSeasons&&query.kinoSeasons.some(function(s){
        return !kino.some(function(page){return +page.p.season===s;});
      });
      sources=sources.filter(function(x){return x.id!=='kinostrain'||!kino.length||missing;});
      function priority(src){
        if(src.id==='kinostrain')return 3;
        if(quick&&src.id==='mikai')return 2;
        return /^(petlura|kinotron|uaflix)$/.test(src.id)?1:0;
      }
      sources.sort(function(a,b){return priority(b)-priority(a);});
      loading=true;
      if(!quick&&!onlyKino)checks=Object.create(null);
      var retry=quick?[]:alternates.filter(function(a){return !onlyKino||a.hit.src===kinoProvider;});
      var scheduled=Object.create(null);
      var metadata=quick||onlyKino||!sources.length?Promise.resolve():optional(function(){
        return titleInfo(movie,query.serial);
      },2000,null).then(function(info){if(active())useTitles(info);}).catch(function(){if(active())searchQuery=query;});
      pages.forEach(function(page){
        // AnimeON makes a separate request per track. Retry any omitted
        // translations on a full scan, deduplicating already loaded streams.
        if(quick||page.hit.src.id!=='animeon')scheduled[pageKey(page)]=true;
      });
      alternates=onlyKino?alternates.filter(function(a){return a.hit.src!==kinoProvider;}):[];
      showSearch();
      var queue=[],busy=0,pending=sources.length,ready;
      searching=new Promise(function(resolve){ready=resolve;});
      function fetchPage(row){
        busy++;
        pageFor(row.hit,row.j).then(function(page){
          if(!active())return;
          if(page.webOnly)return;
          accept(page);
          refresh();
          ready(current);
        },function(err){
          if(!active()||!err)return;
          if(err.message==='Ліміт автопошуку')row.reason='Очікує повного пошуку';
          else if(err.message!=='Перевірте назву, тип і рік'){
            if(err.message!=='Інша назва або рік')checks[row.hit.src.id]=issue(err);
            var src=row.hit.src;
            if((/лише трейлер/i.test(err.message))&&
               identity(row.p)>0&&row.p.url.indexOf(src.host+'/')===0){
              addWeb(row.hit,row.j,row.p.url,{note:issue(err)});
            }
            return;
          }
          addAlternate(row);
        }).then(function(){busy--;pump();});
      }
      function pump(){
        if(!active()){queue=[];ready(null);return;}
        if(ukvStop)queue=queue.filter(function(r){return r.hit.src.id!=='uakino_best';});
        while(busy<3&&queue.length){
          if(queue[0].hit.src.id==='uakino_best'&&busy)break;
          var nextRow=queue.shift();
          fetchPage(nextRow);
          if(nextRow.hit.src.id==='uakino_best')break;
        }
        if(pending||busy)return;
        if(outstanding){drain=pump;return;}
        // Drain both search and detail requests before starting each extra source.
        // A manual full scan takes precedence over the rest of the second pass.
        if(!fullQueued&&extra.length&&start[0].getClientRects().length){
          pending=1;
          var next=extra.shift(),first=!expanding;
          expanding=next.id;
          if(first)showSearch();
          startSource(next);
          return;
        }
        expanding='';
        light=false;
        loading=false;
        voiceScan=false;
        if(!quick&&kinoProvider)kinoComplete=true;
        if(fullQueued){
          fullQueued=false;
          searching=null;
          begin(false).then(ready);
          return;
        }
        fullButton.attr('aria-busy','false');
        if(!quick)showReport();
        if(!current){
          if(!activeSources.length)strip.text('UA Local · Увімкніть джерела в налаштуваннях');
          else if(alternates.length){
            var altButton=enter($('<div class="ual-filter ual-alt selector" role="button">Інші збіги</div>').appendTo(strip.empty()),function(el){
              returnTo=el;results();
            });
            if(onCard()&&control.enabled().name==='full_start'&&control.collectionAppend)control.collectionAppend(altButton);
          }
          else strip.text(webPages.length?'UA Local · Доступно через кнопку «На сайті»':quick?'UA Local · Для повного пошуку натисніть «Усі джерела»':'UA Local · Озвучок не знайдено · див. «Стан джерел»');
          searching=null;
        }else refresh();
        ready(current);
      }
      function schedule(row){
        var key=pageKey(row);
        if(scheduled[key])return;
        scheduled[key]=true;
        row.reason='';
        queue.push(row);
      }
      metadata.then(function(){
        if(!active()){ready(null);return;}
        retry.forEach(schedule);
        pump();
        sources.forEach(startSource);
      });
      function startSource(src){
        searchOne(src).then(function(hit){
          pending--;
          if(hit&&active()){
            hit.pages.map(function(p,j){return {hit:hit,j:j,p:p};}).sort(function(a,b){
              return identity(b.p)-identity(a.p)||(b.p.score||0)-(a.p.score||0);
            }).forEach(function(row){
              var p=row.p,rank=identity(p);
              if(rank<0||scheduled[pageKey(row)])return;
              if(!rank){
                // Only inspect plausible titles. Defer weak matches on TV until full search.
                if(quick&&(p.relaxed||p.score!=null&&p.score<70)){
                  row.reason='Очікує повного пошуку';
                  addAlternate(row);
                  return;
                }
                // A combined CX season listing may use a movie subtitle. Verify its original title on the detail page.
                var inspect=!quick&&hit.src.id==='cx'&&query.serial&&p.type==='serial'&&p.score>=75&&
                  canon(p.title).indexOf(canon(searchQuery.title)+' ')===0;
                if(!inspect&&!addAlternate(row,true))return;
              }
              schedule(row);
            });
            queue.sort(function(a,b){
              var s=current?current.season:'1';
              function priority(row){return row.p.season&&String(row.p.season)!==s?0:1;}
              return priority(b)-priority(a)||(b.p.score||0)-(a.p.score||0);
            });
          }
          pump();
        });
      }
      return searching;
    }
    function searchLabel(){
      if(voiceScan&&!fullQueued)return 'Пошук озвучок UAKino.best…';
      if(!light||fullQueued)return 'Пошук у всіх джерелах…';
      return expanding?'Розширений пошук…':'Пошук озвучок…';
    }
    function showSearch(){
      var full=!light||fullQueued;
      fullButton.attr('aria-busy',String(full));
      if(current)paintCard();
      else strip.text('UA Local · '+searchLabel());
    }
    // Expand a running quick scan once, without changing activities.
    enter(fullButton,function(){
      clearTimeout(autoTimer);
      if(loading){
        if((light||voiceScan)&&!fullQueued){fullQueued=true;showSearch();}
        return;
      }
      searching=null;
      begin(false);
    });
    if(autoVoices)autoTimer=setTimeout(function(){if(live()&&start[0].getClientRects().length&&!current&&!alternates.length)begin(true);},1200);
  }
  Lampa.Listener.follow('activity',function(e){
    if(e.type!=='archive'&&e.type!=='destroy')return;
    // Siaivo archives to the restored activity and destroys the old one later.
    var owner=e.activity||e.object&&e.object.activity;
    var restored=e.type==='archive'&&!e.activity;
    if(previousReset&&(!owner||(restored?previousReset.owner!==owner:previousReset.owner===owner)))previousReset();
    setTimeout(discardClosed,0);
  });
  Lampa.Listener.follow('full',function(e){
    if(e.type==='complite'&&e.data&&e.data.movie)attachCard(e);
  });
})();
})();

;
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
