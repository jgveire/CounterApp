// Pure counting logic: no DOM, no clock, no speech.
// Time is in seconds relative to "Go": negative before it, positive while counting.

export const COUNTDOWN_SECONDS = 3;
// Long enough for a voice that needs a second to wake up.
export const GET_READY_SECONDS = 3;
export const LEAD_SECONDS = GET_READY_SECONDS + COUNTDOWN_SECONDS;
export const LIMIT_SECONDS = 60 * 60;
// Seconds after a full minute, so the time has been said first.
export const MOTIVATION_DELAY_SECONDS = 3;

/** What is announced: every ten seconds, or every minute. @typedef {'seconds' | 'minutes'} Unit */

/**
 * What the app shows and says during one second.
 * @typedef {object} Moment
 * @property {'ready' | 'counting' | 'finished'} phase
 * @property {number} second
 * @property {number | null} number Null while only "Get ready" is shown.
 * @property {string | null} say Null when there is nothing to announce in this second.
 * @property {boolean} motivate True when it is time for a motivation.
 */

/**
 * What the app shows and says during the second that contains `time`.
 * @param {number} time
 * @param {import('./texts.js').Texts} texts
 * @param {Unit} unit
 * @returns {Moment}
 */
export function momentAt(time, texts, unit) {
  const second = Math.min(Math.floor(time), LIMIT_SECONDS);

  if (second < -COUNTDOWN_SECONDS) {
    return { phase: 'ready', second, number: null, say: second === -LEAD_SECONDS ? texts.labels.ready : null, motivate: false };
  }
  if (second < 0) {
    return { phase: 'ready', second, number: -second, say: texts.number(-second), motivate: false };
  }
  let say = null;
  if (second === 0) say = texts.go;
  else if (unit === 'minutes') say = second % 60 === 0 ? texts.minutes(second / 60) : null;
  else if (second % 10 === 0) say = texts.number(second);
  const motivationEvery = (unit === 'minutes' ? 5 : 1) * 60;
  return {
    phase: second >= LIMIT_SECONDS ? 'finished' : 'counting',
    second,
    number: second,
    say,
    motivate: second >= motivationEvery && second % motivationEvery === MOTIVATION_DELAY_SECONDS,
  };
}

/** 65 -> "1:05" @param {number} seconds */
export const toClock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
