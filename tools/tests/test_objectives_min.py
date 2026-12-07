# v6.07: tap the Objectives heading in a mission to fold the box down to one line (with a count), and again to open it.
# Remembered on the phone for the next mission.
# Usage: python3 tests/test_objectives_min.py <game folder> <port> [picture folder]
import sys, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2])), functools.partial(Q, directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
pics = sys.argv[3] if len(sys.argv) > 3 else None
ok = True
def check(cond, msg):
    global ok
    print(('  ok   ' if cond else '  FAIL ') + msg); ok = ok and cond
url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
def mission(pg):
    pg.goto(url); pg.evaluate("localStorage.removeItem('mini-rts-campaign')"); pg.goto(url); pg.wait_for_timeout(1000)
    pg.click('#menuCampaign'); pg.wait_for_timeout(150); pg.click('#campSides button[data-side="legion"]')
    with pg.expect_navigation(): pg.click('#campMissions button[data-id="legion1"]')
    pg.wait_for_timeout(1000); pg.click('#ovBtn'); pg.wait_for_timeout(600)
STATE = """JSON.stringify((()=>{ const el=document.getElementById('objectives'), t=document.getElementById('objToggle');
  return {shown:el.style.display!=='none', min:el.classList.contains('min'), rows:el.querySelectorAll('div').length, h:el.offsetHeight,
    count:t&&t.querySelector('.objCount').textContent, arrow:t&&t.querySelector('.objArrow').textContent, saved:localStorage.getItem('mini-rts-obj-min'), n:game.mission.obj.length}; })())"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(service_workers='block', viewport={'width': 900, 'height': 600}, device_scale_factor=2); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.removeItem('mini-rts-campaign'); localStorage.removeItem('mini-rts-campaign-done'); localStorage.removeItem('mini-rts-obj-min')")
    mission(pg)
    a = json.loads(pg.evaluate(STATE)); print(a)
    check(a['shown'] and not a['min'] and a['rows'] == a['n'] and a['arrow'] == '▾', 'a mission starts with the objectives open (%d listed)' % a['rows'])
    check(a['count'] == '0/%d' % a['n'], 'the heading counts them: %s' % a['count'])
    if pics: pg.screenshot(path=f'{pics}/v607_objectives_open.png', clip={'x': 0, 'y': 0, 'width': 450, 'height': 260})
    sel0 = pg.evaluate("game.selected.size")
    pg.click('#objToggle'); pg.wait_for_timeout(150)
    m = json.loads(pg.evaluate(STATE)); print(m)
    check(m['min'] and m['rows'] == 0 and m['arrow'] == '▸' and m['h'] < a['h'] / 2, 'tapping the heading folds it to one line (%d px, was %d)' % (m['h'], a['h']))
    check(m['saved'] == '1', 'and remembers it')
    check(pg.evaluate("game.selected.size") == sel0, 'the tap does not reach the map')
    if pics: pg.screenshot(path=f'{pics}/v607_objectives_min.png', clip={'x': 0, 'y': 0, 'width': 450, 'height': 260})
    pg.evaluate("showRadio('Command: test message.')"); pg.wait_for_timeout(300)
    gap = pg.evaluate("document.getElementById('radio').getBoundingClientRect().top - document.getElementById('objectives').getBoundingClientRect().bottom")
    check(0 <= gap <= 12, 'a radio message sits just under the folded box (gap %d)' % gap)
    pg.evaluate("game.mission.obj[0].done = true; showObjectives()")
    check(pg.evaluate("document.querySelector('#objToggle .objCount').textContent") == '1/%d' % m['n'] and pg.evaluate("document.getElementById('objectives').classList.contains('min')"), 'folded, the count still moves on when one is done')
    mission(pg)
    r = json.loads(pg.evaluate(STATE))
    check(r['min'] and r['rows'] == 0, 'the next mission opens folded too')
    pg.click('#objToggle'); pg.wait_for_timeout(150)
    o = json.loads(pg.evaluate(STATE))
    check(not o['min'] and o['rows'] == o['n'] and o['saved'] == '0', 'tapping again opens it')
    check(not errs, 'no page errors %s' % errs[:3])
    b.close()
print('PASS' if ok else 'FAIL')
