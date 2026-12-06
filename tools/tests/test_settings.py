# v6.02: the Settings screen (main menu and pause menu). Sound, Button size, Animations, the Skirmish speed button (off unless
# turned on; never in missions; spectating always has it) and Delete saved game; all kept after a reload. Reduced motion.
# Usage: python3 tests/test_settings.py <game folder> <port>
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
SPEED = "{shown: $('btnSpeed').style.display !== 'none', txt: $('btnSpeed').textContent, s: specSpeed}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    url = f'http://127.0.0.1:{sys.argv[2]}/index.html'
    pg.goto(url); pg.evaluate("localStorage.clear()"); pg.goto(url); pg.wait_for_timeout(900)
    # 1. defaults
    d = J(pg, "{size: document.documentElement.dataset.uiSize, motion: document.documentElement.dataset.uiMotion, speed: speedPref}")
    check(d == {'size': 'normal', 'motion': 'on', 'speed': False}, 'defaults: standard buttons, animations on, speed button off (%s)' % d)
    pg.click('#menuSettings'); pg.wait_for_timeout(150)
    d = J(pg, "{open: $('settingsDialog').open, save: $('setSaveRow').style.display, speed: $('setSpeed').textContent}")
    check(d['open'] and d['save'] == 'none' and d['speed'] == 'Off', 'Settings opens from the main menu; no saved game row with nothing saved (%s)' % d)
    pg.click('#setDone'); check(not pg.evaluate("$('settingsDialog').open"), 'Done closes it')
    # 2. a skirmish with the speed button off: no speed button, always 1x
    pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(200)
    s = J(pg, SPEED); check(not s['shown'] and s['s'] == 1, 'skirmish, speed button off: hidden (%s)' % s)
    # 3. turn it on from the pause menu: it appears straight away and works
    pg.click('#btnPause'); pg.click('#pmSettings'); pg.wait_for_timeout(100)
    check(pg.evaluate("$('settingsDialog').open && game.paused"), 'Settings opens from the pause menu and the game stays paused')
    pg.click('#setSpeed'); pg.click('#setDone'); pg.click('#pmResume'); pg.wait_for_timeout(100)
    s = J(pg, SPEED); check(s['shown'] and s['txt'] == 'Speed 1×', 'speed button on: shown in the skirmish (%s)' % s)
    pg.click('#btnSpeed'); s = J(pg, SPEED); check(s['s'] == 2 and s['txt'] == 'Speed 2×', 'tapping it goes to 2× (%s)' % s)
    t0 = pg.evaluate("game.time"); pg.evaluate("frame(performance.now())")
    # 4. turning it off again drops back to 1x
    pg.click('#btnPause'); pg.click('#pmSettings'); pg.click('#setSpeed'); pg.click('#setDone'); pg.click('#pmResume')
    s = J(pg, SPEED); check(not s['shown'] and s['s'] == 1, 'turned off mid-game: hidden and back to 1× (%s)' % s)
    pg.click('#btnPause'); pg.click('#pmSettings'); pg.click('#setSpeed'); pg.click('#setDone')
    # 5. size and animations, kept after a reload and applied before Settings is opened
    pg.click('#pmSettings'); pg.click('#setSize'); pg.click('#setMotion')
    h = pg.evaluate("parseFloat(getComputedStyle($('setDone')).minHeight)")
    check(h >= 48, 'Large buttons: at least 48 px tall (%s)' % h)
    pg.click('#setDone')
    pg.goto(url); pg.wait_for_timeout(900)
    d = J(pg, "{size: document.documentElement.dataset.uiSize, motion: document.documentElement.dataset.uiMotion, speed: speedPref, anim: getComputedStyle($('mainMenu')).animationName}")
    check(d['size'] == 'large' and d['motion'] == 'off' and d['speed'] and d['anim'] == 'none', 'after a reload: Large, animations off (menu still), speed on (%s)' % d)
    # 6. never in missions, even with the setting on
    pg.evaluate("localStorage.setItem('mini-rts-campaign','legion3')"); pg.goto(url); pg.wait_for_timeout(1000)
    pg.click('#ovBtn'); pg.wait_for_timeout(200)
    s = J(pg, SPEED); m = pg.evaluate("!!game.mission")
    check(m and not s['shown'] and s['s'] == 1, 'a mission: no speed button even when it is on (%s)' % s)
    # 7. Delete saved game: the row shows the save; one tap asks, the second deletes it
    pg.evaluate("for (let i=0;i<60;i++) update(0.05); saveGameNow()"); pg.evaluate("setPaused(true)"); pg.click('#pmSettings'); pg.wait_for_timeout(100)
    d = J(pg, "{row: $('setSaveRow').style.display, info: $('setSaveInfo').textContent}")
    check(d['row'] == '' and d['info'].startswith('Mission 3'), 'with a saved game, Settings shows it (%s)' % d)
    pg.click('#setSaveDel')
    d = J(pg, "{has: !!loadSave(), txt: $('setSaveDel').textContent}")
    check(d['has'] and d['txt'] == 'Tap again to delete', 'one tap only asks (%s)' % d)
    pg.click('#setSaveDel')
    d = J(pg, "{has: !!loadSave(), row: $('setSaveRow').style.display, toast: $('toast').classList.contains('on') && $('toast').textContent}")
    check(not d['has'] and d['row'] == 'none' and d['toast'] == 'Saved game deleted', 'the second tap deletes it and says so (%s)' % d)
    pg.click('#setDone')
    # 8. sound and volume
    pg.click('#pmSettings'); pg.fill('#setVol', '30'); pg.click('#setSound'); pg.click('#setDone')
    d = J(pg, "JSON.parse(localStorage.getItem('mini-rts-sound'))")
    check(d == {'on': False, 'vol': 0.3}, 'sound off and volume 30%% kept (%s)' % d)
    # 9. a skirmish save made at 4x restores at 1x when the speed button is off (spectated games keep their speed)
    pg.evaluate("localStorage.setItem('mini-rts-speedbtn','off'); localStorage.removeItem('mini-rts-campaign')"); pg.goto(url); pg.wait_for_timeout(900)
    pg.click('#menuSkirmish'); pg.click('#ovBtn'); pg.wait_for_timeout(200)
    pg.evaluate("for (let i=0;i<100;i++) update(0.05); specSpeed = 4; saveGameNow()"); pg.goto(url); pg.wait_for_timeout(900); pg.click('#menuContinue'); pg.wait_for_timeout(200)
    s = J(pg, SPEED); check(not s['shown'] and s['s'] == 1, 'Continue with the speed button off: 1× (%s)' % s)
    check(not errs, 'no page errors %s' % errs[:2])
    ctx.close()
    # 10. the phone's Reduce motion: menus and the flashing banners are still, even with Animations on
    ctx = b.new_context(reduced_motion='reduce'); pg = ctx.new_page(); pg.goto(url); pg.evaluate("localStorage.clear()"); pg.goto(url); pg.wait_for_timeout(900)
    d = J(pg, "{motion: document.documentElement.dataset.uiMotion, menu: getComputedStyle($('mainMenu')).animationName}")
    pg.evaluate("$('newOpts').classList.add('on')"); a = pg.evaluate("getComputedStyle($('newOpts')).animationName")
    check(d['motion'] == 'on' and d['menu'] == 'none' and a == 'calm', 'Reduce motion: still menu, calm banner (%s, %s)' % (d, a))
    ctx.close()
    ctx = b.new_context(); pg = ctx.new_page(); pg.goto(url); pg.evaluate("localStorage.clear()"); pg.goto(url); pg.wait_for_timeout(900)
    pg.evaluate("$('newOpts').classList.add('on')"); a = pg.evaluate("[getComputedStyle($('mainMenu')).animationName, getComputedStyle($('newOpts')).animationName]")
    check(a[0] == 'menu-enter' and a[1] not in ('none', 'calm'), 'without it: the menu slides in and the banner flashes as before (%s)' % a)
    ctx.close(); b.close()
print('PASS' if ok else 'FAIL')
