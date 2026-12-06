# v6.02: the page on phones (portrait and landscape, touch), a tablet and a desktop (mouse). No sideways page scroll; every
# menu, Settings and pause-menu button can be reached and tapped; the canvas fits the screen, follows a rotation and isn't
# redrawn from scratch when its size hasn't changed (Chin's PR #3). Also with Large buttons.
# Usage: python3 tests/test_layout.py <game folder> <port>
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
# every visible button inside root: can it be scrolled into view and is it then fully on screen and the top element there?
REACH = """root => { const bad = [];
  for (const b of document.querySelectorAll(root + ' button, ' + root + ' input')) {
    if (!b.offsetParent && getComputedStyle(b).position !== 'fixed') continue;
    b.scrollIntoView({ block: 'center', inline: 'center' }); const r = b.getBoundingClientRect();
    if (r.width < 1) continue;
    const inView = r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1;
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!inView || !(top === b || b.contains(top))) bad.push(b.id || b.textContent.trim().slice(0, 20));
  } return bad; }"""
WIDE = "document.documentElement.scrollWidth - innerWidth"
DEVICES = [('phone portrait', 360, 640, True), ('phone landscape', 640, 360, True), ('tablet', 768, 1024, True), ('desktop', 1280, 800, False)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    for big in (False, True):
        for name, w, h, touch in DEVICES:
            tag = name + (' (Large buttons)' if big else '')
            ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, device_scale_factor=2, service_workers='block')
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            tap = (lambda s: pg.tap(s)) if touch else (lambda s: pg.click(s))
            pg.goto(url); pg.evaluate("localStorage.clear(); localStorage.setItem('mini-rts-uiMotion','off')" + ("; localStorage.setItem('mini-rts-uiSize','large')" if big else ""))
            pg.goto(url); pg.wait_for_timeout(800)
            bad = pg.evaluate(REACH, '#mainMenu'); ov = pg.evaluate(WIDE)
            check(ov <= 0 and not bad, '%s: main menu fits, all buttons reachable (overflow %s, %s)' % (tag, ov, bad))
            tap('#menuSettings'); pg.wait_for_timeout(150)
            bad = pg.evaluate(REACH, '#settingsDialog'); ov = pg.evaluate(WIDE)
            check(pg.evaluate("$('settingsDialog').open") and ov <= 0 and not bad, '%s: Settings opens by %s and every control is reachable (%s)' % (tag, 'touch' if touch else 'mouse', bad))
            tap('#setDone'); tap('#menuSkirmish'); pg.wait_for_timeout(150)
            bad = pg.evaluate(REACH, '#overlay'); ov = pg.evaluate(WIDE)
            check(ov <= 0 and not bad, '%s: skirmish menu fits, all buttons reachable (overflow %s, %s)' % (tag, ov, bad))
            tap('#ovBtn'); pg.wait_for_timeout(250)
            c = json.loads(pg.evaluate("JSON.stringify({cw: canvas.width, ch: canvas.height, w: Math.round(innerWidth*scr.dpr), h: Math.round(innerHeight*scr.dpr), ov: %s})" % WIDE))
            check(c['cw'] == c['w'] and c['ch'] == c['h'] and c['ov'] <= 0, '%s: in game the canvas fills the screen at full sharpness (%s)' % (tag, c))
            bad = pg.evaluate(REACH, '#bar')
            check(not bad, '%s: top bar buttons reachable (%s)' % (tag, bad))
            tap('#btnPause'); pg.wait_for_timeout(150)
            bad = pg.evaluate(REACH, '#pauseMenu')
            check(not bad, '%s: pause menu buttons reachable (%s)' % (tag, bad))
            kept = pg.evaluate("(() => { const c = canvas.getContext('2d'); c.fillStyle = '#123456'; resize(); return c.fillStyle; })()")
            check(kept == '#123456', '%s: resize with no change keeps the canvas (%s)' % (tag, kept))
            pg.set_viewport_size({'width': h, 'height': w}); pg.wait_for_timeout(300)
            c = json.loads(pg.evaluate("JSON.stringify({cw: canvas.width, ch: canvas.height, w: Math.round(innerWidth*scr.dpr), h: Math.round(innerHeight*scr.dpr), ov: %s})" % WIDE))
            check(c['cw'] == c['w'] and c['ch'] == c['h'] and c['ov'] <= 0, '%s: turned round, the canvas follows (%s)' % (tag, c))
            check(not errs, '%s: no page errors %s' % (tag, errs[:2]))
            ctx.close()
    b.close()
print('PASS' if ok else 'FAIL')
