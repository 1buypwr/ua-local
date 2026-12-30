import json
import secrets
from http.cookiejar import CookieJar
from threading import Lock
from time import monotonic
from urllib.request import HTTPCookieProcessor
from urllib.error import URLError
from ssl import SSLCertVerificationError
import re
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError

VERSION = "2.3.2"
CLIENT_VERSION = "2.3"
print(f"UA Local HAOS {VERSION}: starting", flush=True)
options = Path('/data/options.json')
origin = ''
try:
    config = json.loads(options.read_text(encoding='utf-8-sig'))
    if not isinstance(config, dict):
        raise ValueError('Invalid options')
    value = config.get('lampa_origin') or ''
    if not isinstance(value, str):
        raise ValueError('Invalid lampa_origin')
    origin = value.strip().rstrip('/')
except (OSError, ValueError) as exc:
    config = {}
    print(f"UA Local: options.json ({type(exc).__name__}), using same-host defaults")


haos_catalog = Path(__file__).with_name('uakino.js').read_text(encoding='utf-8')


def prepare_plugin(source, auto_voices):
    """Keep the bundled release intact. Adapt only the HAOS response."""
    def patch(old, new):
        nonlocal source
        if source.count(old) != 1:
            raise ValueError(f'Incompatible UA Local client: {old[:40]}')
        source = source.replace(old, new)

    patch(f'/* ua-local_v{CLIENT_VERSION} {CLIENT_VERSION} | Lampa NextGen | GitHub Pages */',
          f'/* UA Local HAOS {VERSION} | Lampa NextGen */')
    patch('// GitHub Pages serves only this script. Network requests run on the Lampa device.',
          haos_catalog + '  // In auto mode, use the server that served this script.')
    patch('      var key=enc(q);',
          '      if(d && d.search)return d.search.call(src,q,fetchText,doc);\n      var key=enc(q);')
    patch('var titles=[query.title,query.original].filter(Boolean);',
          'var titles=[query.title,query.original].filter(Boolean);\n'
          '      if(d && d.search && query.serial)titles=titles.map(uaTerm);')
    patch('if(orig&&orig.length<140)p.original=orig;',
          'if(orig&&orig.length<140)p.original=p.uaBest?uaBestOriginal(orig,p.season):orig;')
    patch('var original=originalMatch(p);',
          'var original=originalMatch(p)||(p.uaBest&&uaBestRelease(p,movie));')
    patch('        var same=groups.filter(function(g){return g.season===season&&g.voice===voice;});',
          '        if(p.uaBest)voice=uaBestVoice(voice);\n'
          '        var same=groups.filter(function(g){return g.season===season&&g.voice===voice;});')
    patch('/^(uaserials|eneyida|vezha|ufme)$/.test(x.id)',
          '/^(uaserials|eneyida|vezha|ufme|uakino_best)$/.test(x.id)')
    patch('UASerials, Eneyida, KinoVezha, UAFilm,',
          'UASerials, Eneyida, KinoVezha, UAFilm, UAKino.best,')
    # One search and at most two pairs of (detail page, playlist) in the TV queue.
    patch("var limit=src.id==='animeon'?10:src.id==='mikai'?6:4;",
          "var limit=src.id==='uakino_best'?5:src.id==='animeon'?10:src.id==='mikai'?6:4;")
    patch('          (pages||[]).forEach(function(p){\n            // AnimeUA',
          "          if(src.id==='uakino_best'&&light)pages=uaBestQuick(pages,q,identity);\n"
          '          (pages||[]).forEach(function(p){\n            // AnimeUA')
    # Pair the public page and its AJAX request in one ephemeral, anonymous session.
    patch('      // Some TV bridges drop both callbacks.',
          '      if(relay&&url.indexOf("https://uakino.best/")===0)target+="&guest=__HAOS_GUEST__";\n'
          '      // Some TV bridges drop both callbacks.')
    patch("""if(base==='auto'){
        if(location.protocol!=='http:'||!location.hostname)return done();
        base='http://'+location.hostname+':8787';
      }""", "if(base==='auto'){relay=__HAOS_SOURCE__;return done();}")
    patch('auto — HAOS на цьому ж хості або напряму.',
          'auto — сервер HAOS, з якого завантажено плагін.')
    if not auto_voices:
        patch("autoVoices=!/^(false|0)$/.test(String(getOption('ual_auto_voices',autoVoices)));",
              "autoVoices=false; // Disabled in HAOS")
        patch("""    api.addParam({component:'ua_local',param:{name:'ual_auto_voices',type:'trigger',default:autoVoices},
      field:{name:'Автопошук озвучок',description:'Шукати під час відкриття картки. Після зміни перезапустіть Lampa.'}});""", "")
    return source


auto_voices = config.get('auto_voices') is not False
plugin = prepare_plugin(Path(__file__).with_name('ua-local.js').read_text(encoding='utf-8'),
                        auto_voices)
kino_index = 'https://raw.githubusercontent.com/lampac-nextgen/lampac/main/Core/data/kinoukr.json'
sites = set(('arm.haglund.dev api.aniskip.com kinoukr.tv uafilm.me uaserials.fm api.mikai.me mikai.me api.aniworldua.com api.anihub.in.ua '
             'uakino.watch uaserials.live uakinohd.my uaserials.digital uaserialshd.my uakino.productions '
             'moviestape.lat sniplyo.online creavio.online uakino.best uaserials.my uafix.net eneyida.tv klonua.com kinotron.tv '
             'anitube.in.ua animeua.club ashdi.vip zetvideo.net tortuga.wtf tortuga.vip '
             'tortuga.tw hdvbua.pro api.ortified.ws api.datavex.ws uaserials.com bambooua.com cikava-ideya.top doramy.world '
             'kinovezha.tv serialno.tv ufdub.com video.ufdub.com uakino.cx simpsonsua.tv '
             'animeon.club coani.net kinostrain.com api.kinostrain.com api.unimay.media').split())


def checked(url):
    if url == kino_index:
        return url
    p = urlsplit(url)
    if p.scheme != 'https' or p.netloc.lower().removeprefix('www.') not in sites:
        raise PermissionError
    return url


class Redirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if (urlsplit(req.full_url).hostname == 'uakino.best'
                and newurl.startswith('http://uakino.best/')):
            newurl = 'https://' + newurl[len('http://'):]
        return super().redirect_request(req, fp, code, msg, headers, checked(newurl))


# Short-lived anonymous sessions for the public page and its AJAX playlist.
sessions = {}
session_lock = Lock()


def guest_opener(key):
    if not re.fullmatch(r'[a-f0-9]{32}', key):
        return build_opener(Redirect)
    with session_lock:
        now = monotonic()
        for old in list(sessions):
            if now - sessions[old][0] >= 600:
                del sessions[old]
        if key not in sessions and len(sessions) >= 64:
            del sessions[min(sessions, key=lambda k: sessions[k][0])]
        jar = sessions[key][1] if key in sessions else CookieJar()
        sessions[key] = (now, jar)
        return build_opener(Redirect, HTTPCookieProcessor(jar))


def check_best():
    lines = ['UA Local · Перевірка з HAOS · uakino.best']
    client = guest_opener(secrets.token_hex(16))
    for title, path in [('Головна', '/'), ('Пошук', '/search/Avatar/')]:
        try:
            req = Request('https://uakino.best' + path, headers=web_headers())
            with client.open(req, timeout=6) as r:
                data = r.read(500000).lower()
                result = 'HTTP ' + str(r.status)
                if b'cf-chl-' in data or b'challenge-platform' in data:
                    result += ' · перевірка браузера'
                elif path != '/':
                    result += ' · картки знайдено' if b'class="movie-title"' in data else ' · картки не підтверджені'
        except HTTPError as e:
            result = 'HTTP ' + str(e.code)
            if e.headers.get('cf-mitigated') == 'challenge':
                result += ' · перевірка Cloudflare'
            elif e.code == 404:
                result += ' · сторінку не знайдено'
            elif e.code == 403:
                result += ' · доступ обмежений'
        except URLError as e:
            result = 'Помилка сертифіката TLS' if isinstance(e.reason, SSLCertVerificationError) else 'Помилка мережі або DNS'
        except (OSError, PermissionError):
            result = 'З’єднання або перенаправлення недоступне'
        lines.append(title + ' — ' + result)
    lines.append('Перевірено публічні сторінки без входу в акаунт.')
    return '\n'.join(lines)


def web_headers():
    return {'Referer': 'https://uakino.best/', 'Accept-Language': 'uk-UA,uk;q=0.9',
            'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
            'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'}


class Server(ThreadingHTTPServer):
    request_queue_size = 64


class Handler(BaseHTTPRequestHandler):
    timeout = 20

    def log_request(self, code='-', size='-'):
        self.log_message('%s %s %s', self.command, self.path.split('?')[0][:60], code)

    def reply(self, status, data, mime='text/plain'):
        if isinstance(data, str):
            data = data.encode()
        self.send_response(status)
        self.send_header('Content-Type', mime + '; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if getattr(self, 'cors', None):
            self.send_header('Access-Control-Allow-Origin', self.cors)
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With')
        self.end_headers()
        self.wfile.write(data)

    def serve(self):
        host = self.headers.get('Host', '')
        if (not re.fullmatch(r'[a-zA-Z0-9.-]+(:[0-9]{1,5})?', host)
                or urlsplit('http://' + host).port == 0):
            return self.reply(400, 'Invalid host')
        base = 'http://' + host
        src = self.headers.get('Origin')
        if src and src != base:
            if origin:
                allowed = src == origin
            else:
                allowed = (bool(re.fullmatch(r'https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?', src))
                           and urlsplit(src).hostname == urlsplit(base).hostname)
            if not allowed:
                return self.reply(403, 'Set lampa_origin in UA Local')
        self.cors = src
        if self.command == 'OPTIONS':
            return self.reply(204, '')
        p = urlsplit(self.path)
        if p.path == '/':
            # The prefix is also used for discovery by standalone Lampa clients.
            return self.reply(200, f'UA Local працює. HAOS {VERSION} · Lampa {CLIENT_VERSION}\n'
                              f'Адреса плагіна для Lampa\n{base}/ua-local.js\n')
        if p.path == '/health':
            return self.reply(200, json.dumps({'status': 'ok', 'version': VERSION,
                              'client': CLIENT_VERSION, 'auto_voices': auto_voices}),
                              'application/json')
        if p.path == '/check/uakino':
            return self.reply(200, check_best())
        if p.path == '/ua-local.js':
            script = plugin.replace('__HAOS_SOURCE__', json.dumps(base + '/source'))
            script = script.replace('__HAOS_GUEST__', secrets.token_hex(16))
            return self.reply(200, script, 'application/javascript')
        if p.path != '/source':
            return self.reply(404, 'Not found')
        q = dict(parse_qs(p.query, max_num_fields=8))
        url = checked(q.get('url', [''])[0])
        ref = 'https://kinoukr.tv/' if url == kino_index else checked(q.get('ref', ['https://' + urlsplit(url).netloc + '/'])[0])
        headers = web_headers()
        headers['Referer'] = ref
        if q.get('xhr') == ['1']:
            headers['X-Requested-With'] = 'XMLHttpRequest'
            headers['Accept'] = 'application/json, text/javascript, */*; q=0.01'
        body = None
        if self.command == 'POST':
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 <= length <= 16384:
                return self.reply(413, 'Size')
            body = self.rfile.read(length)
        req = Request(url, data=body, headers=headers)
        best = urlsplit(url).hostname in ('uakino.best', 'www.uakino.best')
        key = q.get('guest', [''])[0] if best and body is None else ''
        with guest_opener(key).open(req, timeout=12) as response:
            data = response.read(5000001)
            if len(data) > 5000000:
                return self.reply(413, 'Size')
            self.reply(200, data)

    def do_GET(self):
        try:
            self.serve()
        except PermissionError:
            self.reply(403, 'Source not allowed')
        except HTTPError as exc:
            self.reply(exc.code, 'Source error')
        except ValueError:
            self.reply(400, 'Invalid request')
        except (OSError, TimeoutError):
            self.reply(502, 'Source unavailable')

    do_POST = do_OPTIONS = do_GET


if __name__ == '__main__':
    server = Server(('0.0.0.0', 8787), Handler)
    print('UA Local listening on port 8787')
    server.serve_forever()
