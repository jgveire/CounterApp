import { LEAD_SECONDS, momentAt } from './counting.js';
import { nextMotivation } from './motivation.js';
import { countdownEnabled, motivationEnabled } from './settings.js';
import { speak, silence, unlock } from './speech.js';
import './press.js';
import { keepScreenOn, letScreenSleep } from './wake-lock.js';

const TICK_MS = 50;
const MESSAGE_SECONDS = 3;
// End the previous word just before the next is due. Interrupting it at the very
// moment the next one starts makes some browsers start late or drop words.
const VOICE_GAP_SECONDS = 0.15;
// Start and Stop share one spot, so a double tap must not undo itself.
const DOUBLE_TAP_MS = 500;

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
let messageSecond = 0;
let lastPress = -Infinity;

// Ticks alongside the page's own timer, so the voice keeps going when the page is hidden.
const backgroundTicker = new Worker('ticker.js');
backgroundTicker.addEventListener('message', () => {
  if (ticker !== null) tick();
});

const elapsed = () => (Date.now() - zeroAt) / 1000;

/** @param {string} text @param {number | null} value */
function show(text, value) {
  message.textContent = text;
  number.textContent = String(value ?? '');
}

/** @param {boolean} running */
function setButtons(running) {
  let label = 'Start';
  if (running) label = 'Stop';
  else if (stoppedAt !== null) label = 'Continue';
  button.setAttribute('aria-label', label);
  button.classList.toggle('stop', running);
  reset.hidden = running || (stoppedAt === null && number.textContent === '0');
}

function start() {
  if (stoppedAt === null && countdownEnabled()) {
    zeroAt = Date.now() + LEAD_SECONDS * 1000;
    lastSecond = null;
  } else {
    // Count at once, from 0 or from where it stopped, and stay silent until the next announcement.
    const from = stoppedAt ?? 0;
    zeroAt = Date.now() - from * 1000;
    lastSecond = Math.floor(from);
    show('', lastSecond);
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
  const moment = momentAt(time);
  if (moment.second === lastSecond) {
    const next = moment.second + 1;
    if (next - time <= VOICE_GAP_SECONDS && momentAt(next).say) silence();
    return;
  }
  lastSecond = moment.second;

  const say = moment.motivate && motivationEnabled() ? nextMotivation() : moment.say;

  number.textContent = String(moment.number ?? '');
  if (moment.phase === 'ready') {
    message.textContent = 'Get ready';
  } else if (say) {
    message.textContent = say;
    messageSecond = moment.second;
  } else if (moment.second - messageSecond >= MESSAGE_SECONDS || message.textContent === 'Get ready') {
    message.textContent = '';
  }

  if (say) speak(say);
  if (moment.phase === 'finished') end('Stopped at 60 minutes', moment.number);
}

function stop() {
  const time = elapsed();
  const moment = momentAt(time);
  silence();
  if (moment.phase === 'ready') {
    end('Press Start', 0);
  } else {
    if (moment.phase === 'counting') stoppedAt = time;
    end('Stopped', moment.number);
  }
}

/** @param {string} text @param {number | null} value */
function end(text, value) {
  if (ticker !== null) clearInterval(ticker);
  backgroundTicker.postMessage(0);
  ticker = null;
  letScreenSleep();
  show(text, value);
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
  show('Press Start', 0);
  setButtons(false);
  button.focus(); // The reset button disappears, so keep the keyboard focus in place.
});

show('Press Start', 0);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {
    // Offline use is an extra; the app works without it.
  });
}
