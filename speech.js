// Speaks through the device's built-in voice. Without one, the app still works on screen.

// Brisk enough that each countdown word ends before the next one.
const RATE = 1.25;

const synth = window.speechSynthesis;
/** @type {SpeechSynthesisVoice | null} */
let voice = null;
/** @type {SpeechSynthesisUtterance | null} Kept referenced: some browsers drop an utterance that is garbage collected. */
let current = null;

function pickVoice() {
  const english = synth.getVoices().filter((v) => /^en\b|^en_/i.test(v.lang));
  // On-device voices respond faster and work offline.
  voice = english.find((v) => v.localService && v.default)
    ?? english.find((v) => v.localService)
    ?? english[0]
    ?? null;
}

if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

/** @param {string} text */
export function speak(text) {
  if (!synth) return;
  // A slow voice must never queue up and fall behind the count.
  silence();
  current = new SpeechSynthesisUtterance(text);
  current.lang = voice?.lang.replace('_', '-') ?? 'en-US';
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
