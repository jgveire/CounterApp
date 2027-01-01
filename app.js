import { LEAD_SECONDS, LIMIT_SECONDS, momentAt, toClock } from './counting.js';
import { language, onLanguageChange, texts } from './language.js';
import { nextMotivation } from './motivation.js';
import { countdownEnabled, motivationEnabled, onUnitChange, unit } from './settings.js';
import { speak, silence, unlock } from './speech.js';
import './press.js';
import { load, store } from './storage.js';
import { keepScreenOn, letScreenSleep } from './wake-lock.js';

const TICK_MS = 50;
const MESSAGE_SECONDS = 3;
// End the previous word just before the next is due. Interrupting it at the very
// moment the next one starts makes some browsers start late or drop words.
const VOICE_GAP_SECONDS = 0.15;
// Start and Stop share one spot, so a double tap must not undo itself.
const DOUBLE_TAP_MS = 500;
const SAVED_COUNT = 'count.seconds';

const message = /** @type {HTMLElement} */ (document.getElementById('message'));
const number = /** @type {HTMLElement} */ (document.getElementById('number'));
const button = /** @type {HTMLButtonElement} */ (document.getElementById('button'));
const reset = /** @type {HTMLButtonElement} */ (document.getElementById('reset'));

let zeroAt = 0; // Clock time at which "Go" is reached.
/** @type {number | null} Set while a round runs. */
let ticker = null;
/** @type {number | null} Seconds counted when stopped; Start continues from here. */
let stoppedAt = null;
/** @type {number | null} */
let lastSecond = null;
/** @typedef {keyof import('./texts.js').Labels} Label */
/** @type {Label | null} The fixed text that is shown, if any. */
let messageLabel = null;
let messageSecond = 0;
/** @type {number | null} */
let shownNumber = null;
let lastPress = -Infinity;

// Ticks alongside the page's own timer, so the voice keeps going when the page is hidden.
const backgroundTicker = new Worker('ticker.js');
backgroundTicker.addEventListener('message', () => {
  if (ticker !== null) tick();
});

const elapsed = () => (Date.now() - zeroAt) / 1000;

/**
 * Keeps the count on this device for the next time the app is opened; null forgets it.
 * @param {number | null} seconds
 */
function save(seconds) {
  store(SAVED_COUNT, seconds === null ? null : String(seconds));
}

/** Shows the count from the last time. A round that was running then waits for Continue. */
function restore() {
  const saved = load(SAVED_COUNT);
  const seconds = Number(saved);
  if (saved === null || !(seconds >= 0)) {
    show('pressStart', 0);
  } else if (seconds >= LIMIT_SECONDS) {
    show('finished', LIMIT_SECONDS);
  } else {
    stoppedAt = seconds;
    show('stopped', Math.floor(seconds));
  }
  setButtons(false);
}

/** @param {Label | null} label */
function showMessage(label) {
  messageLabel = label;
  message.textContent = label ? texts().labels[label] : '';
}

/**
 * Shows seconds as 65, or as 1:05 when counting in minutes. The countdown is always a plain number.
 * @param {number | null} value
 */
function showNumber(value, countdown = false) {
  const clock = value !== null && !countdown && unit() === 'minutes';
  shownNumber = value;
  number.textContent = clock ? toClock(value) : String(value ?? '');
  number.classList.toggle('clock', clock);
}

/** @param {Label | null} label @param {number | null} value */
function show(label, value) {
  showMessage(label);
  showNumber(value);
}

/** @param {boolean} running */
function setButtons(running) {
  const { labels } = texts();
  let label = labels.start;
  if (running) label = labels.stop;
  else if (stoppedAt !== null) label = labels.continue;
  button.setAttribute('aria-label', label);
  button.classList.toggle('stop', running);
  reset.hidden = running || (stoppedAt === null && shownNumber === 0);
}

function start() {
  if (stoppedAt === null && countdownEnabled()) {
    zeroAt = Date.now() + LEAD_SECONDS * 1000;
    lastSecond = null;
    save(null);
  } else {
    // Count at once, from 0 or from where it stopped, and stay silent until the next announcement.
    const from = stoppedAt ?? 0;
    zeroAt = Date.now() - from * 1000;
    lastSecond = Math.floor(from);
    show(null, lastSecond);
    save(from);
    stoppedAt = null;
    unlock();
  }
  setButtons(true);
  keepScreenOn();
  ticker = setInterval(tick, TICK_MS);
  backgroundTicker.postMessage(TICK_MS);
  tick(); // Speaks inside the tap itself; see unlock().
}

function tick() {
  const time = elapsed();
  const moment = momentAt(time, texts(), unit());
  if (moment.second === lastSecond) {
    const next = moment.second + 1;
    if (next - time <= VOICE_GAP_SECONDS && momentAt(next, texts(), unit()).say) silence();
    return;
  }
  lastSecond = moment.second;
  // Every second, because a phone can close the app without warning.
  if (moment.phase !== 'ready') save(moment.second);

  const say = moment.motivate && motivationEnabled() ? nextMotivation(texts().motivations) : moment.say;

  showNumber(moment.number, moment.phase === 'ready');
  if (moment.phase === 'ready') {
    showMessage('ready');
  } else if (say) {
    messageLabel = null;
    message.textContent = say;
    messageSecond = moment.second;
  } else if (moment.second - messageSecond >= MESSAGE_SECONDS || messageLabel === 'ready') {
    showMessage(null);
  }

  if (say) speak(say, language());
  if (moment.phase === 'finished') end('finished', moment.number);
}

function stop() {
  const time = elapsed();
  const moment = momentAt(time, texts(), unit());
  silence();
  if (moment.phase === 'ready') {
    end('pressStart', 0);
  } else {
    if (moment.phase === 'counting') {
      stoppedAt = time;
      save(time);
    }
    end('stopped', moment.number);
  }
}

/** @param {Label} label @param {number | null} value */
function end(label, value) {
  if (ticker !== null) clearInterval(ticker);
  backgroundTicker.postMessage(0);
  ticker = null;
  letScreenSleep();
  show(label, value);
  setButtons(false);
}

button.addEventListener('click', () => {
  const now = performance.now();
  if (now - lastPress < DOUBLE_TAP_MS) return;
  lastPress = now;
  if (ticker === null) start();
  else stop();
});

reset.addEventListener('click', () => {
  stoppedAt = null;
  save(null);
  show('pressStart', 0);
  setButtons(false);
  button.focus(); // The reset button disappears, so keep the keyboard focus in place.
});

onLanguageChange(() => {
  if (messageLabel) showMessage(messageLabel);
  setButtons(ticker !== null);
});

onUnitChange(() => {
  // While getting ready, the number on the screen is the countdown.
  showNumber(shownNumber, ticker !== null && elapsed() < 0);
});

restore();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {
    // Offline use is an extra; the app works without it.
  });
}
