# Legion 4: River Crossing (v6.08). The map from your drawing, the walled Ashen base with its Gate and 4 Cannons, your start
# (Settler, 2 Light Tanks, a Sniper, 5 Soldiers) against 10 Ashen Soldiers, and the Normal computer playing a full game on a
# one-sided map: it mines, builds, trains, and its attacks find their way across the bridge to your base.
# Usage: python3 tests/test_legion4.py <game folder> <port> [picture folder] [minutes, default 16]
import sys, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2])), functools.partial(Q, directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
pics = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else None
mins = float(sys.argv[4]) if len(sys.argv) > 4 else 16
ok = True
def check(cond, msg):
    global ok
    print(('  ok   ' if cond else '  FAIL ') + msg); ok = ok and cond
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_context(service_workers='block', viewport={'width': 900, 'height': 600}, device_scale_factor=2).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.removeItem('mini-rts-campaign'); localStorage.removeItem('mini-rts-campaign-done')"); pg.goto(url); pg.wait_for_timeout(1000)
    pg.click('#menuCampaign'); pg.wait_for_timeout(150); pg.click('#campSides button[data-side="legion"]')
    lst = pg.evaluate("[...document.querySelectorAll('#campMissions button')].map(b=>({t:b.textContent, off:b.disabled, id:b.dataset.id}))")
    check(any(x['id'] == 'legion4' and not x['off'] and 'River Crossing' in x['t'] for x in lst), 'Legion 4: River Crossing is on the campaign screen')
    with pg.expect_navigation(): pg.click('#campMissions button[data-id="legion4"]')
    pg.wait_for_timeout(1000); pg.click('#ovBtn'); pg.wait_for_timeout(500)
    r = json.loads(pg.evaluate("""(()=>{ const t1=game.ents.filter(e=>e.team===1&&e.hp>0), t0=game.ents.filter(e=>e.team===0&&e.hp>0);
      const cnt=l=>{const m={}; for(const e of l) m[e.type]=(m[e.type]||0)+1; return m;};
      const gate=t1.find(e=>e.type==='gate');
      return JSON.stringify({map:mapChoice, W, H, diff:diff().label, maxArmy:diff().maxArmy, aiOn:game.mission.aiOn, mine:cnt(t0), theirs:cnt(t1), gate:gate&&{x:gate.x,y:gate.y,v:gate.vertical}, money:[game.credits[0],game.credits[1]],
        only:game.mission.only, foes:game.mission.foes, sam:!!byId(game.mission.sam), guards:(()=>{const m={}; for(const e of game.ents) if(e.team===1&&e.mission&&e.hp>0&&e.y<800&&e.x>1400&&e.type!=='sam') m[e.type]=(m[e.type]||0)+1; return m;})(), bridges:BRIDGES.filter(b=>b.x>0&&b.x<W).length, obj:game.mission.obj.map(o=>o.text)}); })()"""))
    print(r)
    check(r['map'] == 'legion4' and r['W'] == 2100 and r['H'] == 2980, 'its own map, 2100 x 2980')
    check(r['diff'] == 'Mission' and r['maxArmy'] == 36 and r['aiOn'], 'the computer is on, playing as Normal')
    check(r['mine'] == {'sniper': 1, 'soldier': 5}, 'you start with a Sniper and 5 Soldiers only (%s)' % r['mine'])
    check(len(r['foes']) == 10 and r['theirs'].get('soldier', 0) >= 8 and r['theirs'].get('hq') == 1 and r['theirs'].get('cannon') == 4 and r['theirs'].get('wall', 0) >= 2 and r['theirs'].get('gate') == 1, 'Ashen: HQ, 4 Cannons, a wall with a Gate, 10 Soldiers in your corner (%s)' % r['theirs'])
    check(r['gate'] and r['gate']['v'], 'the Gate stands upright in the wall line')
    check(r['money'][0] == 1500 and 'light' in r['only'] and 'artillery' in r['only'] and 'rocket' not in r['only'] and 'heavy' not in r['only'] and all(t in r['only'] for t in ('wall', 'gate', 'mg', 'sniper', 'radar', 'medbay')) and 'cannon' not in r['only'] and 'tech' not in r['only'], 'you have $1,500: Legion 3 list plus Light Tanks, Artillery, Snipers, Radar, Medbay, Walls, Gates and Machine Gun Turrets; no Rocket Soldiers yet')
    check(r['sam'] and r['guards'] == {'flamer': 4, 'buggy': 1}, 'a SAM Site in the north-east, guarded by 4 Flamethrowers and a Buggy (%s)' % r['guards'])
    check(r['bridges'] == 1 and len(r['obj']) == 3, 'one bridge; 3 objectives %s' % r['obj'])
    if pics:
        pg.evaluate("(()=>{ update(0.05); game.paused=true; })()"); pg.wait_for_timeout(400); pg.screenshot(path=f'{pics}/v608_legion4_start.png')
        pg.evaluate("game.paused=false")
    # your side clears the corner and sets up; then the computer plays on against a base it can't destroy
    r = json.loads(pg.evaluate("""(()=>{ const U=n=>{for(let i=0;i<n;i++) update(0.05)}; let k=0;
      for(const e of game.ents) if(e.team===0) { e.hp=e.maxHp=1e9; }
      while(k<20*40 && game.mission.foes.map(byId).some(u=>u&&u.hp>0)){ for(const e of game.ents) if(e.team===0&&isUnit(e)&&!e.order&&e.type!=='settler'){ const f=game.mission.foes.map(byId).find(u=>u&&u.hp>0); if(f) e.order={type:'attack',target:f.id}; } U(1); k++; }
      const cleared=Math.round(game.time); U(2); const arrived=game.ents.filter(e=>e.team===0&&e.hp>0&&(e.type==='settler'||e.type==='light')).map(e=>[e.type,Math.round(e.x),Math.round(e.y)]);
      for(const e of game.ents) if(e.team===0) { e.hp=e.maxHp=1e9; }
      U(20*4); const s=game.ents.find(e=>e.team===0&&e.type==='settler'); deploy(s); U(40);
      const hq=hqOf(0); return JSON.stringify({cleared, arrived, reinf:game.reinfShown||0, hq:!!hq, objs:game.mission.obj.map(o=>[o.id,!!o.done])}); })()"""))
    print(r)
    check(r['cleared'] < 40 and dict(r['objs'])['clear'], 'the starting troops clear the corner (%d s)' % r['cleared'])
    check(sorted(t for t, x, y in r['arrived']) == ['light', 'light', 'settler'] and all(x < 300 and y < 300 for t, x, y in r['arrived']) and r['reinf'] >= 1, 'then the Settler and 2 Light Tanks drive in from the top-left corner (%s)' % r['arrived'])
    check(r['hq'] and dict(r['objs'])['set'], 'your Headquarters goes up in the corner')
    r = json.loads(pg.evaluate("""(()=>{ const U=n=>{for(let i=0;i<n;i++) update(0.05)}; const before=game.ents.filter(e=>e.team===0&&e.type==='rocket').length; const bug0=game.ents.filter(e=>e.team===0&&e.type==='buggy').length;
      const sam=byId(game.mission.sam); sam.hp=0; U(2); const sk=game.ents.find(e=>e.team===0&&e.type==='airlift'), flying=!!sk, fromRight=!!sk&&sk.x>W-20; const radio=game.mission.radio.map(x=>x.text).filter(t=>t.includes('SAM'));
      let k=0; while(k<20*60 && game.ents.filter(e=>e.team===0&&e.type==='rocket').length<before+5){ U(1); k++; }
      const hq=hqOf(0), rk=game.ents.filter(e=>e.team===0&&e.type==='rocket'); U(20*25);
      return JSON.stringify({flying, radio, rockets:rk.length-before, fromRight, bugs:game.ents.filter(e=>e.team===0&&e.type==='buggy'&&e.hp>0).map(e=>[Math.round(e.x),Math.round(e.y)]), bug0, near:rk.filter(u=>Math.hypot(u.x-L4_SAM[0],u.y-L4_SAM[1])<250).length, secs:Math.round(k/20), only:game.mission.only.includes('rocket'), canTrain:unlocked(0,'rocket')||missingFor(0,'rocket').length>0, skyliftLeft:!game.ents.some(e=>e.type==='airlift'&&e.hp>0)}); })()"""))
    print(r)
    check(r['flying'] and r['fromRight'] and len(r['radio']) == 1, 'the SAM Site down: a Skylift comes in from the right edge and the radio says so (%s)' % r['radio'])
    check(r['rockets'] == 5 and r['near'] == 5, 'it drops 5 Rocket Soldiers where the SAM Site stood (%d s)' % r['secs'])
    check(r['only'] and r['canTrain'], 'and Rocket Soldiers join your Barracks list')
    check(len(r['bugs']) - r['bug0'] == 2 and all(abs(x - 1800) < 200 and abs(y - 480) < 200 for x, y in r['bugs']), 'and 2 Buggies drive in from the right edge to the same spot (%s)' % r['bugs'])
    check(r['skyliftLeft'], 'the Skylift flies off again')
    r = json.loads(pg.evaluate("""(()=>{ const U=n=>{for(let i=0;i<n;i++) update(0.05)}; const M=game.mission;
      const forestTiles=()=>{ let n=0; for(let r=Math.floor(760/TC); r<Math.floor(1360/TC); r++) for(let c=0; c<Math.floor(840/TC); c++) if(terrain[r*TCOLS+c]===T.FOREST) n++; return n; };
      const st=M.stalkers.map(byId); const inForest=st.every(u=>u&&terrainAt(u.x,u.y)===T.FOREST); const f0=forestTiles();
      st[0].hp=0; U(10); const early=!!M.burnOut; st[1].hp=0; U(2);
      const n=(M.burners||[]).length, radio=M.radio.map(x=>x.text).filter(t=>t.includes('torching')).length;
      let k=0, maxFires=0; while(k<20*90 && !(M.burners||[]).every(b=>b.done||!byId(b.id)||byId(b.id).hp<=0)){ U(1); k++; maxFires=Math.max(maxFires,Object.keys(game.fires).length); }
      const hq=hqOf(0); const heading=M.burners.map(b=>byId(b.id)).filter(u=>u&&u.hp>0&&u.order&&u.order.type==='attackmove'&&Math.hypot(u.order.x-hq.x,u.order.y-hq.y)<5).length;
      U(20*30); const f1=forestTiles();
      return JSON.stringify({inForest, early, n, radio, secs:Math.round(k/20), maxFires, heading, f0, f1}); })()"""))
    print(r)
    check(r['inForest'], '2 Stalkers hide in the wood below your base')
    check(not r['early'] and r['n'] == 4 and r['radio'] == 1, 'only when both are dead: 4 Flamethrowers come in from the west, and the radio warns you')
    check(r['maxFires'] >= 8 and r['f1'] < r['f0'] * 0.8, 'they set the wood alight (up to %d tiles burning; forest %d -> %d tiles)' % (r['maxFires'], r['f0'], r['f1']))
    check(r['heading'] >= 1, 'then head for your base (%d, after %d s)' % (r['heading'], r['secs']))
    log = json.loads(pg.evaluate("""(mins=>{ const U=n=>{for(let i=0;i<n;i++) update(0.05)}; const h0=hqOf(0); h0.hp=h0.maxHp=1e9;
      const out={samples:[], near:0, crossed:0, firstNear:null}; let k=0;
      while(game.time < mins*60 && !game.over){ U(20); k++;
        const t1=game.ents.filter(e=>e.team===1&&e.hp>0&&isUnit(e)&&!e.mission);
        const near=t1.filter(u=>Math.hypot(u.x-h0.x,u.y-h0.y)<700).length; if(near && out.firstNear===null) out.firstNear=Math.round(game.time); out.near=Math.max(out.near,near);
        out.crossed=Math.max(out.crossed, t1.filter(u=>u.y<1380).length);
        if(!out.first && (game.ai.wavesSent||0)>=1){ const w=game.ents.filter(e=>e.team===1&&e.hp>0&&e.role==='wave'); out.first={n:w.length, tanks:w.filter(isTank).length}; }
        if(k%60===0){ const c=(game.mission.cliff||[]).map(byId).filter(u=>u&&u.hp>0&&elevAt(u.x,u.y)&&Math.hypot(u.x-u.cliffAt.x,u.y-u.cliffAt.y)<60); (out.cliffN=out.cliffN||[]).push(c.length); }
        out.maxX=Math.max(out.maxX||0, game.ents.filter(e=>e.team===1&&e.hp>0&&e.type==='extractor').length);
        if(k%60===0){ const m={}; for(const e of game.ents) if(e.team===1&&e.hp>0&&!isWallType(e.type)) m[e.type]=(m[e.type]||0)+1; out.samples.push([Math.round(game.time/60), Math.round(game.credits[1]), game.ai.wavesSent||0, m]); } }
      out.cliff=Math.max(...[0].concat(out.cliffN||[])); out.made=game.track.made[1]; out.built=game.track.built?game.track.built[1]:null; out.waves=game.ai.wavesSent||0; out.over=game.over; out.napalm=!!(game.strikes||[]).length || !!(game.napalmAt&&game.napalmAt[1]); return JSON.stringify(out); })(MINS)""".replace('MINS', str(mins))))
    for srow in log['samples']: print('   ', srow)
    print('  made', log['made'], 'built', log['built'])
    print('  waves', log['waves'], 'first near your base at', log['firstNear'], 's; most at once', log['near'], '; most across the river', log['crossed'])
    check(log['built'] and sum(v for k, v in log['built'].items() if k not in ('wall', 'gate')) >= 3, 'the computer builds (%s)' % log['built'])
    check(log['made'] and sum(log['made'].values()) >= 15, 'it trains an army (%d units)' % sum((log['made'] or {}).values()))
    banned = [t for t in ('tech', 'reactor', 'satellite', 'laser') if (log['built'] or {}).get(t)] + [t for t in ('flametank', 'veil', 'settler') if (log['made'] or {}).get(t)]
    check(not banned and not log['napalm'], 'no Tech Centre, Reactor, Satellite Radar, Laser Turret, Flame Tank, Veil or Napalm Strike (your call) %s' % banned)
    check(log['maxX'] <= 3, 'never more than 3 Extractors (most at once: %d, your call)' % log['maxX'])
    check(log.get('first') and log['first']['n'] <= 8 and log['first']['tanks'] == 0, 'its first wave is small: at most 8, no tanks (%s, your call)' % log.get('first'))
    check(log['cliff'] >= 4, 'Rocket Soldiers and Artillery stand on the edge of their plateau over the way in (up to %d of 11 posts manned, your call)' % log['cliff'])
    check(log['waves'] >= 1 and log['crossed'] >= 3, 'its attacks cross the river (%d waves, up to %d across)' % (log['waves'], log['crossed']))
    check(log['firstNear'] is not None, 'and reach your base (first at %s s)' % log['firstNear'])
    if pics:
        pg.evaluate("(()=>{ const u=game.ents.find(e=>e.team===1&&isUnit(e)&&!e.mission&&e.y<1400)||hqOf(1); game.sandbox=true; update(0.05); cam.x=u.x; cam.y=u.y; setZoom(0.9); clampCam(); game.paused=true; })()")
        pg.wait_for_timeout(400); pg.screenshot(path=f'{pics}/v608_legion4_attack.png')
    check(not errs, 'no page errors %s' % errs[:3])
    b.close()
print('PASS' if ok else 'FAIL')
