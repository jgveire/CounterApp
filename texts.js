// Everything the app shows and says, for each language. No DOM, so it can be tested.

/** @typedef {'en' | 'nl'} Language */

/**
 * The fixed texts of the screen and the settings panel.
 * @typedef {object} Labels
 * @property {string} pressStart
 * @property {string} ready
 * @property {string} stopped
 * @property {string} finished
 * @property {string} start
 * @property {string} stop
 * @property {string} continue
 * @property {string} reset
 * @property {string} settings
 * @property {string} countdown
 * @property {string} countdownHelp
 * @property {string} motivation
 * @property {string} motivationHelp
 * @property {string} motivationHelpMinutes
 * @property {string} unit
 * @property {string} seconds
 * @property {string} minutes
 * @property {string} language
 * @property {string} automatic
 * @property {string} done
 */

/**
 * @typedef {object} Texts
 * @property {string} voice The language to speak in when the device has no voice of its own for it.
 * @property {Labels} labels
 * @property {string} go
 * @property {(n: number) => string} number A number as it is spoken, from 0 to 9999.
 * @property {(n: number) => string} minutes A number of minutes as it is spoken.
 * @property {string[]} motivations
 */

const ENGLISH_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
  'eighteen', 'nineteen'];
const ENGLISH_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** @param {number} n @returns {string} */
function english(n) {
  if (n < 20) return ENGLISH_ONES[n];
  if (n < 100) return ENGLISH_TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ENGLISH_ONES[n % 10] : '');
  const [size, name] = n < 1000 ? [100, 'hundred'] : [1000, 'thousand'];
  return `${english(Math.floor(n / size))} ${name}` + (n % size ? ' ' + english(n % size) : '');
}

const DUTCH_ONES = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen',
  'tien', 'elf', 'twaalf', 'dertien', 'veertien', 'vijftien', 'zestien', 'zeventien', 'achttien', 'negentien'];
const DUTCH_TENS = ['', '', 'twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'zeventig', 'tachtig', 'negentig'];

/** @param {number} n @returns {string} */
function dutch(n) {
  if (n < 20) return DUTCH_ONES[n];
  if (n < 100) {
    const tens = DUTCH_TENS[Math.floor(n / 10)];
    if (n % 10 === 0) return tens;
    const one = DUTCH_ONES[n % 10];
    return one + (one.endsWith('e') ? 'ën' : 'en') + tens;
  }
  const [size, name, space] = n < 1000 ? [100, 'honderd', ''] : [1000, 'duizend', ' '];
  const count = Math.floor(n / size);
  return (count === 1 ? '' : dutch(count)) + name + (n % size ? space + dutch(n % size) : '');
}

/** @param {string} text */
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

/** @type {Record<Language, Texts>} */
export const TEXTS = {
  en: {
    voice: 'en-US',
    labels: {
      pressStart: 'Press Start',
      ready: 'Get ready',
      stopped: 'Stopped',
      finished: 'Stopped at 60 minutes',
      start: 'Start',
      stop: 'Stop',
      continue: 'Continue',
      reset: 'Reset to 0',
      settings: 'Settings',
      countdown: 'Countdown',
      countdownHelp: 'The app counts down before starting',
      motivation: 'Motivation',
      motivationHelp: 'The app says a few words of motivation every minute',
      motivationHelpMinutes: 'The app says a few words of motivation every five minutes',
      unit: 'Count in',
      seconds: 'Seconds',
      minutes: 'Minutes',
      language: 'Language',
      automatic: 'Automatic',
      done: 'Done',
    },
    go: 'Go',
    number: (n) => capitalize(english(n)),
    minutes: (n) => `${capitalize(english(n))} ${n === 1 ? 'minute' : 'minutes'}`,
    motivations: [
      'Keep on going',
      "You're doing great",
      "You've got this",
      'Stay strong',
      "Don't give up",
      'Looking good',
      'Nice work',
      'Stay focused',
      "You're getting stronger",
      'Great effort',
    ],
  },
  nl: {
    voice: 'nl-NL',
    labels: {
      pressStart: 'Druk op Start',
      ready: 'Maak je klaar',
      stopped: 'Gestopt',
      finished: 'Gestopt na 60 minuten',
      start: 'Start',
      stop: 'Stop',
      continue: 'Verder',
      reset: 'Terug naar 0',
      settings: 'Instellingen',
      countdown: 'Aftellen',
      countdownHelp: 'De app telt af voor de start',
      motivation: 'Motivatie',
      motivationHelp: 'De app moedigt je elke minuut aan',
      motivationHelpMinutes: 'De app moedigt je elke vijf minuten aan',
      unit: 'Tellen in',
      seconds: 'Seconden',
      minutes: 'Minuten',
      language: 'Taal',
      automatic: 'Automatisch',
      done: 'Klaar',
    },
    go: 'Start',
    // "Eén" has its accents only when it is a word of its own.
    number: (n) => (n === 1 ? 'Eén' : capitalize(dutch(n))),
    minutes: (n) => (n === 1 ? 'Eén minuut' : `${capitalize(dutch(n))} minuten`),
    motivations: [
      'Ga zo door',
      'Je doet het geweldig',
      'Je kunt het',
      'Blijf sterk',
      'Geef niet op',
      'Het gaat goed',
      'Goed bezig',
      'Blijf gefocust',
      'Je wordt steeds sterker',
      'Goed gedaan',
    ],
  },
};

/**
 * The first of the preferred languages that the app knows, or else English.
 * @param {readonly string[]} preferred Language codes such as "nl-BE", the favorite first.
 * @returns {Language}
 */
export function pickLanguage(preferred) {
  for (const code of preferred) {
    const language = code.toLowerCase().split('-')[0];
    if (language === 'nl' || language === 'en') return language;
  }
  return 'en';
}
