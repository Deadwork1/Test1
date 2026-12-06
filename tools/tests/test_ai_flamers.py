# v6.05: the computer's Flamethrowers no longer go on attack waves. One waits in each forest post (beside the Stalkers)
# and the rest guard the base. The Ashen computer (Hard) is handed 5 Flamethrowers and plays on for 8 minutes.
# Usage: python3 tests/test_ai_flamers.py <game folder> <port> [picture folder]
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
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_context(service_workers='block', viewport={'width': 900, 'height': 600}, device_scale_factor=2).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-map','large'); localStorage.setItem('mini-rts-difficulty','hard'); localStorage.setItem('mini-rts-faction','legion'); localStorage.removeItem('mini-rts-campaign'); localStorage.removeItem('mini-rts-sandbox')")
    pg.goto(url); pg.wait_for_timeout(1200); pg.click('#menuSkirmish'); pg.click('#ovBtn')
    check(pg.evaluate("COST.flamer") == 200 and pg.evaluate("STATS.flamer.flameSplash") == 30, 'Flamethrower costs $200 and scorches within 30')
    r = json.loads(pg.evaluate("""(()=>{ for(const t of [0,1]) deploy(game.ents.find(e=>e.team===t&&e.type==='settler'));
      window.U=n=>{for(let i=0;i<n;i++) update(0.05)}; U(5); const h0=hqOf(0); h0.hp=h0.maxHp=1e9; const h1=hqOf(1);
      const fl=[]; for(let i=0;i<5;i++) fl.push(spawn('flamer',1,h1.x+60+i*16,h1.y+70));
      let k=0, waved=0, farthest=0;
      while(k<20*480){ U(20); k+=20;
        for(const u of fl) if(u.hp>0){ if(u.role==='wave') waved++; farthest=Math.max(farthest, Math.hypot(u.x-h1.x,u.y-h1.y)/Math.hypot(h0.x-h1.x,h0.y-h1.y)); } }
      const posts=game.ai.forestPosts||[], alive=fl.filter(u=>u.hp>0);
      const atPost=alive.filter(u=>u.role==='forest' && posts.some(p=>Math.hypot(p.x-u.x,p.y-u.y)<70));
      return JSON.stringify({posts:posts.length, alive:alive.length, roles:alive.map(u=>u.role), atPost:atPost.length, waved,
        farthest:Math.round(farthest*100), waves:game.ai.wavesSent||0}); })()"""))
    print(r)
    check(r['waves'] >= 1, 'the computer sent attack waves meanwhile (%d)' % r['waves'])
    check(r['waved'] == 0, 'no Flamethrower went with them')
    check(r['posts'] >= 1 and r['atPost'] == min(r['posts'], r['alive']), 'one Flamethrower waits in each forest post: %d of %d posts' % (r['atPost'], r['posts']))
    check(all(x in ('forest', 'guard', 'heal') for x in r['roles']), 'the rest guard the base: %s' % r['roles'])
    check(r['farthest'] < 60, 'none went past the middle of the map (farthest %d%% of the way)' % r['farthest'])
    if pics:
        pg.evaluate("(()=>{ const u=game.ents.find(e=>e.team===1&&e.type==='flamer'&&e.role==='forest'); game.sandbox=true; U(2); if(u){ cam.x=u.x; cam.y=u.y; } setZoom(1.6); clampCam(); game.paused=true; })()")
        pg.wait_for_timeout(400); pg.screenshot(path=f'{pics}/v605_ai_flamer_forest.png')
    check(not errs, 'no page errors %s' % errs[:3])
    b.close()
print('PASS' if ok else 'FAIL')
