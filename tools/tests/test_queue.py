# v6.03 (your calls): your Barracks, War Factory and Refinery queue without limit (a Helipad still one helicopter); unit
# buttons show how many are queued (e.g. "Soldier $100 ×3"); Remove takes out the last one queued, and the money already
# paid for it (only the one in training is paid for) all comes back. The computer keeps its old limits.
# Usage: python3 tests/test_queue.py <game folder> <port>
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
J = lambda pg, js: json.loads(pg.evaluate("JSON.stringify(" + js + ")"))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 844, 'height': 390}, service_workers='block') if False else b.new_context(service_workers='block', viewport={'width': 844, 'height': 390}).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.clear(); localStorage.setItem('mini-rts-faction','legion')"); pg.goto(url); pg.wait_for_timeout(800)
    pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(200)
    pg.evaluate("""(()=>{ runAI=()=>{}; deploy(game.ents.find(e=>e.team===0&&e.type==='settler')); for(let i=0;i<80;i++) update(0.05);
      const hq=hqOf(0); for (const [t,dx] of [['power',-160],['barracks',150]]) { const e=spawn(t,0,hq.x+dx,hq.y-20); e.built=true; e.progress=1; }
      bldDirty=true; game.credits[0]=5000; window.bar=game.ents.find(e=>e.team===0&&e.type==='barracks');
      game.selected=new Set([bar.id]); })()""")
    pg.wait_for_timeout(300)
    # 1. queue 12 Soldiers by tapping
    for i in range(12): pg.click('#produceBtns button[data-unit="soldier"]')
    pg.wait_for_timeout(200)
    d = J(pg, "{q: bar.queue, n: bar.qTypes.length, label: document.querySelector('#produceBtns button[data-unit=\"soldier\"]').textContent, dis: document.querySelector('#produceBtns button[data-unit=\"soldier\"]').disabled, rm: document.querySelector('#produceBtns button[data-remove]').style.display}")
    check(d['q'] == 12 and d['n'] == 12 and not d['dis'], 'your Barracks queues 12 Soldiers (was 5 at most) (%s)' % d)
    check(d['label'].endswith('×12') and d['rm'] == '', 'the button shows ×12 and Remove is showing (%s)' % d)
    # 2. Remove takes the last one out, costing nothing (it hadn't started)
    d = J(pg, "(() => { const cr = game.credits[0]; document.querySelector('#produceBtns button[data-remove]').click(); return {q: bar.queue, same: game.credits[0] === cr}; })()")
    check(d['q'] == 11 and d['same'], 'Remove: 11 left, money unchanged (nothing paid for the last) (%s)' % d)
    # 3. a mixed queue: Remove takes the last one queued
    pg.click('#produceBtns button[data-unit="grenadier"]'); pg.click('#produceBtns button[data-remove]')
    check(J(pg, "bar.qTypes.filter(t=>t==='grenadier').length") == 0, 'Remove takes the last queued (the Grenadier)')
    # 4. down to the one in training, half paid: removing it gives all of that back
    pg.evaluate("for (let i=0;i<10;i++) unqueue(bar)")
    pg.evaluate("for (let i=0;i<20;i++) update(0.05)")
    d, e = J(pg, "(() => { const d = {q: bar.queue, paid: bar.qPaid, cr: game.credits[0]}; document.querySelector('#produceBtns button[data-remove]').click(); return [d, {q: bar.queue, paid: bar.qPaid, t: bar.trainT, cr: game.credits[0]}]; })()")
    pg.wait_for_timeout(150); e['rm'] = pg.evaluate("document.querySelector('#produceBtns button[data-remove]').style.display")
    check(d['q'] == 1 and d['paid'] > 0 and e['q'] == 0 and abs(e['cr'] - (d['cr'] + d['paid'])) < 0.01 and e['paid'] == 0 and e['t'] == 0,
          'the Soldier in training (paid $%.0f) removed: all of it back (%s -> %s)' % (d['paid'], d, e))
    check(e['rm'] == 'none', 'with nothing queued, Remove hides')
    # 5. War Factory too; Helipad still one
    pg.evaluate("""(()=>{ const hq=hqOf(0); const f=spawn('factory',0,hq.x+20,hq.y+170); f.built=true; f.progress=1; window.fac=f; const h=spawn('helipad',0,hq.x-150,hq.y+170); h.built=true; h.progress=1; window.pad=h; bldDirty=true; })()""")
    n = pg.evaluate("let n=0; for (let i=0;i<8;i++) n += produce(fac,'buggy') ? 1 : 0; n")
    h = pg.evaluate("let n=0; for (let i=0;i<3;i++) n += produce(pad,'heli') ? 1 : 0; n")
    check(n == 8 and h == 1, 'War Factory queues 8 Buggies (was 3); a Helipad still only 1 helicopter (%d, %d)' % (n, h))
    # 6. the computer keeps the old limits
    r = pg.evaluate("""(()=>{ const hq=START[1]; const e=spawn('barracks',1,hq.x+150,hq.y); e.built=true; e.progress=1; const f=spawn('factory',1,hq.x-150,hq.y); f.built=true; f.progress=1;
      let a=0, c=0; for (let i=0;i<9;i++) { a += produce(e,'soldier')?1:0; c += produce(f,'buggy')?1:0; } return [a,c]; })()""")
    check(r == [5, 3], 'the computer: still 5 at a Barracks and 3 at a War Factory (%s)' % r)
    # 7. queued units still come out one after another
    pg.evaluate("bar.queue=0; bar.qTypes=[]; for (let i=0;i<7;i++) produce(bar,'soldier'); game.credits[0]=5000")
    before = pg.evaluate("game.ents.filter(e=>e.team===0&&e.type==='soldier').length")
    pg.evaluate("for (let i=0;i<20*60;i++) { game.credits[0]=5000; update(0.05); }")
    after = pg.evaluate("game.ents.filter(e=>e.team===0&&e.type==='soldier').length")
    check(after - before == 7 and pg.evaluate("bar.queue") == 0, 'a queue of 7 all trains (%d new Soldiers)' % (after - before))
    check(not errs, 'no page errors %s' % errs[:2])
    b.close()
print('PASS' if ok else 'FAIL')
