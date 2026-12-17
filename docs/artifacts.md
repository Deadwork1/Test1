# The project doc and the balance sheet

Two Claude artifacts live outside the repo. Both are private to Deadwork1's account. Keep both updated with every release (AGENTS.md, "Every release").

| What | Link | Docs ids |
|---|---|---|
| Project summary doc | https://claude.ai/artifact/QsrmXXR6srjzvtNJMTu47m | doc `c15c0c51-04a5-406f-aa5c-7547d0433cf4`, tab node `193b19d0-fa55` |
| Balance sheet | https://claude.ai/artifact/59gPXAQLLkDb36geRnfTRC | doc `219ac758-1591-4e64-94fa-0a56f3ff01a3`, node `f3f22829-8714` |

## For the owner: finding them again
- In the Claude Code terminal: `/artifacts` lists your artifacts (`o` opens one in the browser, `c` copies its link).
- On the web: https://claude.ai/code/artifacts
- Or open the links above.

## For Claude: reading and editing them (Claude Docs tools)
If the Docs tools aren't loaded, load them first with ToolSearch: `select:mcp__Claude_Docs__read,mcp__Claude_Docs__update`.

All calls pass `container: {"kind":"project","id":"<doc id>"}` and `ref: {"object":"node","id":"<node id>"}`.

### Project doc
- It is long (over 120,000 characters), so a full `view` read comes back in pages. Search it instead:
  - `{"kind":"search","text":"v6.15 LIVE"}` (plain words), or `{"kind":"search","pattern":"<regex>"}`.
  - A whole block: `{"kind":"search","blocks":{"first":"<block id>"}}` (gives its hash `h` and the doc's `rev`).
  - Paging a view: `{"kind":"view"}`, then send back the `next` it returns until there is none.
- New dated entries for the changes list go before block `m1c5dhyw3py.267879`:
  `{"ops":[{"op":"insert","target":{"kind":"blocks","ids":["m1c5dhyw3py.267879"]},"side":"before","source":{"as":"markdown","from":{"kind":"inline","content":"- **v6.16 (branch, <date>):** ..."}}}]}`
- Rewording a block (read it first for its hash and the rev):
  `{"ops":[{"op":"replace","target":{"kind":"blocks","ids":["<block id>"]},"ifHash":"<h>","ifRev":<rev>,"with":{"from":{"kind":"inline","content":"..."},"as":"markdown"}}]}`
- Key blocks: the "main is at ..." status paragraph `m1c5dhyw3py.15261`; the balance-sheet line `m1c5dhyw3py.15655`; the README/docs status line `m1c5dhyw3py.16754`; the "Waiting for your call" list `m1c5dhyw3py.39312`.

### Balance sheet
- Read: `{"kind":"readCells","sheet":"Economy","range":"A80:C101"}` (sheets: Economy, Units, Buildings; row 1 of Units and Buildings is the header note saying which version they match).
- Write: `{"kind":"applyEdits","base":<revision>,"edits":[{"kind":"writeCells","sheet":"Economy","topLeft":"A102","rows":[["Name","Short value","Notes"]]}]}` (`base` is the revision a read returned).
- Economy rows run to 102; the next free row is 103. Row 84 is Legion 4 as it is now; row 87 is the live version (update it with every release).
