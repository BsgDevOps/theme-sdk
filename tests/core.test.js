import test from 'node:test';
import assert from 'node:assert/strict';
import { inWindow } from '../src/core/dates.js';
import { deepMerge } from '../src/core/util.js';

test('inWindow: dentro, antes y despues del rango', () => {
  assert.equal(inWindow('2026-12-01', '2027-01-06', new Date(2026, 11, 22)), true);
  assert.equal(inWindow('2026-12-01', '2027-01-06', new Date(2026, 10, 30)), false);
  assert.equal(inWindow('2026-12-01', '2027-01-06', new Date(2027, 0, 7)), false);
});

test('inWindow: el ultimo dia es inclusivo', () => {
  assert.equal(inWindow('2026-12-01', '2027-01-06', new Date(2027, 0, 6, 23, 30)), true);
});

test('inWindow: sin fechas siempre activo', () => {
  assert.equal(inWindow(null, null, new Date()), true);
});

test('deepMerge: prioridad, arrays reemplazados, sin mutar', () => {
  const a = { effects: { snow: { enabled: true, size: 1 } }, messages: ['a'] };
  const b = { effects: { snow: { size: 2 } }, messages: ['b', 'c'] };
  const r = deepMerge(a, b);
  assert.deepEqual(r.effects.snow, { enabled: true, size: 2 });
  assert.deepEqual(r.messages, ['b', 'c']);
  assert.equal(a.effects.snow.size, 1);
});

test('deepMerge: ignora __proto__ (prototype pollution)', () => {
  const r = deepMerge({}, JSON.parse('{"__proto__":{"x":1}}'));
  assert.equal({}.x, undefined);
  assert.equal(r.x, undefined);
});
