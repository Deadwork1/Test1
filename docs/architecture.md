# Architecture

How Mini RTS is put together today, and the rules for changing it. Based on Chin's (ChinITRepo) architecture notes in PR #6, brought up to date with the code as it is at v6.02, and checked again at v6.10 (10 Dec 2026).

## What loads, in order

`index.html` loads these classic scripts (not modules), in this order. Later files use the globals of earlier ones.

| File | What it does |
|---|---|
| `src/ui/game.css` | All page styles (moved out of index.html in v6.02). Button size and animation settings work through `html[data-ui-size]` and `html[data-ui-motion]`, and `prefers-reduced-motion`. |
| `patchnotes.js` | `PATCH_NOTES`, newest first. Shown in the game; `CHANGELOG.md` is generated from it. |
| `game.js` | Everything else, about 9,300 lines sharing global state: balance numbers (top of file), maps and terrain, units and buildings, combat, pathfinding, the computer player, missions, sound (Web Audio, made in code), drawing, input, menus, saving (`mini-rts-save`). |
| `src/ui/settings.js` | The Settings dialog and `showToast()`. Uses game.js globals (`SND`, `speedPref`, `showSpeedButton`, `loadSave`, ...). |
| inline script in index.html | Load-error fallback and service worker registration (reloads on a new version only when no game is running; otherwise shows a toast). |

`sw.js` precaches the files above. Its `VERSION` (`mini-rts-vNNN`) goes up by one with every release, and on activate it deletes only old `mini-rts-` caches. Fetches go to the network first and fall back to the cache when offline.

`multiplayer/` (protocol.js and tests) is not loaded by the game. It is a first, transport-independent command format for a future multiplayer mode.

## Things stored on the phone (localStorage)

Saved game `mini-rts-save`; sound `mini-rts-sound`; settings `mini-rts-uiSize`, `mini-rts-uiMotion`, `mini-rts-speedbtn`; menu picks (`mini-rts-map`, `-rsize`, `-seed`, `-difficulty`, `-faction`, `-sandbox`, `-minimap`); campaign progress `mini-rts-campaign` and `mini-rts-campaign-done`; the objectives box folded or not, `mini-rts-obj-min` (v6.07). Never rename or reshape these without reading old values too: players would lose saves, progress or settings.

## Rules for changing the code

1. Behaviour first: a refactor must not change gameplay, balance, missions or saves. Run the tests before and after.
2. Keep script order and globals working. Don't turn game.js into ES modules in one go; move small, self-contained pieces (like settings.js) and check what they depend on.
3. Every file the page loads must be in `sw.js` FILES, or offline play breaks.
4. Phones first: test portrait and landscape at phone sizes, touch and mouse.
5. A possible later shape (from PR #6, targets only, nothing exists yet): `src/core`, `src/simulation`, `src/ai`, `src/maps`, `src/render`, `src/ui`, `src/persistence`. Moving to another engine (such as Godot) needs a clear technical reason and the owner's approval first.

## Tests

- `tools/tests/test_*.py`: Playwright browser tests, each run as `python3 tools/tests/test_X.py <game folder> <port>`. `tools/run_all_tests.py` runs them all in parallel and writes a summary.
- `tools/sim/`: the headless simulator for balance runs (only when asked).
- `node --test multiplayer/*.test.cjs`: multiplayer protocol tests.
- `node tools/gen_changelog.js . --check`: CHANGELOG.md matches patchnotes.js.

Sound is silent under automation (`navigator.webdriver`) unless a test sets `window.SFX_TEST`.
