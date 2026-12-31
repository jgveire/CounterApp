// Web worker: browsers slow down timers of a hidden page, but not those of a worker.
/** @type {number | undefined} */
let timer;
onmessage = ({ data: interval }) => {
  clearInterval(timer);
  if (interval) timer = setInterval(() => postMessage(null), interval);
};
