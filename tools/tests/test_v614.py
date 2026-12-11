# v6.14 (your report, from the Legion 4 video): the Ashen Extractors finished the ore field by their Gate, then crossed the bridge
# to the field north of the river while the field west of their base (behind the ridge, on their side) was still full: they had never
# seen it. They now know the ore within 2,500 of their Refinery by road (it was 1,500). Here the field by their Gate is emptied at
# the start and the mission runs 4 minutes: their Extractors should mine the west field, not cross the river.
# Usage: python3 tools/tests/test_v614.py <game folder> <port>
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
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_context(service_workers='block').new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion4')"); pg.goto(url); pg.wait_for_timeout(1200)
    pg.click('#ovBtn'); pg.wait_for_timeout(400)
    r = json.loads(pg.evaluate("""(()=>{ const ref=game.ents.find(e=>e.team===1&&e.type==='refinery'), dmap=roadFromRefinery(ref);
      const road=o=>roadTo(dmap,o.x,o.y), west=game.ore.filter(o=>road(o)>1500&&road(o)<=2500), across=game.ore.filter(o=>road(o)>3000);
      const knowsWest=west.length>0&&west.every(o=>exploredAt(o.x,o.y,1)), knowsAcross=across.filter(o=>exploredAt(o.x,o.y,1)&&o.y>1100&&o.y<1490).length;
      for(const o of game.ore) if(road(o)<=1500) o.amount=0;   // the field by their Gate: mined out
      for(const u of game.ents) if(u.team===0) u.hp=0;   // (nobody of yours about: just their economy)
      game.ents=game.ents.filter(e=>e.hp>0); game.over=false;
      const mined=new Set(); let crossed=0;
      for(let i=0;i<240*20;i++){ update(0.05); if(game.over) game.over=false;
        if(i%20===0) for(const x of game.ents.filter(e=>e.team===1&&e.type==='extractor'&&e.hp>0)){ const n=x.order&&x.order.node&&oreById(x.order.node); if(n) mined.add(Math.round(road(n))); if(x.y<1500) crossed++; } }
      return JSON.stringify({west:west.length, knowsWest, mined:[...mined].sort((a,b)=>a-b), crossed, westLeft:west.reduce((s,o)=>s+o.amount,0)}); })()"""))
    check(r['knowsWest'], f"the Ashen know the field west of their base from the start ({r['west']} crystals)")
    check(r['mined'] and all(1500 < d <= 2500 for d in r['mined']), f"with the field by their Gate mined out, their Extractors go to the west field (road distances {r['mined']})")
    check(r['crossed'] == 0, f"and none crosses the river ({r['crossed']} sightings north of it)")
    pg.evaluate("(()=>{ const xs=game.ents.filter(e=>e.team===1&&e.type==='extractor'&&e.hp>0).sort((a,b)=>a.x-b.x), x=xs[0]; game.spectate=true; game.paused=false; $('overlay').style.display='none'; const ob=$('objectives'); if(ob) ob.style.display='none'; const rd=$('radio'); if(rd) rd.style.display='none'; cam.x=x?x.x+120:800; cam.y=x?x.y:1900; cam.zoom=0.9; clampCam(); draw(); })()")
    pg.wait_for_timeout(500); pg.screenshot(path='tools/out/v614_l4_west_field.png')
    check(not errs, f'no page errors {errs[:2]}')
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
