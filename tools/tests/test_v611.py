# v6.11 (your calls): (1) double-click / double-tap one of your units = select every unit of that type on screen;
# (2) the arrow keys look around the map; (3) B turns box select on and off; (4) A selects the army. Uses real mouse and keyboard input.
# Usage: python3 tools/tests/test_v611.py <game folder> <port>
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
url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
SCR = "(x,y)=>{ const s=scale(); return [(x-cam.x)*s+scr.w/2, (y-cam.y)*s+scr.h/2]; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(service_workers='block', viewport={'width': 1000, 'height': 600})
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-map','medium'); localStorage.setItem('mini-rts-difficulty','easy'); localStorage.setItem('mini-rts-faction','legion')"); pg.goto(url); pg.wait_for_timeout(1000)
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None); pg.click('#ovBtn'); pg.wait_for_timeout(300)
    # a clear spot: 4 Soldiers and 2 Grenadiers on screen, 1 Soldier far off screen
    r = json.loads(pg.evaluate("""(()=>{ runAI=()=>{}; deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); const h=hqOf(0); for(const e of game.ents.filter(e=>e.team===0&&isUnit(e))) e.hp=0; update(0.05); cam.x=h.x+250; cam.y=h.y+150; cam.zoom=1.4; clampCam();
      const S=[]; for(let i=0;i<4;i++) S.push(spawn('soldier',0,cam.x-90+i*45,cam.y+40));
      const G=[0,1].map(i=>spawn('grenadier',0,cam.x-40+i*45,cam.y-50));
      const far=spawn('soldier',0,cam.x>W/2?60:W-60,cam.y>HT/2?60:HT-60);
      for(const u of [...S,...G,far]) u.order=null;
      const s=(%s)(S[1].x,S[1].y); return JSON.stringify({s, S:S.map(u=>u.id), G:G.map(u=>u.id), far:far.id}); })()""" % SCR))
    sel = lambda: pg.evaluate("[...game.selected]")
    pg.mouse.click(*r['s']); pg.wait_for_timeout(600)
    check(sel() == [r['S'][1]], 'one click picks just that Soldier')
    pg.mouse.dblclick(*r['s']); pg.wait_for_timeout(100)
    got = set(sel())
    check(got == set(r['S']), f"double-click picks all 4 Soldiers on screen, not the Grenadiers or the one off screen ({len(got)} picked)")
    # B + drag = box select
    pg.wait_for_timeout(600); pg.mouse.click(*r['s']); pg.wait_for_timeout(600)
    pg.keyboard.press('b'); on = pg.evaluate("input.boxMode")
    g = pg.evaluate("(()=>{ const a=game.ents.filter(e=>e.team===0&&e.type==='grenadier'); return [(%s)(a[0].x-30,a[0].y-30),(%s)(a[1].x+30,a[1].y+30)]; })()" % (SCR, SCR))
    pg.mouse.move(*g[0]); pg.mouse.down(); pg.mouse.move(*g[1], steps=8); pg.mouse.up(); pg.wait_for_timeout(100)
    check(on and set(sel()) == set(r['G']), f"B then a drag box-selects the 2 Grenadiers (box mode on: {on})")
    pg.keyboard.press('b'); pg.keyboard.press('b')
    check(pg.evaluate("input.boxMode") is False, 'B again turns box select off')
    # A = the Army button
    pg.mouse.click(*r['s']); pg.wait_for_timeout(600); pg.keyboard.press('a')
    want = set(pg.evaluate("game.ents.filter(e=>e.team===0&&isCombat(e)).map(e=>e.id)"))
    check(set(sel()) == want and set(r['S'] + r['G'] + [r['far']]) <= want, f"A selects the whole army, the same as the Army button ({len(sel())} of {len(want)})")
    # arrow keys move the view
    c0 = pg.evaluate("({x:cam.x,y:cam.y})")
    pg.keyboard.down('ArrowRight'); pg.keyboard.down('ArrowDown'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowRight'); pg.keyboard.up('ArrowDown')
    c1 = pg.evaluate("({x:cam.x,y:cam.y})")
    pg.keyboard.down('ArrowLeft'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowLeft'); pg.keyboard.up('ArrowUp')
    c2 = pg.evaluate("({x:cam.x,y:cam.y})")
    print(c0, c1, c2)
    check(c1['x'] > c0['x'] + 50 and c1['y'] > c0['y'] + 50, 'Right + Down move the view right and down')
    check(c2['x'] < c1['x'] - 50 and c2['y'] < c1['y'] - 50, 'Left + Up move it back')
    pg.wait_for_timeout(200); c3 = pg.evaluate("({x:cam.x,y:cam.y})")
    check(c3 == c2, 'the view stops when the keys are let go')
    # picture: the double-click selection
    pg.evaluate("(()=>{ const s=[...game.ents.filter(e=>e.team===0&&e.type==='soldier')]; const a=s[0]; cam.x=a.x+40; cam.y=a.y-20; clampCam(); })()")
    pg.mouse.dblclick(*pg.evaluate("(()=>{ const a=game.ents.filter(e=>e.team===0&&e.type==='soldier')[1]; return (%s)(a.x,a.y); })()" % SCR)); pg.wait_for_timeout(200)
    pg.screenshot(path='tools/out/v611_double_click.png')
    check(not errs, f'no page errors {errs[:2]}')
    b.close()
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
