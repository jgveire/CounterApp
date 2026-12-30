import test from 'node:test';
import assert from 'node:assert/strict';
import { toWords, momentAt, LEAD_SECONDS, LIMIT_SECONDS } from './counting.js';
import { MOTIVATIONS, nextMotivation } from './motivation.js';

test('numbers are spoken as total seconds', () => {
  const expected = {
    1: 'One', 10: 'Ten', 20: 'Twenty', 47: 'Forty-seven', 60: 'Sixty', 70: 'Seventy',
    100: 'One hundred', 110: 'One hundred ten', 990: 'Nine hundred ninety',
    1000: 'One thousand', 1010: 'One thousand ten', 3600: 'Three thousand six hundred',
  };
  for (const [n, text] of Object.entries(expected)) assert.equal(toWords(Number(n)), text);
});

test('a round announces everything in order', () => {
  const said = [];
  for (let s = -LEAD_SECONDS; s <= 30; s++) {
    const { say } = momentAt(s);
    if (say) said.push([s, say]);
  }
  assert.deepEqual(said, [
    [-8, 'Get ready'], [-5, 'Five'], [-4, 'Four'], [-3, 'Three'], [-2, 'Two'], [-1, 'One'],
    [0, 'Start'], [10, 'Ten'], [20, 'Twenty'], [30, 'Thirty'],
  ]);
});

test('the screen counts 5 to 0, then up', () => {
  const shown = [];
  for (let s = -LEAD_SECONDS; s <= 3; s++) shown.push(momentAt(s + 0.5).number);
  assert.deepEqual(shown, [null, null, null, 5, 4, 3, 2, 1, 0, 1, 2, 3]);
});

test('counting finishes at the limit and never goes past it', () => {
  assert.equal(momentAt(LIMIT_SECONDS - 0.1).phase, 'counting');
  assert.equal(momentAt(LIMIT_SECONDS).phase, 'finished');
  assert.equal(momentAt(LIMIT_SECONDS + 500).number, LIMIT_SECONDS);
});

test('a motivation follows every full minute, after the time', () => {
  const at = [];
  for (let s = -LEAD_SECONDS; s <= LIMIT_SECONDS; s++) if (momentAt(s).motivate) at.push(s);
  assert.equal(at.length, 59);
  assert.deepEqual(at.slice(0, 3), [63, 123, 183]);
  assert.ok(at.every((s) => momentAt(s).say === null));
});

test('motivations are random, all used, and never repeated in a row', () => {
  assert.equal(new Set(MOTIVATIONS).size, 10);
  const orders = new Set();
  let previous = null;
  for (let round = 0; round < 200; round++) {
    const texts = MOTIVATIONS.map(() => nextMotivation());
    assert.equal(new Set(texts).size, 10);
    assert.notEqual(texts[0], previous);
    previous = texts[9];
    orders.add(texts.join());
  }
  assert.ok(orders.size > 190);
});
