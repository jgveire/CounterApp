/** @type {readonly string[]} */
let motivations = [];
/** @type {string[]} */
let remaining = [];
let last = '';

/**
 * A random one of the motivations. Each one is used once before any comes back, and never twice in a row.
 * @param {readonly string[]} all Another list, such as that of another language, starts over.
 */
export function nextMotivation(all, random = Math.random) {
  if (remaining.length === 0 || all !== motivations) remaining = [...all];
  motivations = all;
  const options = remaining.filter((text) => text !== last);
  last = options[Math.floor(random() * options.length)];
  remaining.splice(remaining.indexOf(last), 1);
  return last;
}
