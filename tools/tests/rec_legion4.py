# A recorded play-through of Legion 4's two scripted moments: the SAM Site (and the Skylift that comes after it) and the
# Stalkers in the wood (and the Flamethrowers that burn it). Your units are given orders by the script; the dull stretches
# in between are skipped (a caption says so), the moments themselves play at normal speed.
# Usage: python3 tests/rec_legion4.py <game folder> <port> <out.mp4>
import sys, os, glob, shutil, subprocess, tempfile, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2])), functools.partial(Q, directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
out = sys.argv[3]; vids = tempfile.mkdtemp()
HELP = """(()=>{
  window.U = n => { for (let i = 0; i < n; i++) update(0.05); };
  const c = document.createElement('div'); c.id = 'cap';
  c.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:50;background:rgba(0,0,0,.78);color:#fff;font:600 20px system-ui;padding:9px 18px;border-radius:10px;max-width:80vw;text-align:center;pointer-events:none';
  document.body.appendChild(c);
  window.cap = t => { c.textContent = t; c.style.display = t ? '' : 'none'; };
  window.follow = null;
  setInterval(() => { const f = window.follow && window.follow(); if (f) { cam.x += (f.x - cam.x) * 0.15; cam.y += (f.y - cam.y) * 0.15; clampCam(); } }, 30);
  window.army = () => game.ents.filter(e => e.team === 0 && e.hp > 0 && isUnit(e) && e.type !== 'settler' && e.type !== 'engineer' && !e.boarded);
  window.mid = l => l.length ? { x: l.reduce((a, e) => a + e.x, 0) / l.length, y: l.reduce((a, e) => a + e.y, 0) / l.length } : null;
})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(service_workers='block', viewport={'width': 1280, 'height': 720})
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    # frames straight from the browser (its screencast), each saved with its time, stitched together by ffmpeg at the end
    cdp = ctx.new_cdp_session(pg); frames = []
    def on_frame(ev):
        import base64
        fn = os.path.join(vids, '%06d.jpg' % len(frames)); open(fn, 'wb').write(base64.b64decode(ev['data']))
        frames.append((fn, ev['metadata']['timestamp']))
        try: cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']})
        except Exception: pass
    cdp.on('Page.screencastFrame', on_frame)
    cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 80, 'maxWidth': 1280, 'maxHeight': 720, 'everyNthFrame': 2})
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.removeItem('mini-rts-campaign'); localStorage.setItem('mini-rts-obj-min','1')"); pg.goto(url); pg.wait_for_timeout(700)
    pg.click('#menuCampaign'); pg.wait_for_timeout(150); pg.click('#campSides button[data-side="legion"]')
    with pg.expect_navigation(): pg.click('#campMissions button[data-id="legion4"]')
    pg.wait_for_timeout(700); pg.click('#ovBtn'); pg.wait_for_timeout(200)
    pg.evaluate(HELP)
    log = lambda: print(pg.evaluate("JSON.stringify({t:Math.round(game.time), army:army().length, over:game.over})"))
    # 1. the opening fight in your corner
    pg.evaluate("(()=>{ cap('Legion 4: a Sniper and 5 Soldiers go in first, against 10 Ashen Soldiers in the corner'); for (const u of army()) u.order = { type: 'attackmove', x: 450, y: 300 }; follow = () => mid(army()); })()")
    pg.wait_for_timeout(9000); log()
    # skip: finish the fight, set up
    pg.evaluate("(()=>{ cap('Skipping ahead: finishing off the corner'); })()"); pg.wait_for_timeout(1000)
    pg.evaluate("""(()=>{ let k = 0; while (k < 20 * 60 && game.mission.foes.map(byId).some(u => u && u.hp > 0)) { for (const u of army()) if (!u.order) { const f = game.mission.foes.map(byId).find(v => v && v.hp > 0); if (f) u.order = { type: 'attack', target: f.id }; } U(1); k++; }
      U(2); cam.x = 250; cam.y = 220; follow = null; })()""")
    pg.evaluate("cap('Corner clear: the Settler and 2 Light Tanks drive in')")
    pg.wait_for_timeout(5000)
    pg.evaluate("""(()=>{ const s = game.ents.find(e => e.team === 0 && e.type === 'settler'); if (s) { s.order = null; deploy(s); } })()""")
    pg.wait_for_timeout(2500); log()
    # 2. the SAM Site
    pg.evaluate("(()=>{ cap('Skipping ahead: the army marches on the SAM Site in the north-east'); const s = byId(game.mission.sam); for (const u of army()) u.order = { type: 'attackmove', x: s.x - 40, y: s.y + 40 }; })()"); pg.wait_for_timeout(1200)
    pg.evaluate("""(()=>{ const s = byId(game.mission.sam); let k = 0; while (k < 20 * 90 && !army().some(u => Math.hypot(u.x - s.x, u.y - s.y) < 420)) { U(1); k++; } follow = () => { const s = byId(game.mission.sam); return s && s.hp > 0 ? { x: (s.x + mid(army()).x) / 2, y: (s.y + mid(army()).y) / 2 } : null; }; cam.x = s.x - 150; cam.y = s.y + 100; })()""")
    pg.evaluate("cap('The SAM Site and its guards: 4 Flamethrowers and a Buggy')")
    for i in range(40):   # real time: the fight for the SAM Site (the units are told to hit the SAM once the guards are down)
        done = pg.evaluate("""(()=>{ const s = byId(game.mission.sam); if (!s || s.hp <= 0) return true; const g = game.ents.filter(e => e.team === 1 && e.mission && e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) < 400 && isUnit(e));
          for (const u of army()) if (!u.order || (u.order.type === 'attackmove' && !g.length)) u.order = g.length ? { type: 'attackmove', x: s.x, y: s.y } : { type: 'attack', target: s.id }; return false; })()""")
        if done: break
        pg.wait_for_timeout(1000)
    if not pg.evaluate("game.mission.samDown"):
        pg.evaluate("cap('Skipping ahead: finishing off the SAM Site')"); pg.wait_for_timeout(1000)
        pg.evaluate("""(()=>{ const s = byId(game.mission.sam); let k = 0; while (k < 20 * 60 && s.hp > 0) { for (const u of army()) u.order = { type: 'attack', target: s.id }; U(1); k++; } U(2); })()""")
    log()
    pg.evaluate("(()=>{ cap('SAM Site down: a Skylift drops 5 Rocket Soldiers where it stood, and 2 Buggies drive in from the east'); follow = () => { const a = game.ents.find(e => e.type === 'airlift' && e.hp > 0); return a ? { x: a.x + 60, y: a.y + 30 } : null; }; const a = game.ents.find(e => e.type === 'airlift'); if (a) { cam.x = a.x + 200; cam.y = a.y; } })()")
    pg.wait_for_timeout(9000); log()
    # 3. the Stalkers in the wood
    pg.evaluate("(()=>{ cap('Skipping ahead: the army goes into the wood south of the base'); follow = null; const st = game.mission.stalkers.map(byId).find(u => u && u.hp > 0); for (const u of army()) u.order = { type: 'attackmove', x: st.x, y: st.y }; })()"); pg.wait_for_timeout(1200)
    pg.evaluate("""(()=>{ let k = 0; const st = () => game.mission.stalkers.map(byId).filter(u => u && u.hp > 0);
      while (k < 20 * 120 && st().length && !army().some(u => st().some(s => Math.hypot(u.x - s.x, u.y - s.y) < 200))) { for (const u of army()) if (!u.order && st().length) u.order = { type: 'attackmove', x: st()[0].x, y: st()[0].y }; U(1); k++; }
      follow = () => { const l = st(); return l.length ? mid(l) : null; }; const l = st(); if (l.length) { cam.x = l[0].x; cam.y = l[0].y; } })()""")
    # (from here the fog is lifted for the camera, so you can see the Stalkers and the fire; in a real game you only see what your units see)
    pg.evaluate("game.mission.reveal = true; cap('Two Stalkers are hiding in the trees (fog lifted for the camera)')")
    for i in range(12):
        done = pg.evaluate("""(()=>{ const l = game.mission.stalkers.map(byId).filter(u => u && u.hp > 0); if (!l.length) return true;
          for (const u of army()) if (!u.order || u.order.type !== 'attack') { const s = l.reduce((a, v) => Math.hypot(v.x - u.x, v.y - u.y) < Math.hypot(a.x - u.x, a.y - u.y) ? v : a); u.order = hiddenFrom(s, 0) ? { type: 'move', x: s.x, y: s.y } : { type: 'attack', target: s.id }; } return false; })()""")
        if done: break
        pg.wait_for_timeout(1000)
    if not pg.evaluate("game.mission.burnOut"):
        pg.evaluate("cap('Skipping ahead: finishing off the Stalkers')"); pg.wait_for_timeout(1000)
        pg.evaluate("""(()=>{ let k = 0; const l = () => game.mission.stalkers.map(byId).filter(u => u && u.hp > 0); while (k < 20 * 90 && l().length) { const s = l()[0]; if (k % 20 === 0) for (const u of army()) u.order = hiddenFrom(s, 0) ? { type: 'move', x: s.x, y: s.y } : { type: 'attack', target: s.id }; U(1); k++; } U(2); })()""")
    log()
    pg.evaluate("(()=>{ cap('Both Stalkers dead: Ashen Flamethrowers come in from the west and torch the wood'); cam.x = 200; cam.y = 1050; follow = () => { const l = (game.mission.burners || []).map(b => byId(b.id)).filter(u => u && u.hp > 0); return l.length ? mid(l) : null; }; })()")
    pg.wait_for_timeout(16000)
    pg.evaluate("cap('The wood burns out for good, and the Flamethrowers head for your base')")
    pg.wait_for_timeout(8000); log()
    pg.evaluate("cap('')"); pg.wait_for_timeout(500)
    print('errors', errs[:3])
    cdp.send('Page.stopScreencast'); ctx.close(); b.close()
# each frame lasts until the next one (a skipped stretch shows as its caption held for a moment, at most 1.5 s)
lst = os.path.join(vids, 'list.txt')
with open(lst, 'w') as f:
    for i, (fn, t) in enumerate(frames):
        d = (frames[i + 1][1] - t) if i + 1 < len(frames) else 0.5
        f.write("file '%s'\nduration %.3f\n" % (fn, max(0.01, min(d, 1.5))))
    f.write("file '%s'\n" % frames[-1][0])
print(len(frames), 'frames')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', 'fps=30,scale=1280:720', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'medium', '-movflags', '+faststart', out], check=True)
shutil.rmtree(vids, ignore_errors=True)
print('wrote', out, os.path.getsize(out) // 1024, 'KB')
