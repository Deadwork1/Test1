# CLAUDE.md

Follow [AGENTS.md](AGENTS.md): it holds the rules for this project (who decides what, testing, releases, phones, saves, git). The code layout is in [docs/architecture.md](docs/architecture.md).

Quick reminders:
- Read the project summary doc and the repo first, say you're ready, then go one step at a time.
- Project summary doc: https://claude.ai/artifact/QsrmXXR6srjzvtNJMTu47m (a Claude Doc: read it with the Docs tools; it is long, so search it for the live version, e.g. "v6.15 LIVE"). Balance sheet: https://claude.ai/artifact/59gPXAQLLkDb36geRnfTRC (Economy rows run to 102; next free row 103). Keep both updated with every release. How to find, read and edit them: [docs/artifacts.md](docs/artifacts.md).
- Every release: patch notes entry, `node tools/gen_changelog.js`, sw.js cache bump, docs, a picture of anything new.
- Push to main only when the message says "push to main". Otherwise use the session's branch.
- Ask before big design choices; balance simulations only when asked.
- Playwright tests launch Chrome with `executable_path='/usr/bin/google-chrome'` and `--no-sandbox`. On a fresh machine: `pip install playwright` first (never `playwright install`).
- Test runs re-save pictures in tools/out: restore the ones you didn't mean to change before committing.
