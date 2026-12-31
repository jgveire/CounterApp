// Keeps the screen on while a round runs. Needs https (or localhost).

let wanted = false;
/** @type {WakeLockSentinel | null} */
let lock = null;

async function acquire() {
  if (!wanted || lock || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  try {
    const acquired = await navigator.wakeLock.request('screen');
    if (!wanted || lock) {
      acquired.release();
      return;
    }
    lock = acquired;
    acquired.addEventListener('release', () => {
      if (lock === acquired) lock = null;
    });
  } catch {
    // Refused, for example on low battery. The count itself is not affected.
  }
}

// The browser drops the lock when the app is hidden, so ask again on return.
document.addEventListener('visibilitychange', acquire);

export function keepScreenOn() {
  wanted = true;
  acquire();
}

export function letScreenSleep() {
  wanted = false;
  lock?.release();
  lock = null;
}
