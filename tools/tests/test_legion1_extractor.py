# v6.16 (your call): on Legion 1 the Ashen Extractor no longer drives at infantry shooting it to run them over (a friend's two
# tries lost 5 Soldiers to it). Starts the real mission, puts a Soldier next to the Ashen Extractor shooting it, and checks the
# Extractor never chases; then the same with the mission id changed (control), where it should still chase.
# Usage: python3 tools/tests/test_legion1_extractor.py <game folder> <port>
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
JS = r'''(id) => { if (id) game.mission.id = id;
  const ext = game.ents.find(e => e.team === 1 && e.type === 'extractor' && e.hp > 0);
  if (!ext) return { err: 'no Ashen Extractor' };
  // let it get out to its ore first, away from the Refinery
  for (let i = 0; i < 20 * 15; i++) update(0.05);
  let spot = null;
  for (let r = 90; r <= 160 && !spot; r += 10) for (let a = 0; a < 16 && !spot; a++) { const x = ext.x + Math.cos(a / 16 * 2 * Math.PI) * r, y = ext.y + Math.sin(a / 16 * 2 * Math.PI) * r; if (walkable(terrainAt(x, y), true) && terrainAt(x, y) !== T.FOREST) spot = { x, y }; }
  if (!spot) return { err: 'no open spot by the Extractor' };
  const sol = spawn('soldier', 0, spot.x, spot.y); sol.maxHp = sol.hp = 1e6;   // (lives through the Ashen guards long enough)
  for (const e of game.ents) if (e.team === 1 && isUnit(e) && e !== ext) e.passive = true;
  let chased = false, maxAway = 0; const x0 = ext.x, y0 = ext.y;
  for (let i = 0; i < 20 * 10; i++) {
    fog[1].vis.fill(1); fog[0].vis.fill(1);
    sol.order = { type: 'attack', target: ext.id };
    update(0.05);
    if (ext.order && ext.order.type === 'runover') chased = true;
    maxAway = Math.max(maxAway, Math.hypot(ext.x - x0, ext.y - y0));
  }
  return { chased, extractorShot: ext.hp < ext.maxHp, extractorHp: Math.round(ext.hp), drove: Math.round(maxAway), order: ext.order && ext.order.type };
}'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def run(id):
        pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
        pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-campaign','legion1')"); pg.goto(url); pg.wait_for_timeout(1200)
        pg.click('#ovBtn'); pg.wait_for_timeout(300)
        pg.evaluate("window.draw=()=>{}")
        r = pg.evaluate(JS, id); pg.close(); return r, errs
    r, errs = run(None)
    print('Legion 1:', json.dumps(r))
    check('err' not in r and r['extractorShot'], 'the Soldier is shooting the Ashen Extractor')
    check('err' not in r and not r['chased'], 'on Legion 1 the Extractor does not chase the Soldier')
    check(not errs, 'no page errors %s' % errs[:2])
    r, errs = run('legion1-control')
    print('control (mission id changed):', json.dumps(r))
    check('err' not in r and r['chased'], 'elsewhere it still chases (control)')
    check(not errs, 'no page errors %s' % errs[:2])
    b.close()
srv.shutdown()
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
