# v6.01 (Chin's PR #1): a saved game that can't be picked up is kept, not deleted, and a message says so; the menu still works.
# Also: older saves without the newer fields still load.
# Usage: python3 tests/test_save_recovery.py <game folder> <port>
import sys, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2])), functools.partial(Q, directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ok = True
def check(cond, msg):
    global ok
    print(('  ok   ' if cond else '  FAIL ') + msg); ok = ok and cond
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    alerts = []; pg.on('dialog', lambda d: (alerts.append(d.message), d.accept()))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.clear()")
    # 1. a broken save (right shape for the menu, wrong inside)
    bad = json.dumps({'version': '6.00', 'savedAt': 1, 'campaignId': None, 'mapChoice': 'large', 'randomSize': 'small', 'mapNumber': 1, 'difficulty': 'normal', 'specSpeed': 1, 'cam': {'x': 0, 'y': 0, 'zoom': 1}, 'burnt': [], 'fog': ['broken'], 'game': {'time': 65, 'ents': 'not a list'}})
    pg.evaluate("s => localStorage.setItem('mini-rts-save', s)", bad); pg.goto(url); pg.wait_for_timeout(900)
    check(pg.evaluate("$('menuContinue').style.display") == '', 'the menu offers Continue for it')
    pg.click('#menuContinue'); pg.wait_for_timeout(400)
    kept = pg.evaluate("localStorage.getItem('mini-rts-save')")
    check(kept == bad, 'Continue fails: the save is kept exactly as it was')
    check(any('Unable to restore' in a for a in alerts), 'and a message says so (%s)' % alerts)
    check(pg.evaluate("$('mainMenu').style.display !== 'none' || menuScreen === 'main'"), 'back on the main menu')
    pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(200)
    check(pg.evaluate("game.time >= 0 && !game.over && ui.overlay.style.display === 'none'"), 'a new skirmish still starts')
    # 2. not JSON at all: no Continue, no crash
    pg.evaluate("localStorage.setItem('mini-rts-save', '{oops')"); pg.goto(url); pg.wait_for_timeout(900)
    check(pg.evaluate("$('menuContinue').style.display") == 'none', 'unreadable save: no Continue, the page loads')
    # 3. a good save from before v6.02 (no settings keys anywhere) still continues
    pg.evaluate("localStorage.clear()"); pg.goto(url); pg.wait_for_timeout(900)
    pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(200)
    pg.evaluate("for (let i=0;i<200;i++) update(0.05); saveGameNow(); for (const k of ['mini-rts-uiSize','mini-rts-uiMotion','mini-rts-speedbtn','mini-rts-sound']) localStorage.removeItem(k);"
                "const d = JSON.parse(localStorage.getItem('mini-rts-save')); d.version = '6.01'; delete d.specSpeed; localStorage.setItem('mini-rts-save', JSON.stringify(d))")
    pg.goto(url); pg.wait_for_timeout(900); pg.click('#menuContinue'); pg.wait_for_timeout(300)
    r = json.loads(pg.evaluate("JSON.stringify({t: game.time, s: specSpeed, over: game.over})"))
    check(r['t'] > 9 and r['s'] == 1 and not r['over'], 'an older save (no speed or settings) continues at 1× (%s)' % r)
    check(not errs, 'no page errors %s' % errs[:2])
    b.close()
print('PASS' if ok else 'FAIL')
