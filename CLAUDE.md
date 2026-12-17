# CLAUDE.md

Follow [AGENTS.md](AGENTS.md): it holds the rules for this project (who decides what, testing, releases, phones, saves, git). The code layout is in [docs/architecture.md](docs/architecture.md).

Quick reminders:
- Read the project summary doc and the repo first, say you're ready, then go one step at a time.
- Every release: patch notes entry, `node tools/gen_changelog.js`, sw.js cache bump, docs, a picture of anything new.
- Push to main only when the message says "push to main". Otherwise use the session's branch.
- Ask before big design choices; balance simulations only when asked.
- Playwright tests launch Chrome with `executable_path='/usr/bin/google-chrome'` and `--no-sandbox`. On a fresh machine: `pip install playwright` first (never `playwright install`).
- Test runs re-save pictures in tools/out: restore the ones you didn't mean to change before committing.
