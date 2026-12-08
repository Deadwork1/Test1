# v6.09 (your call): Engineers have 50 health (was 20), and Walls and Gates are theirs: the buttons show with an Engineer selected
# (not the HQ), the nearest selected Engineer walks to each piece and puts it up, paying as he goes, anywhere you can see.
# Usage: python3 tools/tests/test_engineer_walls.py <game folder> <port>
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
    ctx = b.new_context(viewport={'width': 1000, 'height': 560}, service_workers='block')
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{sys.argv[2]}/index.html'); pg.evaluate("localStorage.setItem('mini-rts-faction','legion'); localStorage.setItem('mini-rts-map','large'); localStorage.setItem('mini-rts-difficulty','normal')")
    pg.goto(f'http://127.0.0.1:{sys.argv[2]}/index.html'); pg.wait_for_timeout(1500); (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None, pg.click('#ovBtn'))
    pg.evaluate("""(()=>{ runAI=()=>{}; game.credits[0]=5000; deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); window.hq=hqOf(0);
      window.U=(n,dt=0.05)=>{ for(let i=0;i<n;i++) update(dt); }; game.mission=game.mission||null; })()""")
    toS = lambda x, y: pg.evaluate(f"(()=>{{const s=scale();return [({x}-cam.x)*s+scr.w/2, ({y}-cam.y)*s+scr.h/2]}})()")
    vis = lambda sel: pg.evaluate(f"getComputedStyle(document.querySelector('{sel}')).display!=='none'")
    r = json.loads(pg.evaluate("""(()=>{ const en=spawn('engineer',0,hq.x,hq.y+120); window.en=en;
      game.selected=new Set([hq.id]); updateHUD(); const hqWall=ui.wall.style.display!=='none';
      game.selected=new Set([en.id]); updateHUD(); const enWall=ui.wall.style.display!=='none';
      return JSON.stringify({hp:en.hp, maxHp:en.maxHp, hqWall, enWall}); })()"""))
    print(r)
    check(r['hp'] == 50 and r['maxHp'] == 50, 'Engineers have 50 health')
    check(not r['hqWall'], 'the HQ no longer shows the Wall button')
    check(r['enWall'], 'an Engineer shows the Wall button')
    # --- a run of walls by real taps, well outside the old build area but in view
    pg.evaluate("""(()=>{ let best=null; for(let d=380; d<900 && !best; d+=25) for(let a=0; a<Math.PI*2 && !best; a+=0.2){ const x=Math.floor((hq.x+Math.cos(a)*d)/TC)*TC+TC/2, y=Math.floor((hq.y+Math.sin(a)*d)/TC)*TC+TC/2;
        let good=x>60&&y>60&&x<W-260&&y<H-260; for(let i=-1;i<=8&&good;i++) for(let j=0;j<=7&&good;j++) if(terrainAt(x+i*TC,y+j*TC)!==T.GRASS || game.ore.some(o=>Math.hypot(o.x-x-i*TC,o.y-y-j*TC)<40)) good=false;
        if(good && !inBuildArea(0,x,y,WALL_REACH) && !inBuildArea(0,x+6*TC,y,WALL_REACH)) best=[x,y]; }
      window.ax=best[0]; window.ay=best[1]; cam.x=ax+100; cam.y=ay; clampCam(); })()""")
    pg.evaluate("(()=>{ const sp=spawn('soldier',0,ax+75,ay+60); sp.passive=true; window.spot=sp; U(4); })()")   # (a Soldier there so you can see it)
    a = pg.evaluate("[ax,ay, inBuildArea(0,ax,ay,WALL_REACH), inBuildArea(0,ax+150,ay,WALL_REACH)]")
    print('line from', a)
    pg.click('#btnWall'); pg.wait_for_timeout(80)
    pg.mouse.click(*toS(a[0], a[1])); pg.wait_for_timeout(80)
    pg.mouse.click(*toS(a[0] + 150, a[1])); pg.wait_for_timeout(80)   # (with a mouse the end follows the pointer, so this click confirms)
    check(pg.evaluate('flash') is None, 'no error message after confirming')
    pg.click('#btnCancel'); pg.wait_for_timeout(80)
    r = json.loads(pg.evaluate("""(()=>{ const q=(en.wallQ||[]).length, wallsNow=game.ents.filter(e=>e.type==='wall'&&e.team===0).length, m0=game.stats[0].spent;
      let k=0; while(k<1200 && en.order && en.order.type==='buildWall'){ U(1); k++; }
      return JSON.stringify({queued:q, wallsAtOnce:wallsNow, built:game.ents.filter(e=>e.type==='wall'&&e.team===0).length, paid:Math.round(game.stats[0].spent-m0), secs:Math.round(k*0.05), alive:en.hp>0, done:!en.order}); })()"""))
    print(r)
    check(r['queued'] == 7 and not a[2] and not a[3] and r['wallsAtOnce'] == 0, 'confirming a line queues 7 pieces for the Engineer; none appear at once')
    check(r['built'] == 7 and r['paid'] == 140 and r['done'], f"he walks out and builds all 7, paying $20 each ({r['secs']} s), outside the old build area")
    # --- a Gate
    pg.evaluate("(()=>{ game.selected=new Set([en.id]); updateHUD(); game.buildings && 0; const pw=spawn('power',0,hq.x-220,hq.y-120); pw.built=true; pw.progress=1; updateHUD(); })()")
    check(vis('#btnGate'), 'with a Power Plant the Gate button shows for the Engineer')
    r = json.loads(pg.evaluate("""(()=>{ const g=fitGate(ax+75, ay+125, 0); game.selected=new Set([en.id]); game.placing={type:'gate',eng:true,ghost:g}; tryPlace();
      let k=0; while(k<1200 && en.order){ U(1); k++; } const gate=game.ents.find(e=>e.type==='gate'&&e.team===0);
      return JSON.stringify({gate:!!gate, at:gate?[gate.x,gate.y]:null, want:[g.x,g.y], secs:Math.round(k*0.05)}); })()"""))
    print(r)
    check(r['gate'], f"and he builds a Gate ({r['secs']} s)")
    # --- not where you can't see, nor next to an enemy building
    r = json.loads(pg.evaluate("""(()=>{ const far=[W-200,H-200]; const e1=hqOf(1); return JSON.stringify({fog:canPlaceWallPiece(0,'wall',far[0],far[1]), enemy:e1?canPlaceWallPiece(0,'wall',e1.x+e1.size/2+40,e1.y):false}); })()"""))
    check(not r['fog'] and not r['enemy'], "not in the fog, nor next to an enemy building")
    pg.evaluate("(()=>{ game.paused=true; cam.x=ax+80; cam.y=ay+90; setZoom(1.4); clampCam(); game.selected=new Set([en.id]); updateHUD(); })()"); pg.wait_for_timeout(250)
    pg.screenshot(path='tools/out/v609_engineer_walls.png')
    check(not errs, f'no page errors {errs}')
    b.close()
print('PASS' if ok else 'FAILED'); sys.exit(0 if ok else 1)
