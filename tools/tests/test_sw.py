# v6.02: offline support (sw.js). The first visit stores every file in FILES; the game then loads and plays with no
# connection (styles and Settings included); an update replaces the old copy, deletes only the game's own old caches
# (mini-rts-...) and leaves anything else alone (Chin's PR #6); an update arriving mid-game doesn't reload the page,
# it shows a message instead.
# Works on a copy of the game in a temporary folder, so it can change sw.js to make an "update".
# Usage: python3 tests/test_sw.py <game folder> <port>
import sys, os, re, shutil, tempfile, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
src = os.path.abspath(sys.argv[1]); tmp = tempfile.mkdtemp(prefix='sw-test-')
for f in ['index.html', 'patchnotes.js', 'game.js', 'manifest.webmanifest', 'sw.js']: shutil.copy(os.path.join(src, f), tmp)
for d in ['src', 'icons']: shutil.copytree(os.path.join(src, d), os.path.join(tmp, d))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2])), functools.partial(Q, directory=tmp))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ok = True
def check(cond, msg):
    global ok
    print(('  ok   ' if cond else '  FAIL ') + msg); ok = ok and cond
swsrc = open(os.path.join(tmp, 'sw.js')).read()
VER = re.search(r"VERSION = '([^']+)'", swsrc).group(1)
FILES = json.loads(re.search(r"FILES = (\[[^\]]*\])", swsrc).group(1).replace("'", '"'))
loaded = set(re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', open(os.path.join(tmp, 'index.html')).read()))
check(loaded <= set(FILES), 'every script and stylesheet index.html loads is in FILES (missing: %s)' % sorted(loaded - set(FILES)))
check(VER.startswith('mini-rts-'), 'cache name %s starts with mini-rts-' % VER)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
        # 1. install
        pg.goto(url); pg.evaluate("window.firstVisit = 1"); pg.evaluate("navigator.serviceWorker.ready"); pg.wait_for_timeout(1500)
        fv = pg.evaluate("[window.firstVisit || null, !!navigator.serviceWorker.controller]")
        check(fv == [1, True], "first visit: offline storage is set up without reloading the page (%s)" % fv)
        if not pg.evaluate("!!navigator.serviceWorker.controller"): pg.reload(); pg.wait_for_timeout(1000)
        st = json.loads(pg.evaluate("""(async () => { const keys = await caches.keys(); const c = await caches.open(%s);
            const have = (await c.keys()).map(r => new URL(r.url).pathname); return JSON.stringify({ keys, have, ctl: !!navigator.serviceWorker.controller }); })()""" % json.dumps(VER)))
        missing = [f for f in FILES if ('/' + f.lstrip('./')) not in st['have'] and not (f == './' and '/' in st['have'])]
        check(st['ctl'] and VER in st['keys'] and not missing, 'installed: %s holds every file (missing %s)' % (VER, missing))
        pg.evaluate("Promise.all([caches.open('mini-rts-v100'), caches.open('someone-else')])")
        # 2. offline
        ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(1200)
        r = json.loads(pg.evaluate("JSON.stringify({ game: typeof newGame, settings: typeof showToast, css: getComputedStyle($('toast')).position, menu: $('menuSkirmish').offsetParent !== null })"))
        check(r == {'game': 'function', 'settings': 'function', 'css': 'fixed', 'menu': True}, 'offline: the game, its styles and Settings load from the cache (%s)' % r)
        pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.evaluate("for (let i=0;i<100;i++) update(0.05)")
        check(pg.evaluate("game.time") > 4, 'offline: a skirmish plays')
        ctx.set_offline(False)
        # 3. an update arrives mid-game
        pg.evaluate("window.marker = 42; game.paused = false; game.time = 30")
        new = VER + '-next'
        open(os.path.join(tmp, 'sw.js'), 'w').write(swsrc.replace("'%s'" % VER, "'%s'" % new))
        pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r.update())"); pg.wait_for_timeout(2500)
        r = json.loads(pg.evaluate("(async () => JSON.stringify({ keys: await caches.keys(), marker: window.marker || null, toast: $('toast').classList.contains('on') ? $('toast').textContent : '' }))()"))
        check(new in r['keys'] and VER not in r['keys'] and 'mini-rts-v100' not in r['keys'], 'update: the new cache replaces the old ones (%s)' % r['keys'])
        check('someone-else' in r['keys'], 'a cache that isn\'t the game\'s is left alone')
        check(r['marker'] == 42 and r['toast'].startswith('Update downloaded'), 'mid-game: no reload, a message instead (%s)' % r)
        # 4. on the menu, the next update reloads onto the new version
        pg.reload(); pg.wait_for_timeout(1000); pg.evaluate("window.marker = 7")
        new2 = VER + '-next2'
        open(os.path.join(tmp, 'sw.js'), 'w').write(swsrc.replace("'%s'" % VER, "'%s'" % new2))
        pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r.update())"); pg.wait_for_timeout(2500)
        r = json.loads(pg.evaluate("(async () => JSON.stringify({ keys: await caches.keys(), marker: window.marker || null }))()"))
        check(r['marker'] is None and new2 in r['keys'] and new not in r['keys'], 'on the menu: it reloads onto the new version (%s)' % r)
        check(not errs, 'no page errors %s' % errs[:2])
        b.close()
finally:
    shutil.rmtree(tmp, ignore_errors=True)
print('PASS' if ok else 'FAIL')
