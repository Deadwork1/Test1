# v5.76: the campaign. A Campaign button lists the missions (Legion 1 playable, the rest locked); picking one reloads with
# its briefing. Legion 1 "Beachhead" (the user's drawing): a one-sided map, mountains you wind round; five boats at the
# bottom right (2 with a Buggy, then 3 with 5 Soldiers); no HQ for you; the Ashen base (HQ, 2 Power Plants, Barracks,
# Refinery, 2 Buggies) builds nothing and only trains Soldiers; take their HQ. Saves pictures if given a folder.
# Usage: python3 tests/test_campaign.py <game folder> <port> [picture folder]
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
    pg = b.new_page(viewport={'width': 900, 'height': 600}, device_scale_factor=2); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.removeItem('mini-rts-campaign'); localStorage.removeItem('mini-rts-campaign-done'); localStorage.setItem('mini-rts-map','classic'); localStorage.setItem('mini-rts-sandbox','on')")
    pg.goto(url); pg.wait_for_timeout(1200)
    first = pg.evaluate("JSON.stringify({main:[...document.querySelectorAll('#mainMenu button')].filter(b=>b.offsetParent).map(b=>b.textContent), startShown:!!document.getElementById('ovBtn').offsetParent, mapShown:!!document.getElementById('mapRow').offsetParent})")
    first = json.loads(first); print(first)
    check(first['main'] == ['Campaign', 'Skirmish', 'Settings', 'Patch notes'] and not first['startShown'] and not first['mapShown'], 'opening the game shows the main menu: Campaign, Skirmish, Settings, Patch notes (nothing else; Settings since v6.02)')
    if pics: pg.screenshot(path=f'{pics}/menu_main.png')
    pg.click('#menuSkirmish'); pg.wait_for_timeout(150)
    sk = json.loads(pg.evaluate("JSON.stringify({title:ui.ovTitle.textContent, shown:['mapRow','diffRow','factionRow','sandboxRow','ovBtn','ovBack'].filter(id=>!!document.getElementById(id).offsetParent)})"))
    check(sk['title'] == 'Skirmish' and len(sk['shown']) == 6, 'Skirmish has the map, difficulty, faction and Sandbox choices, Start and Back: %s' % sk)
    if pics: pg.screenshot(path=f'{pics}/menu_skirmish.png')
    pg.click('#ovBack'); pg.click('#ovNotes'); pg.wait_for_timeout(150)
    check(pg.evaluate("document.getElementById('notes').style.display") == 'flex', 'Patch notes opens the patch notes'); pg.click('#notesClose')
    pg.click('#menuCampaign'); pg.wait_for_timeout(150)
    sides = pg.evaluate("[...document.querySelectorAll('#campSides button')].map(b=>b.textContent.trim())")
    pg.click('#campSides button[data-side="ashen"]'); ash = pg.evaluate("[...document.querySelectorAll('#campMissions button')].map(b=>({t:b.textContent, off:b.disabled}))")
    pg.click('#campSides button[data-side="legion"]'); lst = pg.evaluate("[...document.querySelectorAll('#campMissions button')].map(b=>({t:b.textContent, off:b.disabled}))")
    print(sides, ash, lst)
    check(sides == ['The Legion', 'The Ashen'], 'Campaign asks which side: %s' % sides)
    check(lst[0]['t'].startswith('Legion 1') and not lst[0]['off'] and lst[1]['t'].startswith('Legion 2') and not lst[1]['off'] and all(x['off'] for x in ash), 'the Legion: Legion 1 and Legion 2 to play (since v5.79); the Ashen: coming soon')
    if pics: pg.screenshot(path=f'{pics}/campaign_list.png')
    with pg.expect_navigation(): pg.click('#campMissions button[data-id="legion1"]')
    pg.wait_for_timeout(1200)
    m = pg.evaluate("JSON.stringify({title:ui.ovTitle.textContent, btn:ui.ovBtn.textContent, map:mapChoice, hidden:['mapRow','diffRow','factionRow','sandboxRow'].every(id=>document.getElementById(id).style.display==='none'), leave:document.getElementById('ovLeave').style.display!=='none', diff:difficulty, sandbox})")
    m = json.loads(m); print(m)
    check('Beachhead' in m['title'] and m['btn'] == 'Start mission' and m['hidden'] and m['leave'], 'the mission opens on its briefing: Start mission and Leave campaign, not the skirmish settings')
    check(m['map'] == 'legion1' and m['diff'] == 'mission' and not m['sandbox'], 'it plays on its own map, on Easy, Sandbox off')
    if pics: pg.screenshot(path=f'{pics}/campaign_briefing.png')
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None, pg.click('#ovBtn'))
    r = json.loads(pg.evaluate("""(()=>{ const U=n=>{for(let i=0;i<n;i++) update(0.05)}; const out={};
      out.start={settlers:game.ents.filter(e=>e.type==='settler').length, myHq:!!hqOf(0), ashen:game.ents.filter(e=>e.team===1&&e.hp>0).map(e=>e.type).sort(), objectives:game.mission.obj.map(o=>o.text)};
      // the map: one-sided, no river or island, the ridges from the drawing
      const rock=(x,y)=>terrainAt(x,y)===T.ROCK; out.map={W, H, solo:!!MAP.solo, water:[...terrain.slice(0,(H/TC)*TCOLS)].filter(t=>t===T.WATER).length,
        ridges:[rock(1000,1840), rock(300,1170), rock(1490,700), rock(900,400)], gaps:[!rock(250,1930), !rock(1700,800), !rock(250,700)]};
      const hq=hqOf(1); out.hqInCup=hq.x>520 && hq.x<1480 && hq.y>440 && hq.y<1300;
      out.buggies=game.ents.filter(e=>e.team===1&&e.type==='buggy').map(e=>[Math.round(e.x),Math.round(e.y)]);
      out.posted=game.ents.filter(e=>e.team===1&&e.mission&&e.type==='soldier').map(e=>[Math.round(e.x),Math.round(e.y)]);
      const raiders=game.mission.raiders.map(byId); const r0=raiders.map(u=>Math.hypot(u.x-START[0].x,u.y-START[0].y)); const boatLog=[]; const logB=()=>{ for(const B of game.boats||[]){ if(!B.logged){ B.logged=true; boatLog.push({t:+game.time.toFixed(1), x:Math.round(B.x), units:B.cargo.map(byId).map(u=>u.type)}); } } };
      while(game.time<6){ U(1); logB(); } out.raid={closer:raiders.every((u,i)=>u.hp<=0||Math.hypot(u.x-START[0].x,u.y-START[0].y)<r0[i]-150), orders:raiders.filter(u=>u.order&&u.order.type==='attackmove').length};
      out.postsStill=game.ents.filter(e=>e.team===1&&e.mission&&!game.mission.raiders.includes(e.id)).every(e=>!e.order);
      let k=0; while(game.time<9.5){ U(1); k++; logB(); }
      out.boats=boatLog; out.radio=game.mission.lastRadio;
      k=0; while(k<20*30 && game.boats.length){ U(1); k++; }
      out.landed=game.ents.filter(e=>e.team===0&&isUnit(e)).map(e=>e.type).sort();
      // a path to the Ashen base exists, and it winds: send a Soldier and time it
      const sol=game.ents.find(e=>e.team===0&&e.type==='soldier'); const x0=sol.x, y0=sol.y; const tgt={x:300,y:800}; sol.hp=sol.maxHp=1e9; sol.passive=true; sol.order={type:'move',x:tgt.x,y:tgt.y}; let walked=0, px=sol.x, py=sol.y;
      k=0; while(k<20*240 && sol.order){ U(1); k++; walked+=Math.hypot(sol.x-px,sol.y-py); px=sol.x; py=sol.y; }
      out.path={arrived:Math.hypot(sol.x-tgt.x,sol.y-tgt.y)<80, secs:Math.round(k/20), walked:Math.round(walked), straight:Math.round(Math.hypot(tgt.x-x0,tgt.y-y0))};
      k=0; while(game.time<75){ U(1); } out.engineers=game.ents.filter(e=>e.team===0&&e.type==='engineer').length; out.engRadio=game.mission.radio.some(r=>r.shown&&/Engineers/.test(r.text));
      updateHUD(); out.money={mine:game.credits[0], chipHidden:ui.credits.style.display==='none'};
      out.ashenArmy=game.ents.filter(e=>e.team===1&&isCombat(e)).map(e=>e.type).sort(); out.ashenBuilt=game.ents.filter(e=>e.team===1&&isBuilding(e)&&!isTurretType(e.type)&&e.type!=='sam').length; out.cannons=game.ents.filter(e=>e.type==='cannon').map(e=>[Math.round(e.x),Math.round(e.y)]);
      out.ashenMade=game.track.made[1];
      return JSON.stringify(out); })()"""))
    print(json.dumps(r))
    st = r['start']
    bg = r['buggies']; near = lambda p, q, d: abs(p[0] - q[0]) + abs(p[1] - q[1]) < d
    check(len(bg) == 3 and any(near(b, (480, 1852), 150) for b in bg) and any(near(b, (1595, 1490), 120) for b in bg) and any(near(b, (1150, 660), 220) for b in bg), 'Ashen Buggies: one by the beach Cannon, one with the right-hand corridor pair, one at home: %s' % bg)
    check(len(r['posted']) == 13, '13 Ashen Soldiers are posted at the start (your red dots, one more in each group since v5.78): %s' % r['posted'])
    check(r['raid']['closer'] and r['raid']['orders'] == 4 and r['postsStill'], 'the 4 on the western beach head for your landing within seconds; the other 9 stay at their posts')
    check(st['settlers'] == 0 and not st['myHq'], 'no Settler or HQ for you')
    check([x for x in st['ashen'] if x != 'soldier'] == ['barracks', 'buggy', 'buggy', 'buggy', 'cannon', 'cannon', 'extractor', 'hq', 'power', 'power', 'refinery', 'sam', 'sam', 'sam'], 'the Ashen base: HQ, 2 Power Plants, Barracks, Refinery (with its Extractor), 3 Buggies, 2 Cannon Turrets out on the way, and 3 SAM Sites (v5.87): %s' % st['ashen'])
    check(st['objectives'] == ["Capture the Ashen Headquarters with an Engineer (don't destroy it)", "Destroy the 3 SAM Sites so our Skylift can fly in (0 of 3)"], 'the objectives: capture the Ashen base, and destroy the 3 SAM Sites (v5.87)')
    mp = r['map']
    check(mp['solo'] and mp['water'] == 0 and all(mp['ridges']) and all(mp['gaps']) and r['hqInCup'], 'the drawn map: no river, the 4 ridges, the gaps, the Ashen HQ inside the cup (%s)' % mp)
    bt = r['boats']
    bug = [x for x in bt if x['units'] == ['buggy']]; inf = [x for x in bt if x['units'] == ['soldier'] * 5]
    check(len(bug) == 2 and len(inf) == 3 and abs(inf[0]['t'] - bug[0]['t'] - 4) < 0.2 and all(x['x'] > 1250 for x in bt), '5 boats at the bottom right: 2 with a Buggy, then 4 s later 3 with 5 Soldiers: %s' % [(x['t'], x['x'], x['units'][0]) for x in bt])
    check(r['landed'][:2] == ['buggy'] * 2 and 12 <= r['landed'].count('soldier') <= 15, 'they land: 2 Buggies and 15 Soldiers (some may already be fighting the beach raiders): %s' % r['landed'])
    check(r['radio'] and 'mountains' in r['radio'], 'a radio message gives the order (%s)' % r['radio'])
    pa = r['path']
    check(pa['arrived'] and pa['walked'] > pa['straight'] * 1.8, 'there is a way to the entrance of the Ashen cup, and it winds round the mountains: walked %d vs %d straight (%d s)' % (pa['walked'], pa['straight'], pa['secs']))
    check(r['engineers'] == 2 and r['engRadio'], 'a minute in, a boat brings 2 Engineers, with a radio message to capture the HQ')
    check(r['money']['mine'] == 0 and r['money']['chipHidden'], 'no income in the mission, and no money counter (%s)' % r['money'])
    check(r['ashenBuilt'] == 5 and set(r['ashenMade']) <= {'soldier', 'extractor'} and 1 <= r['ashenMade'].get('soldier', 0) <= 4, 'the Ashen build nothing new and only train Soldiers, one every 30 s (v5.97): %s, army %s' % (r['ashenMade'], r['ashenArmy']))
    if pics:
        pg.evaluate("(()=>{ const h=hqOf(1); game.sandbox=true; for(let i=0;i<3;i++) update(0.05); cam.x=h.x; cam.y=h.y+60; setZoom(1.1); clampCam(); game.paused=true; })()")
        pg.wait_for_timeout(400); pg.screenshot(path=f'{pics}/campaign_ashen.png')
        pg.evaluate("(()=>{ cam.x=W/2; cam.y=HT/2; setZoom(0.1); clampCam(); })()")
        pg.wait_for_timeout(400); pg.screenshot(path=f'{pics}/campaign_map.png')
        pg.evaluate("(()=>{ game.sandbox=false; game.paused=false; })()")
    cap = json.loads(pg.evaluate("""(()=>{ game.paused=false; const h=hqOf(1); const en=game.ents.find(e=>e.team===0&&e.type==='engineer'); for(const e of game.ents) if(e.team===1&&isCombat(e)) e.hp=0;
      en.x=h.x-h.size/2-30; en.y=h.y; en.order={type:'capture',target:h.id}; let k=0; while(k<20*30&&!game.over&&h.team!==0){ update(0.05); k++; } for(let i=0;i<40;i++) update(0.05);
      const overAfterCapture=game.over; for(const id of game.mission.sams) { const sm=byId(id); if(sm) sm.hp=0; } k=0; while(k<20*5&&!game.over){ update(0.05); k++; }
      return JSON.stringify({over:game.over, overAfterCapture, text:ui.ovText.textContent, mine:h.team===0}); })()"""))
    print(cap)
    check(cap['mine'] and not cap['overAfterCapture'], 'capturing the Ashen HQ alone does not end it while the SAM Sites stand (v5.87)')
    check(cap['over'] == 'win' and 'captured' in cap['text'], 'with the HQ captured and the 3 SAM Sites destroyed, the mission is won (%s)' % cap['text'])
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None, pg.click('#ovBtn'))
    # destroying the Ashen HQ fails the mission (it must be captured)
    w = json.loads(pg.evaluate("""(()=>{ game.paused=false; const h=game.ents.find(e=>e.id===game.mission.hq); for(let i=0;i<50&&h.hp>0;i++) hurt(h, 500, 'light', 0); for(let i=0;i<4;i++) update(0.05);
      return JSON.stringify({over:game.over, title:ui.ovTitle.textContent, text:ui.ovText.textContent}); })()"""))
    print(w)
    check(w['over'] == 'lose' and 'destroyed' in w['text'], 'destroying the Ashen HQ fails the mission: "%s"' % w['text'])
    # losing both Engineers fails it too
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None, pg.click('#ovBtn'))
    w = json.loads(pg.evaluate("""(()=>{ for(const e of game.ents) if(e.team===0&&e.type==='engineer') e.hp=0; game.reinf=[]; for(let i=0;i<20*14 && !game.over;i++) update(0.05);
      return JSON.stringify({over:game.over, text:ui.ovText.textContent}); })()"""))
    print(w)
    check(w['over'] == 'lose' and 'Engineers' in w['text'], 'losing both Engineers fails the mission: "%s"' % w['text'])
    # losing the landing force fails it
    (pg.click('#menuSkirmish') if pg.is_visible('#menuSkirmish') else None, pg.click('#ovBtn'))
    l = json.loads(pg.evaluate("""(()=>{ const U=n=>{for(let i=0;i<n;i++) update(0.05)}; let k=0; while(k<20*90 && (game.boats||[]).length+ (game.reinf||[]).length){ U(1); k++; } U(20*4);
      for(const e of game.ents) if(e.team===0&&isUnit(e)) e.hp=0; U(20*3); return JSON.stringify({over:game.over, title:ui.ovTitle.textContent}); })()"""))
    check(l['over'] == 'lose' and l['title'] == 'Mission failed', 'losing the whole landing force fails the mission (%s)' % l)
    with pg.expect_navigation(): pg.click('#ovLeave')
    pg.wait_for_timeout(1000)
    back = pg.evaluate("JSON.stringify({c:localStorage.getItem('mini-rts-campaign'), map:mapChoice, btn:ui.ovBtn.textContent})")
    check(json.loads(back)['c'] is None and pg.evaluate('menuScreen') == 'main', 'Leave campaign goes back to the main menu (%s)' % back)
    check(not errs, 'no page errors %s' % errs[:3])
    pg.evaluate("localStorage.removeItem('mini-rts-sandbox')")
    b.close()
print('PASS' if ok else 'FAIL')
