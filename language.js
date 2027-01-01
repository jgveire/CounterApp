// The language of the app: the one chosen in the settings, or else the one of the device.

import { rememberChoice } from './storage.js';
import { TEXTS, pickLanguage } from './texts.js';

const select = /** @type {HTMLSelectElement} */ (document.getElementById('language'));
rememberChoice(select, 'count.language');

/** The chosen language. */
export const language = () => pickLanguage(select.value === 'auto' ? navigator.languages : [select.value]);

/** Everything the app shows and says in the chosen language. */
export const texts = () => TEXTS[language()];

/** Fills in the fixed texts of the page: data-text sets the text, data-label the name for screen readers. */
export function translatePage() {
  document.documentElement.lang = language();
  const { labels } = texts();
  for (const element of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-text], [data-label]'))) {
    const { text, label } = /** @type {{ text?: keyof typeof labels, label?: keyof typeof labels }} */ (element.dataset);
    if (text) element.textContent = labels[text];
    if (label) element.setAttribute('aria-label', labels[label]);
  }
}

/**
 * Calls back after another language was chosen.
 * @param {() => void} callback
 */
export function onLanguageChange(callback) {
  select.addEventListener('change', callback);
}

translatePage();
onLanguageChange(translatePage);
