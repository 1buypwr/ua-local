"""Run with python3 -B tests/haos_test.py from the repository (PyYAML and Node)."""
import json
import subprocess
import sys
import unittest
from http.client import HTTPConnection
from io import BytesIO
from pathlib import Path
from threading import Thread
from unittest.mock import patch
from urllib.parse import urlencode
from zipfile import ZipFile

import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from ua_local import server


class HAOSTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.http = server.Server(('127.0.0.1', 0), server.Handler)
        cls.thread = Thread(target=cls.http.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.http.shutdown()
        cls.http.server_close()
        cls.thread.join()

    def call(self, path, origin='', method='GET', body=None, host='ha.local:19787'):
        conn = HTTPConnection(*self.http.server_address, timeout=3)
        try:
            headers = {'Host': host}
            if origin:
                headers['Origin'] = origin
            conn.request(method, path, body, headers)
            res = conn.getresponse()
            return res.status, res.headers, res.read().decode()
        finally:
            conn.close()

    def test_package(self):
        config = yaml.safe_load((ROOT / 'ua_local/config.yaml').read_text())
        repo = yaml.safe_load((ROOT / 'repository.yaml').read_text())
        self.assertEqual(repo['url'], 'https://github.com/1buypwr/ua-local')
        self.assertEqual(config['version'], server.VERSION)
        lang = yaml.safe_load((ROOT / 'ua_local/translations/uk.yaml').read_text())
        self.assertEqual(set(lang['configuration']), set(config['schema']))
        self.assertEqual(set(lang['network']), set(config['ports']))
        with ZipFile(ROOT / 'UA-Local-HAOS-1.9.2.zip') as old:
            before = yaml.safe_load(old.read('ua_local/config.yaml'))
            for key in ('slug', 'arch', 'ports', 'options', 'schema', 'webui'):
                self.assertEqual(config[key], before[key])
        with ZipFile(ROOT / f'UA-Local-HAOS-{server.VERSION}.zip') as release:
            self.assertIsNone(release.testzip())
            self.assertEqual(release.read('ua_local/ua-local.js'),
                             (ROOT / f'ua-local_v{server.CLIENT_VERSION}.js').read_bytes())
            for path in release.namelist():
                self.assertTrue(path.startswith('ua_local/'))
                self.assertEqual(release.read(path), (ROOT / path).read_bytes())

    def test_origins(self):
        status, headers, text = self.call('/', 'http://ha.local:8090')
        self.assertEqual(status, 200)
        self.assertTrue(text.startswith('UA Local працює.'))
        self.assertIn('http://ha.local:19787/ua-local.js', text)
        self.assertIn(f'HAOS {server.VERSION}', text)
        self.assertNotIn('/check/uakino', text)
        self.assertNotIn('UAKino.best', text)
        self.assertEqual(headers['Access-Control-Allow-Origin'], 'http://ha.local:8090')
        self.assertEqual(json.loads(self.call('/health')[2])['version'], server.VERSION)
        self.assertEqual(self.call('/', host='ha.local:99999')[0], 400)
        self.assertEqual(self.call('/', host='ha.local/injected')[0], 400)
        self.assertEqual(self.call('/source', 'http://elsewhere.local', 'OPTIONS')[0], 403)
        with patch.object(server, 'origin', 'http://lampa.local'):
            res = self.call('/source', 'http://lampa.local', 'OPTIONS')
            self.assertEqual(res[0], 204)
            self.assertEqual(res[1]['Access-Control-Allow-Origin'], 'http://lampa.local')
            self.assertEqual(self.call('/ua-local.js', 'http://other.local')[0], 403)

    def test_relay(self):
        for url in ['http://kinostrain.com/', 'https://example.org/', 'https://127.0.0.1/',
                    'https://raw.githubusercontent.com/other/file.json']:
            self.assertEqual(self.call('/source?' + urlencode({'url': url}))[0], 403)
        path = '/source?' + urlencode({'url': 'https://api.kinostrain.com/api/search?q=abc',
                                       'ref': 'https://kinostrain.com/', 'xhr': 1})
        with patch.object(server, 'guest_opener') as opener:
            opener.return_value.open.return_value = BytesIO(b'[]')
            res = self.call(path, method='POST', body='story=abc')
            self.assertEqual((res[0], res[2]), (200, '[]'))
            req = opener.return_value.open.call_args.args[0]
            self.assertEqual(req.get_header('Referer'), 'https://kinostrain.com/')
            self.assertEqual(req.get_header('X-requested-with'), 'XMLHttpRequest')
            self.assertEqual(req.data, b'story=abc')
            self.assertEqual(self.call(path, method='POST', body='x'*16385)[0], 413)
            self.assertEqual(opener.call_count, 1)

    def test_served_client(self):
        client = (ROOT / 'ua_local/ua-local.js').read_text()
        for auto in [True, False]:
            with patch.object(server, 'plugin', server.prepare_plugin(client, auto)):
                status, headers, js = self.call('/ua-local.js?v=local')
            self.assertEqual(status, 200)
            self.assertEqual(headers.get_content_type(), 'application/javascript')
            self.assertEqual(headers['Cache-Control'], 'no-store')
            self.assertNotIn('__HAOS_SOURCE__', js)
            self.assertNotIn('__HAOS_GUEST__', js)
            self.assertIn('uakino_best', js)
            result = subprocess.run(['node', '-e', JS, str(int(auto))], input=js,
                                    text=True, check=True, capture_output=True, timeout=10)
            sites = json.loads(result.stdout)
            self.assertIn('https://uakino.best', sites)
            self.assertEqual(len(set(sites)), 22)
            for url in sites:
                server.checked(url)


JS = r"""
const vm = require('node:vm'), assert = require('node:assert/strict');
const auto = !!Number(process.argv[1]);
const js = require('node:fs').readFileSync(0, 'utf8')
  .replace('try{settings();}', 'window.test={request, autoVoices, uaBestOriginal, uaBestRelease, uaBestVoice, uaBestQuick, best:UAKinoLib.SOURCES.find(s=>s.id==="uakino_best"), sites:UAKinoLib.SOURCES.map(s=>s.host)};try{settings();}');
async function run(mode, pref) {
  const params = [], calls = [], probe = [];
  const ctx = {URL, setTimeout, clearTimeout, console, location:{protocol:'https:',hostname:'lampa.local'},
    XMLHttpRequest: function(){
      this.open = (method,url)=>probe.push(url);
      this.send = ()=>{this.status=200;this.responseText='UA Local працює.';this.onload();};
    },
    Lampa: {
      Storage:{get:(k,v)=>({ual_transport:mode,ual_auto_voices:pref}[k]??v)},
      Reguest: function(){this.timeout=()=>{};this.silent=(url,ok)=>{calls.push(url);ok('success');};},
      Listener:{follow(){}},SettingsApi:{addComponent(){},addParam(p){params.push(p.param.name);}}
    }};
  ctx.window = ctx;
  vm.runInNewContext(js,ctx);
  assert.equal(ctx.uaLocalVersion,'2.3');
  assert.equal(ctx.test.autoVoices,pref && auto);
  assert.equal(params.includes('ual_auto_voices'),auto);
  const url='https://kinostrain.com/search?q=one&season=2';
  assert.equal(await ctx.test.request(url,{xhr:true}),'success');
  assert.equal(calls.length,1);
  if (mode==='direct') assert.equal(calls[0],url);
  else {
    const target = new URL(calls[0]);
    assert.equal(target.origin,mode==='auto'?'http://ha.local:19787':mode);
    assert.equal(target.pathname,'/source');
    assert.equal(target.searchParams.get('url'),url);
    assert.equal(target.searchParams.get('xhr'),'1');
  }
  assert.equal(new URL(calls[0]).searchParams.has('guest'),false);
  assert.equal(params.filter(k=>k==='ual_src_uakino_best').length,1);
  const best=ctx.test.best;
  await ctx.test.request(best.host+'/search/Avatar/',{});
  await ctx.test.request(best.host+'/engine/ajax/playlists.php',{xhr:true});
  const guest=new URL(calls[1]).searchParams.get('guest');
  if (mode==='direct') assert.equal(guest,null);
  else assert.match(guest,/^[0-9a-f]{32}$/);
  assert.equal(new URL(calls[2]).searchParams.get('guest'),guest);
  assert.deepEqual(probe,mode.startsWith('http')?[mode+'/']:[]);
  if (mode==='auto') {
    const card=(href,season)=>({querySelector(sel){
      if (sel==='a.movie-title[href]') return {getAttribute:()=>href,textContent:'Test'};
      const label={'.full-season':season,'a[href*="/find/year/"]':'2025','.full-quality':'1080p'}[sel];
      return label?{textContent:label}:null;
    }});
    const doc=()=>({querySelectorAll(sel){
      assert.equal(sel,'#dle-content .movie-item.short-item');
      return [card('/news/22-test.html'),card('https://other.invalid/filmy/22-test.html'),
        card('/filmy/genre-action/123-test.html'),
        card('https://uakino.best/animeukr/anime-series/234-example.html','2 сезон / 1-12 серія')];
    }});
    const rows=await best.adapter.search.call(best,'Test Film',async u=>{
      assert.equal(u,best.host+'/search/Test%20Film/');return '';
    },doc);
    assert.equal(rows.length,2);
    assert.equal(rows[0].type,'film');
    assert.equal(rows[1].season,2);
    assert.equal(rows[1].year,2025);
    assert.equal(ctx.test.uaBestOriginal('Solo Levelіng 2 season',2),'Solo Leveling');
    assert.equal(ctx.test.uaBestOriginal('Wednesday 2 season',2),'Wednesday');
    assert.equal(ctx.test.uaBestRelease({season:2,original:'Solo Leveling'},{id:127532}),true);
    assert.equal(ctx.test.uaBestRelease({season:2,original:'Another Anime'},{id:127532}),false);
    assert.equal(ctx.test.uaBestVoice('Le-Doyen (1-8) · Le-Doyen'),'Le-Doyen');
    assert.equal(ctx.test.uaBestVoice('Audio · Le-Doyen'),'Audio · Le-Doyen');
    const list=[{season:3},{season:1},{season:2}];
    assert.deepEqual(Array.from(ctx.test.uaBestQuick(list,{serial:true},()=>1),p=>p.season),[1,2]);
    assert.deepEqual(Array.from(ctx.test.uaBestQuick(list,{serial:true,hikkaSeason:2},()=>1),p=>p.season),[2]);
    assert.equal(ctx.test.uaBestQuick(list,{serial:true},()=>-1).length,0);
  }
  return ctx.test.sites;
}
Promise.all([run('auto',true),run('direct',true),run('http://manual.local:9898',false)])
  .then(([sites])=>console.log(JSON.stringify(sites)));
"""

if __name__ == '__main__':
    unittest.main()
