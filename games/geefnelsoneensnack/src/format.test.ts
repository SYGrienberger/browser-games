import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fmt, split } from './format.ts';

test('numbers read the Dutch way, long scale, never rounded up', () => {
  assert.equal(fmt(12.345, 1), '12,3');
  assert.equal(fmt(12345.9), '12.345');
  assert.equal(fmt(1_284_903), '1,28 miljoen');
  assert.equal(fmt(999_999_999), '999,99 miljoen');
  assert.equal(fmt(1e9), '1 miljard');
  assert.equal(fmt(4.2e12), '4,2 biljoen');
});

test('short form for prices and scores: 3 digits and an abbreviation', () => {
  assert.equal(fmt(4_012_000, 0, true), '4,01 mln');
  assert.equal(fmt(41.86e9, 0, true), '41,8 mld');
  assert.equal(fmt(880e6, 0, true), '880 mln');
  assert.equal(fmt(55_000, 0, true), '55.000');
});

test('the counter splits number and scale', () => {
  assert.deepEqual(split(1_284_903), ['1,28', 'miljoen']);
  assert.deepEqual(split(3e9), ['3,00', 'miljard']);
  assert.deepEqual(split(12_345.6), ['12.345', '']);
});
