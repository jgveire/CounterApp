// Pure counting logic: no DOM, no clock, no speech.
// Time is in seconds relative to "Go": negative before it, positive while counting.

export const COUNTDOWN_SECONDS = 3;
// Long enough for a voice that needs a second to wake up.
export const GET_READY_SECONDS = 3;
export const LEAD_SECONDS = GET_READY_SECONDS + COUNTDOWN_SECONDS;
export const LIMIT_SECONDS = 60 * 60;
// Seconds after each full minute, so the time has been said first.
export const MOTIVATION_DELAY_SECONDS = 3;

/**
 * What the app shows and says during one second.
 * @typedef {object} Moment
 * @property {'ready' | 'counting' | 'finished'} phase
 * @property {number} second
 * @property {number | null} number Null while only "Get ready" is shown.
 * @property {string | null} say Null when there is nothing to announce in this second.
 * @property {boolean} motivate True when it is time for a motivation.
 */

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
  'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** @param {number} n @returns {string} */
function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  const [size, name] = n < 1000 ? [100, 'hundred'] : [1000, 'thousand'];
  return `${words(Math.floor(n / size))} ${name}` + (n % size ? ' ' + words(n % size) : '');
}

/** 110 -> "One hundred ten" @param {number} n */
export function toWords(n) {
  const text = words(n);
  return text[0].toUpperCase() + text.slice(1);
}

/**
 * What the app shows and says during the second that contains `time`.
 * @param {number} time
 * @returns {Moment}
 */
export function momentAt(time) {
  const second = Math.min(Math.floor(time), LIMIT_SECONDS);

  if (second < -COUNTDOWN_SECONDS) {
    return { phase: 'ready', second, number: null, say: second === -LEAD_SECONDS ? 'Get ready' : null, motivate: false };
  }
  if (second < 0) {
    return { phase: 'ready', second, number: -second, say: toWords(-second), motivate: false };
  }
  let say = null;
  if (second === 0) say = 'Go';
  else if (second % 10 === 0) say = toWords(second);
  return {
    phase: second >= LIMIT_SECONDS ? 'finished' : 'counting',
    second,
    number: second,
    say,
    motivate: second >= 60 && second % 60 === MOTIVATION_DELAY_SECONDS,
  };
}
