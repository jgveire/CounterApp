import test from 'node:test';
import assert from 'node:assert/strict';
import { momentAt, toClock, LEAD_SECONDS, LIMIT_SECONDS } from './counting.js';
import { nextMotivation } from './motivation.js';
import { TEXTS, pickLanguage } from './texts.js';

const { en, nl } = TEXTS;

test('numbers are spoken as total seconds', () => {
  const expected = {
    1: 'One', 10: 'Ten', 20: 'Twenty', 47: 'Forty-seven', 60: 'Sixty', 70: 'Seventy',
    100: 'One hundred', 110: 'One hundred ten', 990: 'Nine hundred ninety',
    1000: 'One thousand', 1010: 'One thousand ten', 3600: 'Three thousand six hundred',
  };
  for (const [n, text] of Object.entries(expected)) assert.equal(en.number(Number(n)), text);
});

test('a round announces everything in order', () => {
  const said = [];
  for (let s = -LEAD_SECONDS; s <= 30; s++) {
    const { say } = momentAt(s, en, 'seconds');
    if (say) said.push([s, say]);
  }
  assert.deepEqual(said, [
    [-6, 'Get ready'], [-3, 'Three'], [-2, 'Two'], [-1, 'One'],
    [0, 'Go'], [10, 'Ten'], [20, 'Twenty'], [30, 'Thirty'],
  ]);
});

test('the screen counts 3 to 0, then up', () => {
  const shown = [];
  for (let s = -LEAD_SECONDS; s <= 3; s++) shown.push(momentAt(s + 0.5, en, 'seconds').number);
  assert.deepEqual(shown, [null, null, null, 3, 2, 1, 0, 1, 2, 3]);
});

test('counting finishes at the limit and never goes past it', () => {
  assert.equal(momentAt(LIMIT_SECONDS - 0.1, en, 'seconds').phase, 'counting');
  assert.equal(momentAt(LIMIT_SECONDS, en, 'seconds').phase, 'finished');
  assert.equal(momentAt(LIMIT_SECONDS + 500, en, 'seconds').number, LIMIT_SECONDS);
});

test('a motivation follows every full minute, after the time', () => {
  const at = [];
  for (let s = -LEAD_SECONDS; s <= LIMIT_SECONDS; s++) if (momentAt(s, en, 'seconds').motivate) at.push(s);
  assert.equal(at.length, 59);
  assert.deepEqual(at.slice(0, 3), [63, 123, 183]);
  assert.ok(at.every((s) => momentAt(s, en, 'seconds').say === null));
});

for (const [language, { motivations }] of Object.entries(TEXTS)) test(`motivations are random, all used, and never repeated in a row (${language})`, () => {
  assert.equal(new Set(motivations).size, 10);
  const orders = new Set();
  let previous = null;
  for (let round = 0; round < 200; round++) {
    const texts = motivations.map(() => nextMotivation(motivations));
    assert.equal(new Set(texts).size, 10);
    assert.notEqual(texts[0], previous);
    previous = texts[9];
    orders.add(texts.join());
  }
  assert.ok(orders.size > 190);
});

test('numbers are spoken in Dutch', () => {
  const expected = {
    1: 'Eén', 2: 'Twee', 3: 'Drie', 10: 'Tien', 20: 'Twintig', 22: 'Tweeëntwintig', 47: 'Zevenenveertig',
    80: 'Tachtig', 100: 'Honderd', 110: 'Honderdtien', 990: 'Negenhonderdnegentig', 1000: 'Duizend',
    1010: 'Duizend tien', 2350: 'Tweeduizend driehonderdvijftig', 3600: 'Drieduizend zeshonderd',
  };
  for (const [n, text] of Object.entries(expected)) assert.equal(nl.number(Number(n)), text);
});

test('a round is announced in Dutch', () => {
  const said = [-6, -3, -2, -1, 0, 10].map((s) => momentAt(s, nl, 'seconds').say);
  assert.deepEqual(said, ['Maak je klaar', 'Drie', 'Twee', 'Eén', 'Start', 'Tien']);
});

test('the language follows the device, or else is English', () => {
  assert.equal(pickLanguage(['nl-BE', 'en']), 'nl');
  assert.equal(pickLanguage(['de-DE', 'nl']), 'nl');
  assert.equal(pickLanguage(['en-GB', 'nl']), 'en');
  assert.equal(pickLanguage(['fr']), 'en');
});

test('counting in minutes announces every minute, with a motivation every five', () => {
  const said = [];
  const motivated = [];
  for (let s = -LEAD_SECONDS; s <= LIMIT_SECONDS; s++) {
    const { say, motivate } = momentAt(s, en, 'minutes');
    if (say) said.push([s, say]);
    if (motivate) motivated.push(s);
  }
  assert.deepEqual(said.slice(0, 7), [
    [-6, 'Get ready'], [-3, 'Three'], [-2, 'Two'], [-1, 'One'], [0, 'Go'], [60, 'One minute'], [120, 'Two minutes'],
  ]);
  assert.equal(said.length, 5 + 60);
  assert.deepEqual(said.at(-1), [3600, 'Sixty minutes']);
  assert.deepEqual(motivated, [303, 603, 903, 1203, 1503, 1803, 2103, 2403, 2703, 3003, 3303]);
});

test('minutes are spoken in Dutch and shown as a clock', () => {
  assert.equal(nl.minutes(1), 'Eén minuut');
  assert.equal(nl.minutes(22), 'Tweeëntwintig minuten');
  assert.deepEqual([0, 5, 65, 3600].map(toClock), ['0:00', '0:05', '1:05', '60:00']);
});
