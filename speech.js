// Speaks through the device's built-in voice. Without one, the app still works on screen.

import { TEXTS } from './texts.js';

// Brisk enough that each countdown word ends before the next one.
const RATE = 1.25;

const synth = window.speechSynthesis;
/** @type {SpeechSynthesisUtterance | null} Kept referenced: some browsers drop an utterance that is garbage collected. */
let current = null;

// Some browsers only start loading their voices when asked for them.
synth?.getVoices();

/** @param {import('./texts.js').Language} language */
function findVoice(language) {
  const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === language);
  // On-device voices respond faster and work offline.
  return voices.find((v) => v.localService && v.default)
    ?? voices.find((v) => v.localService)
    ?? voices[0]
    ?? null;
}

/**
 * @param {string} text
 * @param {import('./texts.js').Language} language
 */
export function speak(text, language) {
  if (!synth) return;
  // A slow voice must never queue up and fall behind the count.
  silence();
  const voice = findVoice(language);
  current = new SpeechSynthesisUtterance(text);
  current.lang = voice?.lang.replace('_', '-') ?? TEXTS[language].voice;
  current.rate = RATE;
  if (voice) current.voice = voice;
  synth.speak(current);
}

/**
 * iOS allows speech only after a first one that comes directly from a tap.
 * Call this in a tap that says nothing itself.
 */
export function unlock() {
  if (!synth) return;
  current = new SpeechSynthesisUtterance(' ');
  current.volume = 0;
  synth.speak(current);
}

export function silence() {
  if (synth?.speaking || synth?.pending) synth.cancel();
}
