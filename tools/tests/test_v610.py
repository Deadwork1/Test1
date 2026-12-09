# v6.10 (your calls): (1) a wide clear space in front of every Refinery's unloading bay, so nothing built next to it can trap
# its Extractors (two used to jam for good beside a building put 16 px below the dock); (2) the computer's walls and Gates
# are put up by its Engineers, like yours (in a skirmish); (3) in the campaign the Ashen keep only the walls the mission
# designs for them (Legion 4's Ashen used to add their own).
# Usage: python3 tools/tests/test_v610.py <game folder> <port>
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
    ctx = b.new_context(service_workers='block', viewport={'width': 1000, 'height': 600})
    # --- (1) the Refinery's dock
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-map','large'); localStorage.setItem('mini-rts-difficulty','normal'); localStorage.setItem('mini-rts-faction','legion')"); pg.goto(url); pg.wait_for_timeout(1000)
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None); pg.click('#ovBtn'); pg.wait_for_timeout(300)
    r = json.loads(pg.evaluate("""(()=>{ runAI=()=>{}; game.credits[0]=9000; deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); const h=hqOf(0);
      const U=n=>{ for(let i=0;i<n;i++) update(0.05); };
      let ref=null; for(let r=150;r<500&&!ref;r+=10) for(let a=0;a<6.3&&!ref;a+=0.2){ const x=Math.round(h.x+Math.cos(a)*r), y=Math.round(h.y+Math.sin(a)*r); if(canPlace(0,'refinery',x,y)&&canPlace(0,'power',x-25,y+115)) ref=[x,y]; }
      if(!ref) return JSON.stringify({noSpot:true});
      const rf=spawn('refinery',0,ref[0],ref[1]); rf.built=true; rf.progress=1; rf.hp=rf.maxHp; bldDirty=true;
      const oldJamSpot=canPlace(0,'power',ref[0]-25,ref[1]+115), wallOnDock=canPlaceWallPiece(0,'wall',frontDoor(rf).x,frontDoor(rf).y+TC);
      // the nearest a Power Plant may now go straight below, then two Extractors working through it
      let dy=100; while(dy<260 && !canPlace(0,'power',ref[0]-25,ref[1]+dy)) dy+=5;
      const pw=spawn('power',0,ref[0]-25,ref[1]+dy); pw.built=true; pw.progress=1; bldDirty=true;
      for(const e of game.ents.filter(e=>e.type==='extractor'&&e.team===0)) e.hp=0; U(2);
      const ore=findOre(ref[0],ref[1],Infinity,0,false);
      const xs=[0,1].map(k=>{ const x=spawn('extractor',0,ref[0]+60+k*30,ref[1]+150); startHarvest(x, ore); return x; });
      const e0=game.stats[0].earned; U(20*240);
      return JSON.stringify({ref, oldJamSpot, wallOnDock, dy, earned:game.stats[0].earned-e0, phases:xs.map(x=>x.order&&x.order.phase)}); })()"""))
    print(r)
    check(not r.get('noSpot'), 'found a test spot for a Refinery')
    if not r.get('noSpot'):
        check(not r['oldJamSpot'], 'a building can no longer go just below a Refinery (where two Extractors jammed for good)')
        check(not r['wallOnDock'], 'nor a wall on its doorstep')
        check(r['earned'] >= 2000, f"two Extractors keep unloading with a Power Plant as close below as it may now go ({r['dy']} below the middle): ${r['earned']} in 4 minutes")
    check(not errs, f'no page errors {errs[:2]}'); pg.close()
    # --- (2) skirmish: the computer's walls and gates come from its Engineers
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-map','medium'); localStorage.setItem('mini-rts-difficulty','hard'); localStorage.setItem('mini-rts-faction','legion')"); pg.goto(url); pg.wait_for_timeout(1000)
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None); pg.click('#ovBtn'); pg.wait_for_timeout(300)
    r = json.loads(pg.evaluate("""(()=>{ deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); const h=hqOf(0); h.hp=h.maxHp=1e9;
      const real=window.spawn, log=[]; window.spawn=function(t,team,x,y){ if(team===1&&(t==='wall'||t==='gate')){ const en=game.ents.filter(e=>e.team===1&&e.type==='engineer'&&e.hp>0&&e.order&&e.order.type==='buildWall'); log.push({t, near:Math.min(9999,...en.map(e=>Math.round(Math.hypot(e.x-x,e.y-y))))}); } return real.apply(this, arguments); };
      for(let k=0;k<20*420;k+=20){ for(let i=0;i<20;i++) update(0.05); game.credits[1]+=10; }
      window.spawn=real;
      return JSON.stringify({walls:log.filter(l=>l.t==='wall').length, gates:log.filter(l=>l.t==='gate').length, farthest:Math.max(0,...log.map(l=>l.near)), done:(game.ai.wallPlans||[]).some(pl=>pl.done)}); })()"""))
    print(r)
    check(r['walls'] >= 4 and r['gates'] >= 1, f"Hard computer put up walls and a Gate in 7 minutes ({r['walls']} walls, {r['gates']} gates)")
    check(r['farthest'] < 120, f"every piece went up beside one of its Engineers at work (farthest {r['farthest']})")
    check(not errs, f'no page errors {errs[:2]}'); pg.close()
    # --- (3) Legion 4: the Ashen keep their designed walls and add none
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.removeItem('mini-rts-campaign'); localStorage.removeItem('mini-rts-campaign-done')"); pg.goto(url); pg.wait_for_timeout(1000)
    pg.click('#menuCampaign'); pg.wait_for_timeout(150); pg.click('#campSides button[data-side="legion"]')
    with pg.expect_navigation(): pg.click('#campMissions button[data-id="legion4"]')
    pg.wait_for_timeout(1000); pg.click('#ovBtn'); pg.wait_for_timeout(500)
    r = json.loads(pg.evaluate("""(()=>{ const c=()=>game.ents.filter(e=>e.team===1&&isWallType(e.type)&&e.hp>0).length; const w0=c();
      for(const u of game.ents) if(u.team===0) { u.hp=1e9; u.maxHp=1e9; }
      for(let i=0;i<20*600;i++) update(0.05); return JSON.stringify({w0, w1:c(), walls:diff().walls}); })()"""))
    print(r)
    check(r['w0'] >= 2 and r['w1'] <= r['w0'] and r['walls'] is False, f"Legion 4: the Ashen keep their designed walls and add none in 10 minutes ({r['w0']} -> {r['w1']})")
    check(not errs, f'no page errors {errs[:2]}'); pg.close()
    b.close()
print('PASS' if ok else 'FAILED'); sys.exit(0 if ok else 1)
