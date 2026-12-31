export const MOTIVATIONS = [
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
];

/** @type {string[]} */
let remaining = [];
let last = '';

/** A random motivation. Each one is used once before any comes back, and never twice in a row. */
export function nextMotivation(random = Math.random) {
  if (remaining.length === 0) remaining = [...MOTIVATIONS];
  const options = remaining.filter((text) => text !== last);
  last = options[Math.floor(random() * options.length)];
  remaining.splice(remaining.indexOf(last), 1);
  return last;
}
