# v6.14 (your report, from the Legion 4 video): the Ashen Extractors finished the ore field by their Gate, then crossed the bridge
# to the field north of the river while the field west of their base (behind the ridge, on their side) was still full: they had never
# seen it. They now know the ore within 2,500 of their Refinery by road (it was 1,500). Here the field by their Gate is emptied at
# the start and the mission runs 4 minutes: their Extractors should mine the west field, not cross the river.
# Also (your call): over the bridge they post 5 Rocket Soldiers on the edge nearest its end and 3 Artillery a tile behind, which
# shell the bridge itself; checked by letting the mission run 5 minutes, then driving a Light Tank of yours across.
# Also (your call): units posted on the plateau stay up there when an Ashen building is shot from below; they don't chase the shooter.
# Also (your calls): only the computer's base area counts as its base (buildings within 900 of its HQ, never turrets or SAM Sites):
# a unit of yours by a Cannon, the SAM Site or a Power Plant out by the west ore field brings a small squad (a fifth of its army, at least 2);
# one by its Barracks brings everyone.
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
    pg.evaluate("(()=>{ const xs=game.ents.filter(e=>e.team===1&&e.type==='extractor'&&e.hp>0).sort((a,b)=>a.x-b.x), x=xs[0]; game.paused=true; game.spectate=true; $('overlay').style.display='none'; const ob=$('objectives'); if(ob) ob.style.display='none'; const rd=$('radio'); if(rd) rd.style.display='none'; cam.x=x?x.x+120:800; cam.y=x?x.y:1900; cam.zoom=0.9; clampCam(); draw(); })()")
    pg.wait_for_timeout(500); pg.screenshot(path='tools/out/v614_l4_west_field.png')
    # the bridge post: 5 Rocket Soldiers and 3 Artillery, manned within 5 minutes; a Light Tank driving across gets shelled
    pg.goto(url); pg.wait_for_timeout(1200); pg.click('#ovBtn'); pg.wait_for_timeout(400)
    r = json.loads(pg.evaluate("""(()=>{ for(const u of game.ents) if(u.team===0) u.hp=0; game.ents=game.ents.filter(e=>e.hp>0);
      const mid={x:1664,y:1456}, end={x:1664,y:1560};
      for(let i=0;i<300*20;i++){ update(0.05); if(game.over) game.over=false; }
      const posts=(game.mission.cliff||[]).slice(0,8).map(byId), at=u=>u&&u.hp>0&&elevAt(u.x,u.y)&&Math.hypot(u.x-u.cliffAt.x,u.y-u.cliffAt.y)<40;
      const rockets=posts.slice(0,5).filter(u=>at(u)&&u.type==='rocket'), arts=posts.slice(5,8).filter(u=>at(u)&&u.type==='artillery');
      const artMid=arts.map(u=>Math.round(Math.hypot(u.x-mid.x,u.y-mid.y))), rocketEnd=rockets.map(u=>Math.round(Math.hypot(u.x-end.x,u.y-end.y)));
      // a Light Tank of yours drives over from the north end
      const t=spawn('light',0,1664,1300); t.maxHp=t.hp=20000; t.order={type:'move',x:1664,y:1600}; const hp0=t.hp; const by={}, firstAt={};
      for(let i=0;i<20*20&&t.hp>0;i++){ const h=t.hp; update(0.05); if(game.over) game.over=false; if(t.hp<h){ const s=byId(t.hitBy); const k=s?s.type:'?'; by[k]=(by[k]||0)+Math.round(h-t.hp); if(!(k in firstAt)) firstAt[k]=Math.round(t.y); } }
      game.paused=true; game.spectate=true; $('overlay').style.display='none'; const ob=$('objectives'); if(ob) ob.style.display='none'; const rd=$('radio'); if(rd) rd.style.display='none';
      cam.x=1760; cam.y=1560; cam.zoom=1.1; clampCam(); draw();
      return JSON.stringify({rockets:rockets.length, arts:arts.length, artMid, rocketEnd, by, firstAt, lost:Math.round(hp0-Math.max(0,t.hp))}); })()"""))
    check(r['rockets'] == 5 and r['arts'] == 3, f"within 5 minutes the bridge post is manned: {r['rockets']} of 5 Rocket Soldiers, {r['arts']} of 3 Artillery")
    check(r['artMid'] and all(d <= 300 for d in r['artMid']), f"the Artillery are within reach (300 up high) of the bridge's middle ({r['artMid']})")
    check(r['rocketEnd'] and all(d <= 225 for d in r['rocketEnd']), f"the Rocket Soldiers stand by the bridge's end ({r['rocketEnd']})")
    check(r['by'].get('artillery', 0) > 0, f"a Light Tank driving across is shelled by the Artillery (damage by type: {r['by']}; first hit with the tank at y {r['firstAt']}; the bridge runs y 1352-1560)")
    pg.wait_for_timeout(400); pg.screenshot(path='tools/out/v614_l4_bridge_post.png')
    # an Ashen Cannon near the posts is shot from below, out of their reach: the posts stay on the plateau
    r = json.loads(pg.evaluate("""(()=>{ game.paused=false; game.spectate=false; for(const u of game.ents) if(u.team===0) u.hp=0; game.ents=game.ents.filter(e=>e.hp>0);
      const posts=(game.mission.cliff||[]).map(byId).filter(u=>u&&u.hp>0&&u.cliffAt);
      const cannon=game.ents.filter(e=>e.team===1&&e.type==='cannon').sort((a,b)=>Math.hypot(a.x-1800,a.y-1650)-Math.hypot(b.x-1800,b.y-1650))[0];
      let spot=null; for(let d=420;d<700&&!spot;d+=20) for(let a=0;a<6.3&&!spot;a+=0.2){ const x=cannon.x+Math.cos(a)*d, y=cannon.y+Math.sin(a)*d; if(!elevAt(x,y)&&walkable(terrainAt(x,y))&&y>1600&&posts.every(u=>Math.hypot(u.x-x,u.y-y)>420)) spot={x,y}; }
      const shooter=spawn('light',0,spot.x,spot.y); shooter.maxHp=shooter.hp=1e6; shooter.passive=true;
      let worst=0, left=0;
      for(let i=0;i<40*20;i++){ cannon.hitBy=shooter.id; cannon.hitAt=game.time; cannon.hp=cannon.maxHp; update(0.05); if(game.over) game.over=false;
        for(const u of posts) if(u.hp>0){ const d=Math.hypot(u.x-u.cliffAt.x,u.y-u.cliffAt.y); worst=Math.max(worst,d); if(!elevAt(u.x,u.y)) left++; } }
      game.paused=true; game.spectate=true; $('overlay').style.display='none'; cam.x=(cannon.x+spot.x)/2; cam.y=cannon.y-40; cam.zoom=0.75; clampCam(); draw();
      return JSON.stringify({posts:posts.length, worst:Math.round(worst), left, shooterAt:[Math.round(spot.x),Math.round(spot.y)], cannon:[Math.round(cannon.x),Math.round(cannon.y)]}); })()"""))
    pg.wait_for_timeout(300); pg.screenshot(path='tools/out/v614_posts_hold.png')
    check(r['posts'] >= 8 and r['left'] == 0 and r['worst'] < 80, f"an Ashen Cannon shot from below (from {r['shooterAt']}): the {r['posts']} posted units stay on the plateau (furthest any got from its post: {r['worst']}; sightings off the plateau: {r['left']})")
    # turrets and SAM Sites aren't its base
    pg.goto(url); pg.wait_for_timeout(1200); pg.click('#ovBtn'); pg.wait_for_timeout(400)
    r = json.loads(pg.evaluate("""(()=>{ for(const u of game.ents) if(u.team===0) u.hp=0; game.ents=game.ents.filter(e=>e.hp>0);
      for(let i=0;i<200*20;i++){ update(0.05); if(game.over) game.over=false; }
      const army=()=>game.ents.filter(e=>e.team===1&&e.hp>0&&isCombat(e)&&!e.air&&!e.mission&&!e.cliffAt);
      const trial=(x,y)=>{ for(const u of army()) if(u.order&&(u.order.type==='attack'||u.order.type==='attackmove')) u.order=null;
        game.ai.outSquads={}; const t=spawn('light',0,x,y); t.maxHp=t.hp=1e6; t.passive=true; const out=new Set();
        for(let i=0;i<8*20;i++){ update(0.05); if(game.over) game.over=false; t.x=x; t.y=y;
          for(const u of army()) if(u.order&&((u.order.type==='attack'&&u.order.target===t.id)||(u.order.type==='attackmove'&&Math.hypot(u.order.x-x,u.order.y-y)<150))) out.add(u.id); }
        const seen=visibleAt(x,y,1); t.hp=0; game.ents=game.ents.filter(e=>e.hp>0); return {came:out.size, seen}; };
      const base=game.ents.filter(e=>e.team===1&&isBuilding(e)&&!isWallType(e.type)&&!isTurretType(e.type)&&e.type!=='sam');
      const nearBase=(x,y)=>Math.round(Math.min(...base.map(b=>Math.hypot(b.x-x,b.y-y))));
      const cn=game.ents.find(e=>e.team===1&&e.type==='cannon'&&Math.hypot(e.x-1450,e.y-1680)<60), sam=byId(game.mission.sam), bk=game.ents.find(e=>e.team===1&&e.type==='barracks');
      const cx=cn.x, cy=cn.y-150, sx=sam.x+120, sy=sam.y+60, hq=hqOf(1);
      const far=spawn('power',1,900,2100); far.built=true; far.progress=1; far.hp=far.maxHp; bldDirty=true; const farD=Math.round(Math.hypot(far.x-hq.x,far.y-hq.y));
      const want=Math.max(2,Math.round(army().filter(u=>u.type!=='engineer').length/5));
      const army0=army().length; const res1={cannon:{...trial(cx,cy), base:nearBase(cx,cy)}, sam:{...trial(sx,sy), base:nearBase(sx,sy)}, far:{...trial(far.x+70,far.y), d:farD}, barracks:trial(bk.x-150,bk.y)};
      // 20 fighters at home: 4 go
      const hq2=hqOf(1); for(let k=0;army().filter(u=>u.type!=='engineer').length<20&&k<40;k++){ const u=spawn('soldier',1,hq2.x-120+(k%6)*25,hq2.y-160-Math.floor(k/6)*25); }
      for(const u of army()) if(u.order&&(u.order.type==='attack'||u.order.type==='attackmove')) u.order=null;
      for(let i=0;i<40;i++){ update(0.05); if(game.over) game.over=false; }
      const n20=army().filter(u=>u.type!=='engineer').length, big=trial(cx,cy);
      return JSON.stringify({want, army:army0, ...res1, n20, big}); })()"""))
    check(r['cannon']['seen'] and r['cannon']['came'] == r['want'], f"a unit of yours by the Cannon at the bridge's end (seen: {r['cannon']['seen']}, {r['cannon']['base']} from their nearest real building) brings a squad of a fifth of their army ({r['cannon']['came']} of {r['army']} came; a fifth, at least 2: {r['want']})")
    check(r['sam']['seen'] and r['sam']['came'] == r['want'], f"and one by the SAM Site the same ({r['sam']['came']} came)")
    check(r['far']['seen'] and r['far']['came'] == r['want'], f"and one by a Power Plant of theirs out by the west ore field, {r['far']['d']} from their Headquarters, the same ({r['far']['came']} came)")
    check(r['big']['came'] == 4, f"with {r['n20']} fighters at home, 4 go to the Cannon ({r['big']['came']} came)")
    check(r['barracks']['came'] > r['want'] and r['barracks']['came'] >= r['army'] - 2, f"but one by their Barracks, in their base area, brings everyone ({r['barracks']['came']} of {r['army']} came)")
    check(not errs, f'no page errors {errs[:2]}')
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
