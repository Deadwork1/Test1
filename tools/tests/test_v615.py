# v6.15 (your call): Legion 4: Extractors are on your build list (War Factory, $350, needs a Refinery), with no cap.
# Starts Legion 4, clears the corner, puts up your base, selects the War Factory and taps its Extractor button twice.
# Usage: python3 tools/tests/test_v615.py <game folder> <port>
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
    pg = b.new_context(service_workers='block', viewport={'width': 1000, 'height': 700}).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion4')"); pg.goto(url); pg.wait_for_timeout(1200)
    pg.click('#ovBtn'); pg.wait_for_timeout(400)
    r = json.loads(pg.evaluate("""(()=>{ runAI=()=>{}; for(let i=0;i<40;i++) update(0.05);
      for(const id of game.mission.foes||[]){ const u=byId(id); if(u) u.hp=0; } for(let i=0;i<40*20&&!game.ents.some(e=>e.team===0&&e.type==='settler');i++) update(0.05);
      for(const e of game.ents) if(e.team===0&&e.type==='settler') e.hp=0; game.ents=game.ents.filter(e=>e.hp>0);
      const sp=missionSpot(START[0].x,START[0].y,STATS.hq.size), h=spawn('hq',0,sp.x,sp.y); h.built=true; h.progress=1; h.hp=h.maxHp; h.unfold=1; bldDirty=true; game.startDeployed[0]=true;
      for(let i=0;i<20;i++) update(0.05); game.credits[0]=5000;
      const put=(type)=>{ for(let d=150;d<520;d+=15) for(let a=0;a<6.3;a+=0.25){ const x=Math.round(h.x+Math.cos(a)*d), y=Math.round(h.y+Math.sin(a)*d); if(canPlace(0,type,x,y)){ const e=spawn(type,0,x,y); e.built=true; e.progress=1; e.hp=e.maxHp; bldDirty=true; return e; } } return null; };
      const ref=put('refinery'), bk=put('barracks'), f=put('factory');
      game.paused=false; cam.x=f.x; cam.y=f.y+40; cam.zoom=1.2; clampCam(); const s=(%s)(f.x,f.y);
      return JSON.stringify({hq:!!h, ref:!!ref, f:f&&f.id, s, allowed:allowed(0,'extractor'), unlocked:unlocked(0,'extractor'), before:game.ents.filter(e=>e.team===0&&e.type==='extractor').length}); })()""" % SCR))
    check(r['hq'] and r['ref'] and r['f'], f"your Headquarters, a Refinery and a War Factory are up ({r})")
    check(r['allowed'] and r['unlocked'], 'Extractors are on your Legion 4 list and unlocked')
    pg.mouse.click(*r['s']); pg.wait_for_timeout(300)
    btn = pg.locator('button[data-unit="extractor"]')
    check(btn.count() == 1 and btn.is_visible() and not btn.is_disabled(), "the War Factory shows an Extractor button you can tap")
    pg.screenshot(path='tools/out/v615_l4_extractor_button.png')
    btn.click(); pg.wait_for_timeout(100); btn.click(); pg.wait_for_timeout(100)
    res = json.loads(pg.evaluate(f"""(()=>{{ for(let i=0;i<60*20;i++) update(0.05); return JSON.stringify({{n:game.ents.filter(e=>e.team===0&&e.type==='extractor'&&e.hp>0).length}}); }})()"""))
    check(res['n'] >= r['before'] + 2, f"two taps make two Extractors ({r['before']} before, {res['n']} after)")
    check(not errs, f'no page errors {errs[:2]}')
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
