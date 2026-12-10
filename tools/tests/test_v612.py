# v6.12 (your calls, from your Legion 4 report): (1) the computer's Extractors pick ore by the road from their own Refinery,
# not as the crow flies (a Refinery by the river used to send them over the bridge to your field); (2) in Legion 4 the
# Ashen restart a dead economy (sell buildings to buy an Extractor) like the skirmish computer, instead of going broke for good;
# (3) Legion 3 (after Gabriel's game, where the Ashen sat on $7,052): from 6:00 they spend their money on raids at your base,
# from 2:00 a lone unit every 2 minutes, and their Extractor mines the field north of their base (it used to drive 4,000 to yours).
# Usage: python3 tools/tests/test_v612.py <game folder> <port>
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
    pg = b.new_context(service_workers='block', viewport={'width': 900, 'height': 600}).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion4')"); pg.goto(url); pg.wait_for_timeout(1200)
    pg.click('#ovBtn'); pg.wait_for_timeout(400)
    r = json.loads(pg.evaluate("""(()=>{ const U=n=>{ for(let i=0;i<n;i++){ for(const u of game.ents) if(u.team===0) u.hp=u.maxHp; update(0.05);} };
      U(20*180);
      const fin=roadFromRefinery(game.ents.find(e=>e.team===1&&e.type==='refinery'&&e.built)).filter(v=>v<Infinity).length;
      let spot=null; for(let y=1560;y<1900&&!spot;y+=20) for(let x=1300;x<1650&&!spot;x+=20) if(canPlace(1,'refinery',x,y)) spot=[x,y];
      const rf=spawn('refinery',1,spot[0],spot[1]); rf.built=true; rf.progress=1; rf.hp=rf.maxHp; bldDirty=true;
      const x=spawn('extractor',1,spot[0],spot[1]+70); x.order=null;
      const crow=findOre(x.x,x.y,Infinity,1,false); autoHarvest(x); const n=x.order&&oreById(x.order.node);
      const out={fin, spot, crowY:Math.round(crow.y), pickedY:n?Math.round(n.y):null};
      U(20*60);
      for(const e of game.ents.filter(e=>e.team===1&&e.type==='extractor')) e.hp=0; game.credits[1]=0; U(4);
      const t0=game.time, before=game.ents.filter(e=>e.team===1&&isBuilding(e)&&!isWallType(e.type)).length; let back=null;
      for(let k=0;k<20*150&&back===null;k+=20){ U(20); if(game.ents.some(e=>e.team===1&&e.type==='extractor'&&e.hp>0)) back=Math.round(game.time-t0); }
      out.back=back; out.sold=before-game.ents.filter(e=>e.team===1&&isBuilding(e)&&!isWallType(e.type)).length;
      U(20*90); out.minedY=game.ents.filter(e=>e.team===1&&e.type==='extractor'&&e.hp>0).map(e=>{const n=e.order&&oreById(e.order.node); return n?Math.round(n.y):null;});
      out.earnedLater=Math.round(game.stats[1].earned);
      return JSON.stringify(out); })()"""))
    print(r)
    check(r['fin'] > 3000, f"the road map from the Ashen Refinery runs out through their Gate ({r['fin']} squares)")
    check(r['crowY'] < 1400 and r['pickedY'] and r['pickedY'] > 1500, f"a Refinery by the river: the nearest ore as the crow flies is yours (y {r['crowY']}), but its Extractor goes to Ashen ore (y {r['pickedY']})")
    check(r['back'] is not None and r['back'] < 90, f"broke and with no Extractors, the Ashen get a new one ({r['back']} s, {r['sold']} buildings sold)")
    check(r['minedY'] and all(y and y > 1500 for y in r['minedY']), f"and it mines on their side of the river ({r['minedY']})")
    # picture: the Ashen field and its Extractors at work (seen as a spectator, so the fog doesn't hide it)
    pg.evaluate("""(()=>{ const x=game.ents.find(e=>e.team===1&&e.type==='extractor'&&e.hp>0); game.paused=true; game.selected=new Set([x.id]);
      cam.x=x.x; cam.y=x.y-120; cam.zoom=0.8; clampCam(); game.spectate=true; })()"""); pg.wait_for_timeout(300)
    pg.screenshot(path='tools/out/v612_l4_extractor.png')
    check(not errs, f'no page errors {errs[:2]}')
    # --- (3) Legion 3: raids
    pg = b.new_context(service_workers='block', viewport={'width': 900, 'height': 600}).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion3')"); pg.goto(url); pg.wait_for_timeout(1200)
    pg.click('#ovBtn'); pg.wait_for_timeout(400)
    r = json.loads(pg.evaluate("""(()=>{ const U=n=>{ for(let i=0;i<n;i++) update(0.05); };
      U(20*3); deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); U(20*5);
      const hq=hqOf(0); hq.hp=hq.maxHp=1e9; for(const e of game.ents) if(e.team===0&&isUnit(e)) e.hp=0;
      const log=[], lone=[], mined=new Set(); let lastR=0, near=0, before=null; const ref=game.ents.find(e=>e.team===1&&e.type==='refinery'), dmap=roadFromRefinery(ref);
      for(let k=0;k<20*960;k+=20){ U(20); const M=game.mission;
        if(before===null && M.t>=355) before=M.raids||0;
        if((M.raids||0)!==lastR){ lastR=M.raids; log.push({t:Math.round(M.t), size:game.ents.filter(e=>e.team===1&&e.order&&e.order.type==='attackmove').length, bank:Math.round(game.credits[1])}); }
        near=Math.max(near, game.ents.filter(e=>e.team===1&&isUnit(e)&&e.hp>0&&Math.hypot(e.x-hq.x,e.y-hq.y)<300).length);
        if(M.t<360) for(const u of game.ents) if(u.team===1&&u.hp>0&&u.order&&u.order.type==='attackmove'&&!lone.some(l=>l.id===u.id)) lone.push({id:u.id, t:Math.round(M.t), type:u.type});
        for(const x of game.ents.filter(e=>e.team===1&&e.type==='extractor'&&e.hp>0)){ const n=x.order&&x.order.node&&oreById(x.order.node); if(n) mined.add(Math.round(roadTo(dmap,n.x,n.y))); }
      }
      return JSON.stringify({log, before, near, bank:Math.round(game.credits[1]), lone:lone.map(l=>[l.t,l.type]), minedRoad:[...mined]}); })()"""))
    print(r)
    check(r['before'] == 0, 'no raid before 6:00')
    check(len(r['lone']) >= 2 and 115 <= r['lone'][0][0] <= 180 and all(b[0] - a[0] >= 110 for a, b in zip(r['lone'], r['lone'][1:])), f"before that, one unit at a time from 2:00, about every 2 minutes ({r['lone']})")
    check(r['minedRoad'] and max(r['minedRoad']) <= 1500, f"their Extractor mines near home (road distances {r['minedRoad']}), not by your start (4,005)")
    check(len(r['log']) >= 3 and all(x['size'] >= 8 for x in r['log']), f"at least 3 raids of 8 or more in 16 minutes ({[(x['t'], x['size']) for x in r['log']]})")
    check(r['near'] >= 8, f"they reach your Headquarters ({r['near']} near it at once)")
    banks = [x['bank'] for x in r['log']]
    check(banks and banks[-1] <= banks[0] + 500 and max(banks) < 5000, f"their money gets spent instead of piling up: it stops growing (bank as each raid sets off: {banks}; Gabriel's game reached $7,052)")
    check(not errs, f'no page errors {errs[:2]}')
    b.close()
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
