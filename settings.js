// The settings screen. Choices are kept on this device only.

const KEY = 'count.motivation';
const dialog = document.getElementById('settings');
const motivation = document.getElementById('motivation');

function load() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true; // Storage is blocked: use the default.
  }
}

motivation.checked = load();
motivation.addEventListener('change', () => {
  try {
    localStorage.setItem(KEY, motivation.checked ? 'on' : 'off');
  } catch {
    // The choice still applies until the app is closed.
  }
});

document.getElementById('open-settings').addEventListener('click', () => dialog.showModal());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close(); // A tap outside the panel.
});

export const motivationEnabled = () => motivation.checked;
