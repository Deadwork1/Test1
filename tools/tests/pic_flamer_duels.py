# Flamethrower matchups (v6.05 check): Ashen Flamethrowers against Legion infantry on open ground, each fight repeated, the
# Flamethrowers walking in and the others standing their ground (both fire at will). Prints who won, survivors and time.
# Usage: python3 tests/pic_flamer_duels.py <game folder> <port> [repeats]
import sys, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[2])), functools.partial(Q, directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
reps = int(sys.argv[3]) if len(sys.argv) > 3 else 6
FIGHTS = [('2 Flamethrowers vs 4 Soldiers (bunched)', 2, [('soldier', 4)], 12),
          ('2 Flamethrowers vs 3 Grenadiers', 2, [('grenadier', 3)], 12),
          ('2 Flamethrowers vs 2 Rocket Soldiers', 2, [('rocket', 2)], 12),
          ('1 Flamethrower vs 1 Sniper', 1, [('sniper', 1)], 12),
          ('3 Flamethrowers vs 6 Soldiers (bunched)', 3, [('soldier', 6)], 12)]
JS = """(([nf, foes, gap]) => {
  runAI = () => {}; game.ai0 = null; for (const e of game.ents) if (isUnit(e) && e.type !== 'settler') e.hp = 0; update(0.05);
  const x = W / 2, y = HT / 2; let p = null;
  for (let r = 0; r < 60 && !p; r++) for (let a = 0; a < 12 && !p; a++) { const cx = x + Math.cos(a) * r * 30, cy = y + Math.sin(a) * r * 30; let ok = true;
    for (let dx = -200; dx <= 200 && ok; dx += 25) for (let dy = -60; dy <= 60 && ok; dy += 20) if (!walkable(terrainAt(cx + dx, cy + dy)) || terrainAt(cx + dx, cy + dy) === T.FOREST) ok = false; if (ok) p = { x: cx, y: cy }; }
  const fl = [], en = [];
  for (let i = 0; i < nf; i++) { const u = spawn('flamer', 1, p.x - 160, p.y + (i - (nf - 1) / 2) * 22); fl.push(u); }
  let k = 0; for (const [t, n] of foes) for (let i = 0; i < n; i++, k++) { const u = spawn(t, 0, p.x + 40 + (k % 2) * 14, p.y + (Math.floor(k / 2) - 1) * 14); u.order = null; en.push(u); }
  for (const u of fl) u.order = { type: 'attackmove', x: p.x + 60, y: p.y };
  let t = 0; while (t < 60 && fl.some(u => u.hp > 0) && en.some(u => u.hp > 0)) { for (const u of fl) if (u.hp > 0 && !u.order) u.order = { type: 'attackmove', x: p.x + 60, y: p.y }; update(0.05); t += 0.05; }
  return JSON.stringify({ f: fl.filter(u => u.hp > 0).length, e: en.filter(u => u.hp > 0).length, t: Math.round(t * 10) / 10 }); })"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_context(service_workers='block').new_page(); url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.setItem('mini-rts-map','large'); localStorage.setItem('mini-rts-faction','legion')"); pg.goto(url); pg.wait_for_timeout(800)
    pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(300)
    price = pg.evaluate("COST.flamer")
    print('Flamethrower $%d, splash %s' % (price, pg.evaluate("STATS.flamer.flameSplash || 18")))
    for name, nf, foes, gap in FIGHTS:
        res = [json.loads(pg.evaluate(JS + "(%s)" % json.dumps([nf, foes, gap]))) for _ in range(reps)]
        wins = sum(1 for r in res if r['f'] > 0 and r['e'] == 0)
        print('  %-42s Flamethrowers win %d of %d; Flamethrowers left %.1f of %d, enemies left %.1f; %.1f s' % (name, wins, reps,
              sum(r['f'] for r in res) / reps, nf, sum(r['e'] for r in res) / reps, sum(r['t'] for r in res) / reps))
    b.close()
