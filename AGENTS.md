# Working on Mini RTS

For anyone changing this project: people and AI coding assistants. Read [docs/architecture.md](docs/architecture.md) for how the code is laid out.

## Who decides what
- **Deadwork1 owns the game's design**: gameplay, faction balance, units, missions, maps, campaign and how things look and sound. Changes to these happen only when he asks for them.
- **Contributors** (such as Chin, ChinITRepo) send quality-of-life, phone, accessibility, tooling and code-health work as pull requests. A contribution never overrides a design decision. Where it touches one (for example a new gameplay option), it is brought in switched off or asked about first.
- Ask before big design choices. Do one step at a time.

## Before you change anything
- Read the files you are changing. game.js is large and shares global state; search for every use of a name before changing it.
- On a fresh machine, the browser tests need the Python `playwright` package: `pip install playwright`. Don't run `playwright install`; tests use the Chrome at `/usr/bin/google-chrome` with `--no-sandbox`.
- Run the tests that cover what you are touching, before and after (`python3 tools/tests/test_X.py . <port>`). Run everything with `python3 tools/run_all_tests.py . results.txt` for bigger changes, and compare with a run on the code before your change: some tests are slow or depend on timing.
- Never report a test as passed unless you ran it and it passed. Some tests are flaky (listed in docs/architecture.md); rerun a failure, and compare with the code before your change, before blaming or excusing it.
- Test runs re-save pictures in tools/out; put back the ones you didn't mean to change (`git checkout tools/out/<file>`) before committing.
- Balance simulations (tools/sim) only when asked.

## Every release
1. Add an entry at the top of `patchnotes.js` (version goes up by 0.01; plain words, written for players).
2. Run `node tools/gen_changelog.js` to rebuild CHANGELOG.md. Never edit CHANGELOG.md by hand, and never rewrite old patch notes.
3. Bump `VERSION` in `sw.js` by one (`mini-rts-vNNN`). Add any new file the page loads to `FILES`.
4. Update docs/gameplay.md (and README.md if the headline features change).
5. Show a picture of anything new that can be seen.
6. Update the project summary doc and the balance sheet, if you have access to them.

## Things that must keep working
- **Saves, campaign progress and settings** on players' phones (localStorage keys in docs/architecture.md). Read old data safely; never delete a save just because it fails to load.
- **Phones**: portrait and landscape, small screens (360 px wide), notches (safe areas), touch and mouse. No sideways page scroll. Buttons at least about 40 px.
- **Offline play** through sw.js. Only `mini-rts-` caches are ever deleted.
- **Reduced motion**: respect `prefers-reduced-motion` and the Animations setting.
- Sound stays silent under automation (`navigator.webdriver`) so tests and the simulator are unaffected.

## Safe refactoring
- Change behaviour or structure, not both at once.
- Move code out of game.js only in small, self-contained pieces with their dependencies checked, keeping script order. No engine change (Godot or others) without a clear technical reason and the owner's approval.
- Keep pull requests small and separate enough to review on their own.

## Git and publishing
- Commit as Deadwork1 (credit contributors with `Co-Authored-By:` lines, or keep their authorship when taking their commits).
- **Push to `main` only when Deadwork1's message says "push to main".** main is what GitHub Pages publishes to players. Otherwise work on a branch and open a pull request when asked.
- Never force-push, rewrite shared history or delete branches.
