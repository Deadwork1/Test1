// Settings dialog (v6.02). Opened from the main menu and the pause menu.
// Brings together Sound and Volume (were in the pause menu), Button size and Animations (from Chin's PR #7)
// and the Skirmish speed button (Chin's PR #4, off unless you turn it on). Loaded after game.js and uses its
// globals: SND, saveSound, setSoundVol, sfxUI, speedPref, showSpeedButton, loadSave, clearSave, saveLabel, showContinue.
(function () {
  const $s = id => document.getElementById(id);
  const root = document.documentElement;
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (err) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (err) {} };

  // Button size and animations are applied as soon as the page loads, before you open Settings.
  root.dataset.uiSize = get('mini-rts-uiSize', 'normal') === 'large' ? 'large' : 'normal';
  root.dataset.uiMotion = get('mini-rts-uiMotion', 'on') === 'off' ? 'off' : 'on';

  const dlg = $s('settingsDialog');
  if (!dlg) return;
  let delArmed = false;

  function render() {
    $s('setSound').textContent = SND.on ? 'On' : 'Off';
    $s('setSound').classList.toggle('on', SND.on);
    $s('setVol').value = Math.round(SND.vol * 100);
    $s('setVol').disabled = !SND.on;
    const big = root.dataset.uiSize === 'large';
    $s('setSize').textContent = big ? 'Large' : 'Standard';
    $s('setSize').classList.toggle('on', big);
    const motion = root.dataset.uiMotion !== 'off';
    $s('setMotion').textContent = motion ? 'On' : 'Off';
    $s('setMotion').classList.toggle('on', motion);
    $s('setSpeed').textContent = speedPref ? 'On' : 'Off';
    $s('setSpeed').classList.toggle('on', speedPref);
    const d = loadSave();
    $s('setSaveRow').style.display = d ? '' : 'none';
    if (d) $s('setSaveInfo').textContent = saveLabel(d);
    $s('setSaveDel').textContent = delArmed ? 'Tap again to delete' : 'Delete';
  }

  function open() { delArmed = false; render(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  $s('menuSettings')?.addEventListener('click', open);
  $s('pmSettings')?.addEventListener('click', open);
  $s('setDone').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });   // (tap outside the box closes it)

  $s('setSound').addEventListener('click', () => { SND.on = !SND.on; saveSound(); render(); if (SND.on) sfxUI('select'); });
  $s('setVol').addEventListener('input', () => setSoundVol($s('setVol').value / 100));
  $s('setVol').addEventListener('change', () => sfxUI('select'));
  $s('setSize').addEventListener('click', () => {
    root.dataset.uiSize = root.dataset.uiSize === 'large' ? 'normal' : 'large';
    put('mini-rts-uiSize', root.dataset.uiSize); render();
  });
  $s('setMotion').addEventListener('click', () => {
    root.dataset.uiMotion = root.dataset.uiMotion === 'off' ? 'on' : 'off';
    put('mini-rts-uiMotion', root.dataset.uiMotion); render();
  });
  $s('setSpeed').addEventListener('click', () => {
    speedPref = !speedPref; put('mini-rts-speedbtn', speedPref ? 'on' : 'off');
    showSpeedButton(); render();
  });
  $s('setSaveDel').addEventListener('click', () => {
    if (!delArmed) { delArmed = true; render(); return; }
    delArmed = false; clearSave(); showContinue(); render();
    showToast('Saved game deleted');
  });
})();

// A short message at the bottom of the screen (used for "update downloaded" and "saved game deleted").
function showToast(text, ms = 3500) {
  const t = document.getElementById('toast'); if (!t) return;
  t.textContent = text; t.classList.add('on');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => t.classList.remove('on'), ms);
}
