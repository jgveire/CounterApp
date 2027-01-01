// Keeps choices and the count on this device. When storage is blocked, they last until the app is closed.

/** @param {string} key */
export function load(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * @param {string} key
 * @param {string | null} value Null removes it.
 */
export function store(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Nothing to do: see above.
  }
}

/**
 * Connects a list of choices to its saved choice, which is the first one until another is chosen.
 * @param {HTMLSelectElement} select
 * @param {string} key
 */
export function rememberChoice(select, key) {
  select.value = load(key) ?? '';
  if (select.selectedIndex < 0) select.selectedIndex = 0; // Nothing saved, or an unknown choice.
  select.addEventListener('change', () => store(key, select.value));
}
