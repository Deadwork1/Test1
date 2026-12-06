// Transport-independent multiplayer command envelope (not wired to gameplay yet).
(function(root) {
  'use strict';
  const VERSION = 1;
  const TYPES = Object.freeze(['move', 'attack', 'stop']);
  function validate(command) {
    if (!command || typeof command !== 'object' || command.version !== VERSION ||
        !Number.isSafeInteger(command.sequence) || command.sequence < 0 ||
        !Number.isSafeInteger(command.tick) || command.tick < 0 ||
        !TYPES.includes(command.type) || !Array.isArray(command.units) ||
        command.units.length < 1 || command.units.length > 256 ||
        !command.units.every(id => Number.isSafeInteger(id) && id >= 0) ||
        new Set(command.units).size !== command.units.length) return false;
    if (command.type === 'move') return Number.isFinite(command.x) && Number.isFinite(command.y);
    if (command.type === 'attack') return Number.isSafeInteger(command.target) && command.target >= 0;
    return true;
  }
  const protocol = Object.freeze({ VERSION, TYPES, validate });
  if (typeof module !== 'undefined' && module.exports) module.exports = protocol;
  else root.RTSProtocol = protocol;
})(typeof globalThis !== 'undefined' ? globalThis : this);
