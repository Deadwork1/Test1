# v6.06: a Barracks, War Factory or Helipad captured from the other faction makes that faction's units too, while you hold
# it, in its design and your colours; tech still comes from your own buildings; the computer gets the same.
# Usage: python3 tests/test_capture_units.py <game folder> <port> [picture folder]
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
def page(b, mine):
    pg = b.new_context(service_workers='block', viewport={'width': 900, 'height': 600}, device_scale_factor=2).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate(f"localStorage.setItem('mini-rts-map','large'); localStorage.setItem('mini-rts-difficulty','hard'); localStorage.setItem('mini-rts-faction','{mine}'); localStorage.removeItem('mini-rts-campaign'); localStorage.setItem('mini-rts-sandbox','1')")
    pg.goto(url); pg.wait_for_timeout(1200); pg.click('#menuSkirmish'); pg.click('#ovBtn')
    pg.evaluate("""(()=>{ for(const t of [0,1]) deploy(game.ents.find(e=>e.team===t&&e.type==='settler')); window.U=n=>{for(let i=0;i<n;i++) update(0.05)}; U(5);
      for(const t of [0,1]){ const h=hqOf(t); h.hp=h.maxHp=1e9; }
      // open ground near my HQ for the test buildings
      window.site=(dx,dy,sz)=>{ const h=hqOf(0); for(let r=0;r<40;r++) for(let a=0;a<16;a++){ const x=h.x+dx+Math.cos(a)*r*30, y=h.y+dy+Math.sin(a)*r*30; if(siteIsFree(x,y,sz)) return {x,y}; } };
      window.put=(type,team,style,dx,dy)=>{ const p=site(dx,dy,STATS[type].size); const b=spawn(type,team,p.x,p.y); b.built=true; b.progress=1; b.hp=b.maxHp; if(style) b.style=style; return b; };
    })()""")
    return pg, errs
def shown(pg, bid):
    return pg.evaluate("""(id=>{ game.selected=new Set([id]); updateHUD(); updateHUD();
      return [...document.querySelectorAll('#produceBtns button[data-unit]')].filter(x=>x.style.display!=='none').map(x=>x.dataset.unit); })""" + "(%d)" % bid)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    # you play the Legion and capture Ashen buildings
    pg, errs = page(b, 'legion')
    ids = json.loads(pg.evaluate("""(()=>{ put('power',0,null,-260,0);
      const myB=put('barracks',0,null,-260,160), ab=put('barracks',1,null,260,160), af=put('factory',1,null,260,-160), myF=put('factory',0,null,-260,-160);
      captureBuilding(ab,0); captureBuilding(af,0); U(2);
      return JSON.stringify({myB:myB.id, ab:ab.id, af:af.id, myF:myF.id, abStyle:ab.style, afStyle:af.style}); })()"""))
    check(ids['abStyle'] == 'ashen' and ids['afStyle'] == 'ashen', 'the captured Barracks and War Factory keep their Ashen design')
    sb, sf, mb = shown(pg, ids['ab']), shown(pg, ids['af']), shown(pg, ids['myB'])
    check('flamer' in sb and 'soldier' in sb and 'rocket' in sb and 'engineer' in sb, 'captured Ashen Barracks: the Ashen list, Flamethrower included %s' % sb)
    check('grenadier' not in sb and 'sniper' not in sb, 'but none of your Legion infantry (Grenadier, Sniper) there')
    check('stalker' not in sb, 'but no Stalker (only at the ruined jungle Barracks)')
    check('flamer' not in mb, 'your own Barracks still has no Flamethrower %s' % mb)
    check('bike' in sf and 'light' in sf and 'flametank' not in sf and 'veil' not in sf, 'captured Ashen War Factory: Rocket Bike and Light Tank; Flame Tank and Veil wait for your own Tech Centre %s' % sf)
    check('bulwark' not in sf and 'heavy' not in sf and 'mrl' not in sf, 'and no Legion vehicles there (Bulwark, Heavy Tank, Rocket Launcher)')
    mf = shown(pg, ids['myF'])
    check('bulwark' in mf and 'bike' not in mf, 'your own War Factory keeps the Legion list %s' % mf)
    r = json.loads(pg.evaluate("""(()=>{ const ab=byId(%d), af=byId(%d), myB=byId(%d);
      const own=produce(myB,'flamer'), here=produce(ab,'flamer'), lt=produce(af,'light');
      put('radar',0,null,-420,160); U(1); const helipadOk=unlocked(0,'sam'), napalm=unlocked(0,'napalm');
      let k=0; while(k<20*30 && !(game.ents.some(e=>e.team===0&&e.type==='flamer') && game.ents.some(e=>e.team===0&&e.type==='light'))){ U(1); k++; }
      const fl=game.ents.find(e=>e.team===0&&e.type==='flamer'), t=game.ents.find(e=>e.team===0&&e.type==='light');
      put('tech',0,null,-420,0); U(2); const ft=unlocked(0,'flametank');
      return JSON.stringify({own, here, lt, helipadOk, napalm, fl:!!fl, flStyle:fl&&fl.style, tStyle:t&&t.style, ft}); })()""" % (ids['ab'], ids['af'], ids['myB'])))
    check(not r['own'] and r['here'], 'a Flamethrower trains at the captured Barracks, not at yours')
    check(r['fl'], 'and comes out yours')
    check(r['tStyle'] == 'ashen', 'a Light Tank from the captured War Factory has the Ashen design (%s)' % r['tStyle'])
    check(not r['helipadOk'] and not r['napalm'], "you still can't build their buildings (SAM Site) or call their strike")
    check(r['ft'] and 'flametank' in shown(pg, ids['af']), 'with your own Tech Centre the Flame Tank appears there')
    if pics:
        pg.evaluate("""(()=>{ const ab=byId(%d); for(const e of game.ents) if(e.team===0&&(e.type==='flamer'||e.type==='light')){ e.x=ab.x-30+(e.type==='light'?60:0); e.y=ab.y+ab.size/2+30; e.order=null; }
          game.selected=new Set([ab.id]); cam.x=ab.x; cam.y=ab.y+20; setZoom(1.8); clampCam(); U(1); game.paused=true; document.querySelectorAll('.on').forEach(x=>x.classList.remove('on')); })()""" % ids['ab'])
        pg.wait_for_timeout(500); pg.screenshot(path=f'{pics}/v606_captured_barracks.png')
    r = json.loads(pg.evaluate("""(()=>{ const ab=byId(%d); game.paused=false; ab.hp=0; U(2); return JSON.stringify({u:unlocked(0,'flamer')}); })()""" % ids['ab']))
    check(not r['u'], 'once the captured Barracks is gone, so is the Flamethrower')
    check(not errs, 'no page errors (Legion) %s' % errs[:3]); pg.context.close()
    # you play the Ashen and capture a Legion Helipad
    pg, errs = page(b, 'ashen')
    r = json.loads(pg.evaluate("""(()=>{ put('factory',0,null,-260,-160); const hp=put('helipad',1,null,260,0); captureBuilding(hp,0); U(2);
      const ok=produce(hp,'heli'); let k=0; while(k<20*40 && !game.ents.some(e=>e.team===0&&e.type==='heli')){ U(1); k++; }
      return JSON.stringify({ok, heli:game.ents.some(e=>e.team===0&&e.type==='heli'), pad:unlocked(0,'helipad')}); })()"""))
    check(r['ok'] and r['heli'], 'Ashen: a captured Legion Helipad gives you an Attack Helicopter')
    check(not r['pad'], "but you still can't build Helipads yourself")
    check(not errs, 'no page errors (Ashen) %s' % errs[:3]); pg.context.close()
    # the computer (Ashen) holds a Legion Barracks it captured from you
    pg, errs = page(b, 'legion')
    r = json.loads(pg.evaluate("""(()=>{ const h1=hqOf(1); const near=(t,dx,dy)=>{ for(let r=0;r<40;r++) for(let a=0;a<16;a++){ const x=h1.x+dx+Math.cos(a)*r*30,y=h1.y+dy+Math.sin(a)*r*30; if(siteIsFree(x,y,STATS[t].size)){ const b=spawn(t,1,x,y); b.built=true; b.progress=1; b.hp=b.maxHp; return b; } } };
      near('power',-200,0); const lb=near('barracks',0,200); lb.style='legion'; const own=near('barracks',200,0);
      const okHere=produce(lb,'sniper'), okOwn=produce(own,'sniper'); lb.queue=0; lb.qTypes=[]; lb.qPaid=0;
      game.sandbox=false; let k=0; while(k<20*360){ if(game.credits[1]<20000) game.credits[1]=20000; U(1); k++; }
      return JSON.stringify({okHere, okOwn, snipers:game.track.made[1].sniper||0, gren:game.track.made[1].grenadier||0}); })()"""))
    check(r['okHere'] and not r['okOwn'], 'the computer can train a Sniper at a Legion Barracks it holds, not at its own')
    check(r['snipers'] + r['gren'] >= 1, 'and it does (%d Snipers, %d Grenadiers in 6 min)' % (r['snipers'], r['gren']))
    check(not errs, 'no page errors (computer) %s' % errs[:3])
    b.close()
print('PASS' if ok else 'FAIL')
