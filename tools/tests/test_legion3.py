# v5.87: Legion 3 "Into the Hills" (your design, your drawing turned on its side). Checks: the briefing and map; your Settler
# with 5 Soldiers and 5 Grenadiers driving in at the bottom right, $1,500; the Ashen walled base (gap for the road), garrison,
# Cannon Turrets and Stalkers deep in the forests; deploying ticks the first objective; a lost garrison unit is replaced
# from the Barracks and walks to its post; hitting the base brings the garrison; destroying everything wins; losing your
# HQ and Settler loses. Usage: python3 tests/test_legion3.py <game folder> <port>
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
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    def start():
        pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion3')"); pg.goto(url); pg.wait_for_timeout(1100)
        brief = pg.evaluate("ui.ovTitle.textContent")
        pg.click('#ovBtn'); pg.wait_for_timeout(200)
        pg.evaluate("window.U=n=>{for(let i=0;i<n;i++) update(0.05)}")
        return pg, errs, brief
    pg, errs, brief = start()
    check('Into the Hills' in brief, 'the briefing: %s' % brief)
    r = json.loads(pg.evaluate("""(()=>{ U(20*12); const mine=game.ents.filter(e=>e.team===0); const st=mine.find(e=>e.type==='settler');
      const theirs=game.ents.filter(e=>e.team===1&&!isWallType(e.type)); const walls=game.ents.filter(e=>e.team===1&&isWallType(e.type));
      const gapOpen = !walls.some(w=>w.y>300&&w.y<540);
      const postIds=new Set([...game.mission.posts.map(p=>p.id), ...game.mission.ambush, ...game.mission.tip, ...game.mission.road]); const stalkers=theirs.filter(e=>isUnit(e)&&!postIds.has(e.id)&&e.type==='rocket').map(s=>terrainAt(s.x,s.y)===T.FOREST);
      const tip=game.mission.tip.map(byId).map(u=>u.type).sort(); const road=game.mission.road.map(byId).filter(u=>u&&u.hp>0).map(u=>u.type).sort(); const d=game.ents.find(e=>e.type==='derrick'); const roadNear=game.mission.road.map(byId).every(u=>u&&Math.hypot(u.x-d.x,u.y-d.y)<350&&u.y<d.y); const tipHidden=game.mission.tip.map(byId).filter(u=>u.type!=='bike').every(u=>terrainAt(u.x,u.y)===T.FOREST);
      const kinds=[...new Set(theirs.filter(e=>isUnit(e)).map(e=>e.type))].sort();
      return JSON.stringify({ map: mapChoice, cash: Math.round(game.credits[0]), units: mine.filter(e=>isUnit(e)).map(e=>e.type).sort(), settlerAt: st&&[Math.round(st.x),Math.round(st.y)],
        start: [START[0].x, START[0].y], walls: walls.length, gapOpen, b: theirs.filter(isBuilding).map(e=>e.type).sort(), army: theirs.filter(e=>isCombat(e)).length, stalkers, kinds, tip, tipHidden, road, roadNear }); })()"""))
    print(r)
    check(r['map'] == 'legion3' and r['cash'] == 1500, 'its own map, $1,500')
    w = json.loads(pg.evaluate("(()=>{ const r=game.mission.radio.find(x=>x.text.includes('massing')); const before=!!(r&&r.shown); U(20*5); const amb=game.mission.ambush.map(byId).filter(u=>u&&u.hp>0&&u.order&&u.order.type==='attack').length; return JSON.stringify({at:r&&r.at, before, after:!!(r&&r.shown), t:Math.round(game.mission.t), moving:amb}); })()"))
    check(w['at'] == 15 and not w['before'] and w['after'] and w['moving'] == 0, 'v5.98: the ambush warning comes over the radio at 0:15, before the ambush sets off (%s)' % w)
    check(r['units'].count('soldier') == 5 and r['units'].count('grenadier') == 5 and 'settler' in r['units'], 'a Settler, 5 Soldiers and 5 Grenadiers')
    check(r['settlerAt'] and abs(r['settlerAt'][0] - r['start'][0]) < 120 and abs(r['settlerAt'][1] - r['start'][1]) < 120, 'the Settler drives in from the bottom-right corner to the start (%s)' % r['settlerAt'])
    check(r['walls'] >= 15 and r['gapOpen'], 'the Ashen wall (%d pieces) with the gap for the road' % r['walls'])
    check(set(['hq', 'barracks', 'factory', 'refinery', 'cannon', 'sam', 'derrick']).issubset(set(r['b'])) and r['b'].count('cannon') == 5 and r['b'].count('sam') == 4 and r['b'].count('derrick') == 1, 'the Ashen buildings (v5.91: 5 Cannon Turrets, 4 SAM Sites, an Oil Derrick): %s' % r['b'])
    check(r['army'] >= 20 and len(r['stalkers']) == 4 and all(r['stalkers']), 'their garrison (%d) and 4 Rocket Soldiers in the forests' % r['army'])
    check(r['tip'] == ['bike', 'bike', 'rocket', 'rocket', 'soldier', 'soldier', 'soldier'] and r['tipHidden'], 'v5.91: 2 Rocket Bikes and 5 infantry (hidden in the trees) in the wood at the mountain tip')
    check(r['road'] == ['buggy', 'soldier', 'soldier', 'soldier'] and r['roadNear'], 'a Buggy and 3 Soldiers on the road just above the Oil Derrick')
    check(set(r['kinds']).issubset({'soldier', 'rocket', 'engineer', 'buggy', 'bike', 'extractor'}), 'the Ashen have only Soldiers, Rocket Soldiers, Buggies and Rocket Bikes (v5.89): %s' % r['kinds'])
    # v5.89: what you can build (your list): Power Plant, Refinery, Barracks (Soldier, Grenadier, Engineer), War Factory (Buggy)
    r2 = json.loads(pg.evaluate("""(()=>{ const all=Object.keys(COST); const can=all.filter(t=>allowed(0,t)).sort();
      const h=game.ents.find(e=>e.team===0&&e.type==='settler'); const p={x:h.x,y:h.y};
      const mk=t=>{ const b=spawn(t,0,p.x+(t==='barracks'?-200:t==='power'?0:200),p.y-200); b.built=true; b.progress=1; return b; };
      const pw=mk('power'), br=mk('barracks'), wf=mk('factory'); spawn('refinery',0,p.x,p.y+400).built=true;
      const res={ can, barracks: PRODUCES.barracks.filter(u=>unlocked(0,u)), factory: PRODUCES.factory.filter(u=>unlocked(0,u)), extractor: produce(wf,'extractor'), walls: allowed(0,'wall'), mg: allowed(0,'mg') };
      for (const b of [pw,br,wf]) b.hp=0; U(2); return JSON.stringify(res); })()"""))
    print(r2)
    check(r2['can'] == sorted(['barracks', 'buggy', 'engineer', 'factory', 'grenadier', 'power', 'refinery', 'soldier']), 'you can build only Power Plants, Refineries, Barracks, War Factories, Soldiers, Grenadiers, Engineers and Buggies: %s' % r2['can'])
    check(sorted(r2['barracks']) == ['engineer', 'grenadier', 'soldier'] and r2['factory'] == ['buggy'] and not r2['extractor'], 'Barracks: Soldier, Grenadier, Engineer; War Factory: Buggy only, no Extractor')
    check(not r2['walls'] and not r2['mg'], 'no walls, gates or turrets')
    r = json.loads(pg.evaluate("""(()=>{ const st=game.ents.find(e=>e.team===0&&e.type==='settler'); deploy(st); U(20*3);
      const set=game.mission.obj.find(o=>o.id==='set').done;
      // kill a garrison Soldier: one should come out of the Barracks and walk to its post
      const post=game.mission.posts.find(p=>p.type==='soldier'); const u=byId(post.id); u.hp=0; U(20);
      const t0=game.time; let back=null; for(let i=0;i<20*60&&!back;i++){ U(1); const n=byId(post.id); if(n&&n.hp>0&&n.id!==u.id&&Math.hypot(n.x-post.x,n.y-post.y)<60) back=Math.round(game.time-t0); }
      return JSON.stringify({ set, back }); })()"""))
    print(r)
    check(r['set'], 'deploying the Settler ticks "Set up your base"')
    check(r['back'] is not None, 'a lost garrison Soldier is replaced and the new one reaches its post (%s s)' % r['back'])
    r = json.loads(pg.evaluate("""(()=>{ const hq=game.ents.find(e=>e.team===1&&e.type==='hq'); const me=spawn('light',0,hq.x-120,hq.y+60); me.hp=me.maxHp=1e9; me.passive=true;
      hq.hitBy=me.id; hq.hitAt=game.time; U(10); const coming=game.mission.posts.filter(p=>{const u=byId(p.id); return u&&u.order&&u.order.type==='attack'&&u.order.target===me.id;}).length; me.hp=0; U(2);
      return JSON.stringify({ coming }); })()"""))
    print(r)
    check(r['coming'] >= 10, 'hitting the base brings the garrison (%d go for the attacker)' % r['coming'])
    r = json.loads(pg.evaluate("""(()=>{ for(const e of game.ents) if(e.team===1&&!isWallType(e.type)) e.hp=0; U(20*3);
      return JSON.stringify({ over: game.over, title: ui.ovTitle.textContent }); })()"""))
    check(r['over'] == 'win' and r['title'] == 'Mission complete', 'destroying every Ashen unit and building (walls aside) wins: %s' % r)
    check(not errs, 'no page errors %s' % errs[:3]); pg.close()
    # v5.90: the opening ambush (3 Soldiers, 3 Rocket Soldiers in the big wood west of your start, out at 0:35; 2 Buggies at its edge, out at 0:45); once it's gone,
    # 2 Buggies and a Light Tank drive in for you; fighting it doesn't call out the garrison
    pg, errs, _ = start()
    r = json.loads(pg.evaluate("""(()=>{ const M=game.mission; const amb=()=>M.ambush.map(byId).filter(u=>u&&u.hp>0);
      const kinds=amb().map(u=>u.type).sort(); const inWoods=amb().every(u=>terrainAt(u.x,u.y)===T.FOREST || u.type==='buggy');
      const near=Math.max(...amb().map(u=>Math.hypot(u.x-START[0].x,u.y-START[0].y)));
      let moved=null, bmoved=null, still14=true; const at0=amb().map(u=>[u.x,u.y]);
      for(let i=0;i<20*11;i++) U(1); const st=game.ents.find(e=>e.team===0&&e.type==='settler'); deploy(st);
      for(let i=0;i<20*36&&!game.over;i++){ U(1); if(game.time<34 && amb().some((u,k)=>Math.hypot(u.x-at0[k][0],u.y-at0[k][1])>5)) still14=false;
        if(moved===null && game.time>=34 && amb().some((u,k)=>u.order)) moved=Math.round(game.time); if(bmoved===null && amb().some(u=>u.type==='buggy'&&u.order)) bmoved=Math.round(game.time); }
      for (const u of amb()) u.hp=0; U(20*5);   // (the ambush beaten: the reinforcements should drive in)
      const reinf=game.ents.filter(e=>e.team===0&&['buggy','light'].includes(e.type)).map(e=>e.type).sort();
      const garrisonHome=M.posts.every(p=>{ const u=byId(p.id); return !u||u.y<1000; });
      return JSON.stringify({ kinds, inWoods, near: Math.round(near), still14, moved, bmoved, gone: !!M.ambushGone, reinf, garrisonHome, hq: Math.round(hqOf(0)?hqOf(0).hp:0), over: game.over||null }); })()"""))
    print(r)
    check(r['kinds'] == ['buggy', 'buggy', 'rocket', 'rocket', 'rocket', 'soldier', 'soldier', 'soldier'] and r['inWoods'] and 1100 < r['near'] < 1400, 'the ambush: 2 Buggies, 3 Soldiers, 3 Rocket Soldiers at the big wood, %d from your start' % r['near'])
    check(r['still14'] and r['moved'] == 35 and r['bmoved'] == 45, 'the infantry come out at 0:35 (%ss), the Buggies at 0:45 (%ss)' % (r['moved'], r['bmoved']))
    check(r['gone'] and r['reinf'] == ['buggy', 'buggy', 'light'], 'once the ambush is gone, 2 Buggies and a Light Tank drive in (%s)' % r['reinf'])
    check(r['garrisonHome'] and not r['over'], 'the garrison stays in its base')
    check(not errs, 'no page errors %s' % errs[:3]); pg.close()
    pg, errs, _ = start()
    r = json.loads(pg.evaluate("""(()=>{ U(20*5); for(const e of game.ents) if(e.team===0&&(e.type==='settler'||e.type==='hq')) e.hp=0; U(20*7); return JSON.stringify({ over: game.over, title: ui.ovTitle.textContent }); })()"""))
    check(r['over'] == 'lose', 'losing your HQ and Settler fails it: %s' % r)
    check(not errs, 'no page errors %s' % errs[:3])
    b.close()
print('PASS' if ok else 'FAIL')
