# Multiplayer foundation

This module validates command envelopes only. It does not provide playable multiplayer.

Run tests: `node --test multiplayer/protocol.test.cjs`.

## Integration sequence
1. Extract existing player order handlers into a shared command dispatcher. Preserve local single-player behaviour.
2. Add fixed simulation ticks and separate gameplay RNG from visual RNG. Verify campaign and skirmish regressions.
3. Implement an authoritative server which authenticates sessions, assigns teams, verifies unit ownership, map bounds, visibility, sequence and tick windows, and rate limits commands. Never trust client-supplied team or state.
4. Add WebSocket lobby, match start, snapshots, reconnect and disconnect handling. Filter snapshots by player visibility.
5. Add multiplayer menu only when a functioning transport is available. Keep offline campaign and skirmish independent.
6. Extend protocol for production, construction, abilities and other orders as each dispatcher is integrated.

Acceptance: two independent browser clients can complete a match; illegal commands are rejected; reconnect restores authorised state; single-player works offline; no hidden enemy state is sent to opponents.

The initial protocol assumes numeric unit IDs; verify against the game before wiring it in. No server or network dependency is introduced by this PR.
