# v6.13 (your call): rally points. Select a Barracks or War Factory, tap Rally point, tap the map: units made there walk
# to that spot. Tap the building instead to clear it. Extractors ignore it. It's kept when the game is saved and continued.
# Uses real taps on the buttons and the map.
# Usage: python3 tools/tests/test_v613.py <game folder> <port>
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
    r = json.loads(pg.evaluate("""(()=>{ runAI=()=>{}; deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); const h=hqOf(0); game.credits[0]=20000;
      let spot=null; for(let d=160;d<420&&!spot;d+=20) for(let a=0;a<6.3&&!spot;a+=0.3){ const x=Math.round(h.x+Math.cos(a)*d), y=Math.round(h.y+Math.sin(a)*d); if(canPlace(0,'barracks',x,y)) spot=[x,y]; }
      const bk=spawn('barracks',0,spot[0],spot[1]); bk.built=true; bk.progress=1; bk.hp=bk.maxHp; bldDirty=true;
      cam.x=bk.x; cam.y=bk.y+60; cam.zoom=1.2; clampCam();
      const d=frontDoor(bk); let rally=null; for(let k=0;k<40&&!rally;k++){ const x=d.x+((k*37)%%160)-80+60, y=d.y+120+((k*53)%%60); if(walkable(terrainAt(x,y))&&!hitTest(x,y)) rally=[Math.round(x),Math.round(y)]; }
      return JSON.stringify({bk:bk.id, s:(%s)(bk.x,bk.y), rally, rs:(%s)(rally[0],rally[1]), door:[d.x,d.y]}); })()""" % (SCR, SCR)))
    pg.mouse.click(*r['s']); pg.wait_for_timeout(300)
    check(pg.is_visible('#btnRally'), 'a selected Barracks shows the Rally point button')
    pg.click('#btnRally'); pg.wait_for_timeout(100)
    hint = pg.evaluate("$('info').textContent")
    pg.mouse.click(*r['rs']); pg.wait_for_timeout(100)
    got = pg.evaluate(f"(()=>{{ const b=byId({r['bk']}); return b.rally && [Math.round(b.rally.x), Math.round(b.rally.y)]; }})()")
    check(got and abs(got[0] - r['rally'][0]) < 3 and abs(got[1] - r['rally'][1]) < 3, f"Rally point, then a tap on the map, sets it there ({got}; hint: {hint})")
    pg.mouse.click(*r['s']); pg.wait_for_timeout(300)
    pg.screenshot(path='tools/out/v613_rally_point.png')
    # a Soldier made there walks to the flag
    res = json.loads(pg.evaluate(f"""(()=>{{ const b=byId({r['bk']}); const before=new Set(game.ents.map(e=>e.id)); produce(b,'soldier');
      for(let i=0;i<20*20;i++) update(0.05);
      const u=game.ents.filter(e=>!before.has(e.id)&&e.type==='soldier'&&e.team===0).sort((p,q)=>Math.hypot(p.x-b.rally.x,p.y-b.rally.y)-Math.hypot(q.x-b.rally.x,q.y-b.rally.y))[0];   // (the nearest new one: others can walk in from the map edge)
      return JSON.stringify(u?{{d:Math.round(Math.hypot(u.x-b.rally.x,u.y-b.rally.y))}}:{{d:9999}}); }})()"""))
    check(res["d"] < 60, f"a Soldier trained there walks to the rally point ({res['d']} from it)")
    # saved and continued: still there
    pg.evaluate("saveGameNow()"); pg.goto(url); pg.wait_for_timeout(900); pg.evaluate("$('menuContinue').click()"); pg.wait_for_timeout(400)
    kept = pg.evaluate(f"(()=>{{ const b=byId({r['bk']}); return b && b.rally && [Math.round(b.rally.x), Math.round(b.rally.y)]; }})()")
    check(kept == got, f'kept when the game is saved and continued ({kept})')
    # clear it: Rally point, then tap the building
    s2 = pg.evaluate(f"(()=>{{ const b=byId({r['bk']}); game.paused=false; cam.x=b.x; cam.y=b.y+60; cam.zoom=1.2; clampCam(); return ({SCR})(b.x,b.y); }})()")
    pg.mouse.click(*s2); pg.wait_for_timeout(300); pg.click('#btnRally'); pg.wait_for_timeout(100); pg.mouse.click(*s2); pg.wait_for_timeout(100)
    res = json.loads(pg.evaluate(f"""(()=>{{ const b=byId({r['bk']}); const cleared=!b.rally, before=new Set(game.ents.map(e=>e.id)); produce(b,'soldier');
      for(let i=0;i<20*12;i++) update(0.05); const d=frontDoor(b);
      const u=game.ents.filter(e=>!before.has(e.id)&&e.type==='soldier'&&e.team===0).sort((p,q)=>Math.hypot(p.x-d.x,p.y-d.y)-Math.hypot(q.x-d.x,q.y-d.y))[0]; return JSON.stringify({{cleared, d:u?Math.round(Math.hypot(u.x-d.x,u.y-d.y)):9999}}); }})()"""))
    check(res['cleared'] and res['d'] < 80, f"Rally point, then a tap on the building, clears it: the next one stops by the door ({res['d']} from it)")
    # a War Factory with a rally point: an Extractor ignores it, a Buggy goes
    res = json.loads(pg.evaluate("""(()=>{ const h=hqOf(0), spot=[h.x+260,h.y];   // (only the orders matter here, not where it stands)
      const f=spawn('factory',0,spot[0],spot[1]); f.built=true; f.progress=1; f.hp=f.maxHp; bldDirty=true; const d=frontDoor(f); f.rally={x:d.x+40,y:d.y+140};
      const x=releaseUnit(f,'extractor'), bg=releaseUnit(f,'buggy'); return JSON.stringify({x:x.order&&x.order.y<d.y+60, bg:bg.order&&Math.abs(bg.order.y-f.rally.y)<30}); })()"""))
    check(res['x'] and res['bg'], f"from a War Factory a Buggy heads for the rally point, an Extractor doesn't ({res})")
    # (spectator report) no turret in a Refinery's unloading bay: the computer's Engineer put a Missile Turret there and its Extractors were stuck
    res = json.loads(pg.evaluate("""(()=>{ const h=hqOf(0); let spot=null;
      for(let d=160;d<480&&!spot;d+=20) for(let a=0;a<6.3&&!spot;a+=0.3){ const x=Math.round(h.x+Math.cos(a)*d), y=Math.round(h.y+Math.sin(a)*d); if(canPlace(0,'refinery',x,y)&&visibleAt(x,y+130,0)&&visibleAt(x+150,y+130,0)) spot=[x,y]; }
      const r=spawn('refinery',0,spot[0],spot[1]); r.built=true; r.progress=1; r.hp=r.maxHp; bldDirty=true; const d=frontDoor(r);
      const inBay=turretSiteOk(0,'mg',d.x,d.y+25), why=turretSiteProblem(0,'mg',d.x,d.y+25);
      let aside=[]; for(const dx of [130,-130,160,-160]) aside.push([dx,turretSiteOk(0,'mg',d.x+dx,d.y),turretSiteProblem(0,'mg',d.x+dx,d.y),onDoorstep(d.x+dx,d.y,40)]);
      game.paused=false; cam.x=r.x; cam.y=r.y+70; cam.zoom=1.3; clampCam(); game.selected.clear();
      game.placing={type:'mg',turret:true,ghost:{x:d.x,y:d.y+25},anchor:null,end:null};
      return JSON.stringify({inBay, why, aside, building:canPlace(0,'power',d.x,d.y+25)}); })()"""))
    check(not res['inBay'] and res['why'] == 'Keep doorways clear', f"a turret can't go in a Refinery's unloading bay ({res})")
    check(any(a[1] for a in res['aside']), f"but it can go beside the bay ({res['aside']})")
    check(not res['building'], 'nor can a building (as before)')
    pg.wait_for_timeout(300); pg.screenshot(path='tools/out/v613_turret_doorway.png'); pg.evaluate("game.placing=null")
    check(not errs, f'no page errors {errs[:2]}')
    b.close()
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
