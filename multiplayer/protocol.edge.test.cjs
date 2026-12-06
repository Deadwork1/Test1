// Extra checks for the command protocol (v6.02 integration). Run: node --test multiplayer/
const test = require('node:test');
const assert = require('node:assert/strict');
const { validate, VERSION, TYPES } = require('./protocol.js');
const base = { version: VERSION, sequence: 5, tick: 120, type: 'move', units: [3], x: 1, y: 2 };

test('rejects things that are not commands', () => {
  for (const v of [null, undefined, 0, 'move', [], true]) assert.equal(validate(v), false);
});
test('unit list limits: 1 to 256, whole non-negative ids', () => {
  assert.equal(validate({ ...base, units: Array.from({ length: 256 }, (_, i) => i) }), true);
  assert.equal(validate({ ...base, units: Array.from({ length: 257 }, (_, i) => i) }), false);
  for (const u of [[-1], [1.5], ['1'], [NaN]]) assert.equal(validate({ ...base, units: u }), false);
  assert.equal(validate({ ...base, units: 'all' }), false);
});
test('move needs finite x and y; attack needs a target', () => {
  assert.equal(validate({ ...base, y: undefined }), false);
  assert.equal(validate({ ...base, x: NaN }), false);
  assert.equal(validate({ ...base, type: 'attack' }), false);
  assert.equal(validate({ ...base, type: 'attack', target: 2.5 }), false);
});
test('sequence and tick must be safe whole numbers', () => {
  assert.equal(validate({ ...base, sequence: Number.MAX_SAFE_INTEGER + 1 }), false);
  assert.equal(validate({ ...base, tick: -1 }), false);
});
test('protocol object is frozen', () => {
  assert.ok(Object.isFrozen(TYPES));
  assert.deepEqual([...TYPES], ['move', 'attack', 'stop']);
});
