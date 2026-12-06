# v5.99: sound effects (Web Audio, made in code). Checks: a tap sets up the sound; a fight on screen plays rifle and tank cannon
# sounds and an explosion; the same fight off screen plays nothing; taps play select / move order / attack order; the radio and
# the end of a game play theirs; Sound: Off in the pause menu silences everything and is kept after a reload; scripts driving
# the game (navigator.webdriver) play silently unless they set window.SFX_TEST, so the simulator is unaffected.
# Usage: python3 tests/test_sound.py <game folder> <port>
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
C = "JSON.stringify(SND.count)"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    def start(test=True):
        ctx = b.new_context(viewport={'width': 900, 'height': 600})
        if test: ctx.add_init_script("window.SFX_TEST = true")
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-map','classic'); localStorage.removeItem('mini-rts-campaign'); localStorage.removeItem('mini-rts-save')")
        pg.goto(url); pg.wait_for_timeout(900); pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(500)
        pg.evaluate("window.U=n=>{for(let i=0;i<n;i++) update(0.05)}")
        return ctx, pg, errs
    ctx, pg, errs = start()
    st = pg.evaluate("actx ? actx.state : null")
    check(st == 'running', 'the first tap sets up the sound (%s)' % st)
    # a fight in the middle of the screen
    pg.evaluate("""(()=>{ SND.count={}; const x=cam.x, y=cam.y; window.mine=[spawn('soldier',0,x-40,y), spawn('soldier',0,x-40,y+20), spawn('light',0,x-60,y+40)];
      window.theirs=[spawn('soldier',1,x+50,y), spawn('buggy',1,x+60,y+30)]; for (const e of theirs) e.hp = Math.min(e.hp, 30); })()""")
    for _ in range(12): pg.evaluate("U(10)"); pg.wait_for_timeout(60)
    c = json.loads(pg.evaluate(C)); print(c)
    check(c.get('rifle', 0) > 0, 'Soldiers firing on screen: rifle shots (%d)' % c.get('rifle', 0))
    check(c.get('cannon', 0) > 0, 'a Light Tank firing: tank cannon B (%d)' % c.get('cannon', 0))
    check(c.get('boomS', 0) + c.get('boomL', 0) > 0, 'a Buggy destroyed: an explosion')
    # the same fight far off screen (your units there so you can see it)
    pg.evaluate("""(()=>{ for (const e of [...mine, ...theirs]) e.hp = 0; U(2); SND.count={}; const x = cam.x > W/2 ? 200 : W-200, y = cam.y > HT/2 ? 200 : HT-200;
      spawn('soldier',0,x-40,y); spawn('light',0,x-60,y+30); const t=spawn('buggy',1,x+60,y); t.hp=30; spawn('soldier',1,x+50,y+20); })()""")
    for _ in range(10): pg.evaluate("U(10)"); pg.wait_for_timeout(60)
    c = json.loads(pg.evaluate(C)); print(c)
    check(not any(k in c for k in ('rifle', 'cannon', 'boomS', 'boomL')), 'the same fight far off screen: nothing heard (%s)' % c)
    # taps
    r = json.loads(pg.evaluate("""(()=>{ SND.count={}; const x=cam.x, y=cam.y; const s=spawn('soldier',0,x,y); updateFog(); actx.currentTime;
      handleTap(s.x, s.y); const a=SND.count.select||0; handleTap(x+120, y+60); const o=SND.count.order||0;
      const foe=spawn('soldier',1,x+150,y); updateFog(); sLast.attack=-99; handleTap(foe.x, foe.y); const k=SND.count.attack||0;
      showRadio('Command: test.'); return JSON.stringify({a,o,k,radio:SND.count.radio||0}); })()"""))
    check(r['a'] == 1, 'tapping your Soldier: Select B (%s)' % r)
    check(r['o'] == 1, 'tapping the ground with it selected: Move order B')
    check(r['k'] == 1, 'tapping an enemy: the attack order beep')
    check(r['radio'] == 1, 'a radio message: the crackle')
    # v6.03 (your picks): Medbay healing, own sounds for infantry and vehicles when trained, crushed infantry
    r = json.loads(pg.evaluate("""(()=>{ SND.count={}; const x=cam.x, y=cam.y;
      const m=spawn('medbay',0,x,y+90); m.built=true; m.progress=1; m.hp=m.maxHp; const s=spawn('soldier',0,m.x,m.y); s.hp=10; s.order=null; updateFog(); U(4);
      const heal=SND.count.heal||0; U(20); const again=SND.count.heal||0;
      const bar=spawn('barracks',0,x-220,y-60); bar.built=true; bar.progress=1; const f=spawn('factory',0,x+220,y-60); f.built=true; f.progress=1; game.credits[0]=9999;
      produce(bar,'soldier'); produce(f,'buggy'); U(20*12);
      return JSON.stringify({heal, again, inf:SND.count.readyInf||0, veh:SND.count.readyVeh||0, old:SND.count.ready||0}); })()"""))
    check(r['heal'] == 1 and r['again'] == 1, 'a hurt Soldier on your Medbay: one healing shimmer, not repeated while it heals (%s)' % r)
    check(r['inf'] == 1 and r['veh'] == 1 and r['old'] == 0, 'a Soldier trained: marching steps; a Buggy: an engine rev (%s)' % r)
    pg.wait_for_timeout(300)
    r = json.loads(pg.evaluate("""(()=>{ SND.count={}; const x=cam.x, y=cam.y+170;
      const t=spawn('light',0,x,y); const v=spawn('soldier',1,x+2,y); updateFog(); t.cx=t.x-6; t.cy=t.y; crush(t);   // (a tank rolling over a Soldier)
      return JSON.stringify({crush:SND.count.crush||0, dead:v.hp<=0, crushed: game.effects.some(f=>f.text==='Crushed!')}); })()"""))
    check(r['dead'] and r['crush'] >= 1, 'a Light Tank rolls over an enemy Soldier on screen: the crunch (%s)' % r)
    # Sound: Off in Settings, opened from the pause menu (since v6.02)
    pg.click('#btnPause'); pg.wait_for_timeout(100); pg.click('#pmSettings'); pg.wait_for_timeout(100); pg.click('#setSound'); pg.wait_for_timeout(100)
    m = json.loads(pg.evaluate("JSON.stringify({on:SND.on, txt:document.getElementById('setSound').textContent, saved:localStorage.getItem('mini-rts-sound')})"))
    check(not m['on'] and m['txt'] == 'Off' and '"on":false' in (m['saved'] or ''), 'Settings turns sound off and keeps it (%s)' % m)
    pg.click('#setDone'); pg.click('#pmResume'); pg.wait_for_timeout(100)
    pg.evaluate("SND.count={}; const s=spawn('soldier',0,cam.x,cam.y); spawn('soldier',1,cam.x+60,cam.y); U(60); showRadio('x')")
    c = json.loads(pg.evaluate(C)); check(c == {}, 'with sound off, nothing plays (%s)' % c)
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#menuSettings'); pg.wait_for_timeout(100)
    m = json.loads(pg.evaluate("JSON.stringify({on:SND.on, txt:document.getElementById('setSound').textContent})"))
    check(not m['on'] and m['txt'] == 'Off', 'still off after a reload, and Settings shows it (%s)' % m)
    pg.click('#setDone')
    pg.evaluate("SND.on=true; saveSound()")
    check(not errs, 'no page errors %s' % errs[:2])
    ctx.close()
    # a script without SFX_TEST (the simulator, the other tests): silent
    ctx, pg, errs = start(test=False)
    pg.evaluate("U(100)")
    st = pg.evaluate("JSON.stringify({ctx: actx ? actx.state : null, n: Object.keys(SND.count).length})")
    check(json.loads(st) == {'ctx': None, 'n': 0}, 'scripts driving the game play silently (%s)' % st)
    pg.evaluate("endGame(true)"); check(not errs, 'no page errors %s' % errs[:2])
    ctx.close(); b.close()
print('PASS' if ok else 'FAIL')
