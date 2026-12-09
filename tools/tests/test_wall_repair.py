# v5.78: a finished computer wall with a piece knocked out gets patched even when money is short (your report: infantry
# walked straight through a gap in the Ashen wall). The computer builds its walls, one piece is destroyed, it is left
# with $60, and the gap must be filled within 20 s. On several maps.
# (v6.10: an Engineer now walks out to patch it, so it gets 45 s)
# Usage: python3 tests/test_wall_repair.py <game folder> <port>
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
    for m in ['large', 'medium', 'huge']:
        pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
        pg.goto(url); pg.evaluate(f"localStorage.setItem('mini-rts-map','{m}'); localStorage.setItem('mini-rts-difficulty','hard'); localStorage.setItem('mini-rts-faction','legion')"); pg.goto(url); pg.wait_for_timeout(1000)
        pg.click('#menuSkirmish'); pg.click('#ovBtn')
        r = json.loads(pg.evaluate("""(()=>{ deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); const h=hqOf(0); h.hp=h.maxHp=1e9; const U=n=>{for(let i=0;i<n;i++) update(0.05)};
          let k=0; while(k<20*900 && !(game.ai.wallPlans||[]).some(pl=>pl.done)){ U(20); k+=20; game.credits[1]+=15; }
          const plan=(game.ai.wallPlans||[]).find(pl=>pl.done); if(!plan) return JSON.stringify({noPlan:true, t:Math.round(game.time)});
          const at=t=>game.ents.find(w=>w.type==='wall'&&w.team===1&&Math.abs(w.x-t.x)<1&&Math.abs(w.y-t.y)<1);
          const tile=plan.tiles[Math.floor(plan.tiles.length/2)], w=at(tile); w.hp=0; U(2);
          for(const u of game.ents) if(isUnit(u)&&Math.hypot(u.x-tile.x,u.y-tile.y)<40) { u.x+=60; u.y+=60; }
          const gone=!at(tile); let back=null; for(let s=0;s<20*45;s++){ game.credits[1]=Math.min(game.credits[1],60); U(1); if(at(tile)){ back=+(s/20).toFixed(1); break; } }
          return JSON.stringify({t:Math.round(game.time), gone, back}); })()"""))
        print(m, r)
        if r.get('noPlan'): check(False, '%s: the computer finished a wall (none by %d s)' % (m, r['t']))
        else: check(r['gone'] and r['back'] is not None, '%s: the knocked-out piece is rebuilt on $60 (in %s s, wall finished by %d s)' % (m, r['back'], r['t']))
        check(not errs, 'no page errors %s' % errs[:3]); pg.close()
    b.close()
print('PASS' if ok else 'FAIL')
