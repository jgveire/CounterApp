// The settings screen. Choices are kept on this device only.

import { translatePage } from './language.js';
import { load, rememberChoice, store } from './storage.js';

const dialog = /** @type {HTMLDialogElement} */ (document.getElementById('settings'));
const countdown = /** @type {HTMLInputElement} */ (document.getElementById('countdown'));
const motivation = /** @type {HTMLInputElement} */ (document.getElementById('motivation'));
const motivationHelp = /** @type {HTMLElement} */ (document.getElementById('motivation-help'));
const unitSelect = /** @type {HTMLSelectElement} */ (document.getElementById('unit'));
const gear = /** @type {HTMLButtonElement} */ (document.getElementById('open-settings'));

/**
 * Connects a switch to its saved choice, which is on unless it was turned off.
 * @param {HTMLInputElement} input
 * @param {string} key
 */
function remember(input, key) {
  input.checked = load(key) !== 'off';
  input.addEventListener('change', () => store(key, input.checked ? 'on' : 'off'));
}

remember(countdown, 'count.countdown');
remember(motivation, 'count.motivation');
rememberChoice(unitSelect, 'count.unit');

/** @returns {import('./counting.js').Unit} */
export const unit = () => (unitSelect.value === 'minutes' ? 'minutes' : 'seconds');

/**
 * Calls back after another unit was chosen.
 * @param {() => void} callback
 */
export function onUnitChange(callback) {
  unitSelect.addEventListener('change', callback);
}

// How often a motivation comes depends on the unit.
function explainMotivation() {
  motivationHelp.dataset.text = unit() === 'minutes' ? 'motivationHelpMinutes' : 'motivationHelp';
  translatePage();
}
explainMotivation();
onUnitChange(explainMotivation);

// The panel grows out of the gear, so its animation starts at the center of the gear.
function aimAtGear() {
  const x = gear.offsetLeft + gear.offsetWidth / 2 - dialog.offsetLeft;
  const y = gear.offsetTop + gear.offsetHeight / 2 - dialog.offsetTop;
  dialog.style.transformOrigin = `${x}px ${y}px`;
}

async function close() {
  if (dialog.classList.contains('closing')) return;
  aimAtGear(); // The phone may have been turned since opening.
  dialog.classList.add('closing');
  await Promise.allSettled(dialog.getAnimations({ subtree: true }).map((animation) => animation.finished));
  dialog.close();
}

gear.addEventListener('click', () => {
  dialog.showModal();
  aimAtGear();
});
dialog.addEventListener('submit', (event) => {
  event.preventDefault();
  close();
});
dialog.addEventListener('cancel', (event) => { // The Escape key, or the back gesture on Android.
  event.preventDefault();
  close();
});
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) close(); // A tap outside the panel.
});
dialog.addEventListener('close', () => dialog.classList.remove('closing'));

export const countdownEnabled = () => countdown.checked;
export const motivationEnabled = () => motivation.checked;
