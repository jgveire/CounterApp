// The settings screen. Choices are kept on this device only.

const dialog = /** @type {HTMLDialogElement} */ (document.getElementById('settings'));
const countdown = /** @type {HTMLInputElement} */ (document.getElementById('countdown'));
const motivation = /** @type {HTMLInputElement} */ (document.getElementById('motivation'));
const gear = /** @type {HTMLButtonElement} */ (document.getElementById('open-settings'));

/**
 * Connects a switch to its saved choice, which is on unless it was turned off.
 * @param {HTMLInputElement} input
 * @param {string} key
 */
function remember(input, key) {
  try {
    input.checked = localStorage.getItem(key) !== 'off';
  } catch {
    input.checked = true; // Storage is blocked: use the default.
  }
  input.addEventListener('change', () => {
    try {
      localStorage.setItem(key, input.checked ? 'on' : 'off');
    } catch {
      // The choice still applies until the app is closed.
    }
  });
}

remember(countdown, 'count.countdown');
remember(motivation, 'count.motivation');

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
