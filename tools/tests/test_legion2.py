# v5.79: Legion 2 "Holdout" (the user's design). Legion 1's map; you hold the captured Ashen HQ (your only building), a
# Skylift brings 5 Soldiers, $1,000, only Power Plants, Barracks (Soldiers only) and a Refinery, the whole map in view.
# The Ashen (the user's timings): 2 Rocket Bikes from the west, at the base at about 0:15, 2 boats of 5 Soldiers at 0:35 and 2 Buggies by boat 7 s later (one wave since v5.82),
# Since v6.04 (your call) everything is 20 s later: bikes set off at 0:26 (at the base about 0:35), boats at 0:55 (+7 s), 2:20 and 4:20.
# (at 0:42), 3 more bikes and 3 Buggies at 2:00, and last 2 Light Tanks and 15 Soldiers at 4:00. Each
# landing gathers at the beach's west end and sets off together at its slowest's pace; the Skylift can't be selected. Win by beating every attack; lose if the HQ falls.
# Usage: python3 tests/test_legion2.py <game folder> <port> [picture folder]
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
    def start():
        pg = b.new_page(viewport={'width': 900, 'height': 600}, device_scale_factor=2 if pics else 1); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
        pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion2')"); pg.goto(url); pg.wait_for_timeout(1200)
        brief = pg.evaluate("ui.ovTitle.textContent + ' | ' + ui.ovText.textContent")
        pg.click('#ovBtn'); pg.wait_for_timeout(300)
        pg.evaluate("window.U=n=>{for(let i=0;i<n;i++) update(0.05)}")
        return pg, errs, brief
    pg, errs, brief = start()
    check('Holdout' in brief, 'the briefing: %s' % brief[:90])
    s = json.loads(pg.evaluate("""JSON.stringify({ mine: game.ents.filter(e=>e.team===0&&isBuilding(e)).map(e=>e.type), theirs: game.ents.filter(e=>e.team===1).map(e=>e.type),
      cash: game.credits[0], map: mapChoice, lift: game.ents.filter(e=>e.type==='airlift').map(a=>a.cargo.length),
      can: ['power','barracks','refinery','factory','radar','medbay','tech','wall','gate','mg','soldier','grenadier','rocket','engineer','extractor'].filter(t=>unlocked(0,t)) })"""))
    print(s)
    check(s['mine'] == ['hq'] and not s['theirs'] and s['cash'] == 1000 and s['map'] == 'legion1', 'Legion 1 map, your one building is the HQ, no Ashen on the map yet, $1,000: %s' % s['theirs'])
    check(s['lift'] == [5], 'a Skylift flies in 5 Soldiers')
    check(set(s['can']) <= {'power', 'barracks', 'refinery', 'soldier', 'extractor'} and 'power' in s['can'] and 'barracks' in s['can'] and 'refinery' in s['can'], 'you can build only Power Plants, Barracks and a Refinery: %s' % s['can'])
    pg.evaluate("U(5); game.selected.clear(); game.selected.add(hqOf(0).id); updateHUD()"); pg.wait_for_timeout(200)
    btns = pg.evaluate("[...document.querySelectorAll('#bar button, #panel button, button')].filter(b=>b.offsetParent && /Barracks|Power|Refinery|Factory|Radar|Medbay|Tech|Wall|Gate|Turret|Reactor|Satellite|Helipad|SAM/.test(b.textContent)).map(b=>b.textContent.trim().slice(0,20))")
    check(not any(k in ' '.join(btns) for k in ['Factory', 'Radar', 'Medbay', 'Tech', 'Wall', 'Gate', 'Reactor']), 'the build buttons shown with the HQ selected: %s' % btns)
    if pics: pg.screenshot(path=f'{pics}/legion2_start.png')
    pg.evaluate("game.selected.clear()")
    vis = pg.evaluate("fog[0].vis.reduce((a,b)=>a+b,0) / fog[0].vis.length")
    check(vis > 0.99, 'the whole map is in view (%.0f%%)' % (vis * 100))
    pg.evaluate("U(20*20)")
    o = pg.evaluate("game.mission.obj.map(o=>o.text).join(' | ')")
    check('(0 of 4)' in o, 'at 0:20, before the bikes set off, no attack counts as beaten yet: %s' % o)
    pg.evaluate("U(20*9)")
    early = pg.evaluate("(()=>{ const hq=hqOf(0); return game.ents.filter(e=>e.team===1&&e.type==='bike').map(e=>Math.round(Math.hypot(e.x-hq.x,e.y-hq.y))); })()")
    check(len(early) == 2 and min(early) > 450, 'at 30 s the bikes are still on their way (they set off at 0:26 since v6.04): %s from the HQ' % early)
    rw = json.loads(pg.evaluate("JSON.stringify(game.mission.radio.filter(r=>/bikes coming|Skylift/.test(r.text)).map(r=>[r.at, !!r.shown]))"))
    check(rw == [[1, True], [20, True]], 'the radio: the Skylift at 0:01, the bike warning at 0:20, just before they set off (v6.04): %s' % rw)
    pg.evaluate("U(20*5)")
    t1 =json.loads(pg.evaluate("""(()=>{ const hq=hqOf(0); return JSON.stringify({ soldiers: game.ents.filter(e=>e.team===0&&e.type==='soldier').length,
      foot: game.ents.filter(e=>e.team===1&&e.type==='soldier').map(e=>Math.round(Math.hypot(e.x-hq.x,e.y-hq.y))),
      bikes: game.ents.filter(e=>e.team===1&&e.type==='bike').map(e=>Math.round(Math.hypot(e.x-hq.x,e.y-hq.y))), t: Math.round(game.time) }); })()"""))
    print(t1)
    check(t1['soldiers'] >= 3, 'by 35 s your Soldiers are on the ground and fighting: %s left' % t1['soldiers'])
    check(len(t1['bikes']) == 2 and min(t1['bikes']) < 450, '2 Rocket Bikes are storming the base by about 35 s: %s from the HQ' % t1['bikes'])
    if pics: pg.screenshot(path=f'{pics}/legion2_bikes.png')
    pg.evaluate("U(20*35)")
    t2 = json.loads(pg.evaluate("""JSON.stringify({ boats: (game.boats||[]).length, ashen: game.ents.filter(e=>e.team===1&&isUnit(e)&&e.hp>0).map(e=>e.type), t: Math.round(game.time),
      obj: game.mission.obj.map(o=>o.text) })"""))
    print(t2)
    check(t2['ashen'].count('soldier') >= 8 and t2['ashen'].count('buggy') == 2, 'by 1:10 the boats have brought 10 Soldiers and 2 Buggies: %s' % t2['ashen'])
    g = json.loads(pg.evaluate("JSON.stringify([...new Set(game.ents.filter(e=>e.team===1&&(e.type==='soldier'||e.type==='buggy')&&e.hp>0).map(e=>e.group))])"))
    check(len(g) == 1, 'the 0:55 Soldiers and the 1:02 Buggies are one wave (groups %s)' % g)
    check(any('of 4)' in o for o in t2['obj']), 'the objective counts 4 attacks: %s' % t2['obj'])
    if pics:
        pg.evaluate("cam.x=1560; cam.y=H-250; clampCam()"); pg.screenshot(path=f'{pics}/legion2_boats.png')
    # walk on in time (your side kept alive) and check the waves and the win
    w = json.loads(pg.evaluate("""(()=>{ const hq=hqOf(0); const seen={}; let won=null, closest=1e9, maxBoats=0, bikeBoats=0;
      for(let i=0;i<20*480 && !game.over;i++){ hq.hp=hq.maxHp; update(0.05);
        const bs=(game.boats||[]).filter(B=>!B.gone); maxBoats=Math.max(maxBoats,bs.length);
        for(let a=0;a<bs.length;a++) for(let c=a+1;c<bs.length;c++) closest=Math.min(closest,Math.abs(bs[a].x-bs[c].x));
        for(const B of bs) if(B.cargo.some(id=>{const u=byId(id); return u&&u.type==='bike';})) bikeBoats=Math.max(bikeBoats, bs.filter(B2=>B2.cargo.some(id=>{const u=byId(id); return u&&u.type==='bike';})).length);
        for(const e of game.ents) if(e.team===1&&isUnit(e)&&!seen[e.id]) seen[e.id]=e.type;
        if(game.time>280 && i%20===0) for(const e of game.ents) if(e.team===1&&isUnit(e)&&!e.onBoat&&!e.boarded) e.hp=0; }
      const n={}; for(const t of Object.values(seen)) n[t]=(n[t]||0)+1;
      return JSON.stringify({ over: game.over, t: Math.round(game.time), title: ui.ovTitle.textContent, text: ui.ovText.textContent, all: n, closest, maxBoats, bikeBoats, reinf: game.reinfShown||0, red: (game.boats||[]).length ? game.boats.every(B=>B.team===1) : null }); })()"""))
    print(w)
    check(w['all'].get('light') == 2 and w['all'].get('bike') == 3 and w['all'].get('buggy') == 5 and w['all'].get('soldier') == 25 and len(w['all']) == 4, 'every wave from 0:55 on came (25 Soldiers, 5 Buggies, 3 bikes, 2 Light Tanks; the first 2 bikes are gone by now): %s' % w['all'])
    check(w['maxBoats'] >= 6 and w['closest'] >= 90, 'boats on the water at once never overlap: up to %s at a time, never closer than %s apart' % (w['maxBoats'], w['closest']))
    check(w['reinf'] == 1, '"Reinforcements have arrived" only for your Skylift, never for an Ashen landing (%s times)' % w['reinf'])
    check(w['bikeBoats'] == 3, 'the 2:20 bikes come by boat: %s boats with a bike' % w['bikeBoats'])
    check(w['over'] == 'win' and w['title'] == 'Mission complete', 'beating every attack wins the mission (%s s)' % w['t'])
    check(not errs, 'no page errors %s' % errs[:3])
    pg.close()
    pg, errs, _ = start()
    sel = json.loads(pg.evaluate("""(()=>{ U(20*4); const a=game.ents.find(e=>e.type==='airlift'); game.selected.add(a.id); U(1); const picked=game.selected.has(a.id);
      U(20*12); return JSON.stringify({picked, gone: !game.ents.some(e=>e.type==='airlift'), soldiers: game.ents.filter(e=>e.team===0&&e.type==='soldier').length}); })()"""))
    check(not sel['picked'] and sel['gone'] and sel['soldiers'] >= 3, "the Skylift can't be selected: it drops its Soldiers and flies off by itself (some may fall to the bikes by 0:21): %s" % sel)
    crush = json.loads(pg.evaluate("""(()=>{ const hq=hqOf(0); const x=hq.x-300, y=hq.y+250; const t=spawn('light',1,x,y); t.mission=true; t.role='mission'; t.order={type:'attackmove',x:hq.x,y:hq.y};
      const men=[0,1,2].map(k=>{ const s=spawn('soldier',0,x+70,y-15+k*15); s.passive=true; return s; }); let went=false;
      for(let i=0;i<20*4;i++){ update(0.05); if(t.order&&t.order.type==='crush') went=true; } return JSON.stringify({went, dead: men.filter(s=>s.hp<=0).length}); })()"""))
    check(crush['went'] and crush['dead'] >= 1, 'an Ashen tank in a mission swerves to run over infantry close by: %s' % crush)
    pg.close()
    pg, errs, _ = start()
    tip = json.loads(pg.evaluate("""(()=>{ const hq=hqOf(0); const before=game.mission.radio.length; let s=null;
      for(let r=200;r<500&&!s;r+=25) for(let k=0;k<20;k++){ const a=k*Math.PI/10, x=hq.x+Math.cos(a)*r, y=hq.y+Math.sin(a)*r; if(canPlace(0,'refinery',x,y)){ placeBuilding(0,'refinery',x,y); s=1; break; } }
      U(20*20); return JSON.stringify({placed:!!s, said: game.mission.radio.slice(before).map(r=>r.text)}); })()"""))
    check(tip['placed'] and any('Extractor' in t and 'ore' in t for t in tip['said']), 'once the Refinery is up, the radio says to send the Extractor to the ore: %s' % tip['said'])
    check(any('bikes' in t for t in tip['said']), 'and with the bikes still about, it warns to keep the Extractor back: %s' % tip['said'])
    pg.close()
    pg, errs, _ = start()
    ban = json.loads(pg.evaluate("""(()=>{ showRadio('Command: a long radio message to see where it sits against the other banners.'); reinforcementsArrived();
      const el=document.getElementById('newOpts'); el.classList.add('on'); placeBanner(el, 2200);
      const r=id=>{ const b=document.getElementById(id).getBoundingClientRect(); return {l:b.left,r:b.right,t:b.top,b:b.bottom}; };
      const R={radio:r('radio'),reinf:r('reinf'),newOpts:r('newOpts')}; let clash=[];
      const ks=Object.keys(R); for(let a=0;a<3;a++) for(let c=a+1;c<3;c++){ const A=R[ks[a]],C=R[ks[c]]; if(A.l<C.r&&C.l<A.r&&A.t<C.b&&C.t<A.b) clash.push(ks[a]+'/'+ks[c]); }
      return JSON.stringify({clash, R}); })()"""))
    check(not ban['clash'], 'three banners at once stack without overlapping: %s' % (ban['clash'] or {k: round(v['t']) for k, v in ban['R'].items()}))
    if pics: pg.wait_for_timeout(150); pg.screenshot(path=f'{pics}/legion2_banners.png')
    lost = json.loads(pg.evaluate("(()=>{ U(40); hqOf(0).hp=0; U(10); return JSON.stringify({over: game.over, title: ui.ovTitle.textContent}); })()"))
    check(lost['over'] == 'lose' and lost['title'] == 'Mission failed', 'losing the HQ fails the mission: %s' % lost)
    check(not errs, 'no page errors %s' % errs[:3])
    b.close()
print('PASS' if ok else 'FAILED')
