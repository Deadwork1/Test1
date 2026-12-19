# Mini RTS

A small real-time strategy game inspired by classic 90s RTS games, built step by step. It runs in the browser and installs on a phone as an app (works offline).

**Play it:** https://deadwork1.github.io/Test1/ (GitHub Pages publishes `main`). After a new release, reload once or twice to get it: the game keeps an offline copy on your device.

- **Skirmish**: 1v1 against the computer on the Classic, Large or Huge map or a numbered Random map, with fog of war, terrain, two factions (The Legion and The Ashen), three difficulties, Sandbox and Spectate.
- **Campaign**: Legion missions 1 to 4 (Ashen missions to come).
- **Continue**: a game in progress is saved on the phone.
- **Sunlit graphics** (v6.17): lit ground, shadows in each thing's shape, worn and textured buildings, vehicles and weapons.
- **Sound** made in code, and a **Settings** screen (sound, button size, animations, Skirmish speed button, delete save).

## Documentation
- [docs/gameplay.md](docs/gameplay.md) – the full guide: units, buildings, missions, terrain, the computer player and controls.
- [CHANGELOG.md](CHANGELOG.md) – every release (generated from [patchnotes.js](patchnotes.js), which the game shows as Patch notes).
- [docs/architecture.md](docs/architecture.md) – how the code is laid out, and rules for changing it.
- [AGENTS.md](AGENTS.md) – how to work on this project (people and AI assistants): testing, releases, who decides what.

## Files
- `index.html` – page layout and buttons
- `src/ui/game.css` – page styles
- `game.js` – all game logic (balance numbers are at the top)
- `src/ui/settings.js` – the Settings screen
- `patchnotes.js` – the patch notes shown in the game (add new releases at the top)
- `manifest.webmanifest`, `sw.js`, `icons/` – make it installable and playable offline
- `multiplayer/` – a multiplayer command format with its tests; not used by the game yet
- `tools/` – tests, the simulator and other development tools (see [tools/README.md](tools/README.md))

## Running the tests
Browser tests need Python with Playwright (`pip install playwright`) and Chrome: `python3 tools/run_all_tests.py . results.txt` runs them all, or `python3 tools/tests/test_<name>.py . <port>` runs one. Multiplayer tests: `node --test multiplayer/*.test.cjs`.

## Contributors
- **Deadwork1** – creator: game design, missions, maps and playtesting.
- **ChinITRepo** (Chin) – quality-of-life and phone fixes: keeping a save that fails to load, scrolling and wrapping menus, safe areas, touch handling, canvas resizing (v6.01); the Settings screen, Skirmish speed button, file layout, offline cache fix and multiplayer command format (v6.02). Works from the fork ChinITRepo/Test1.
