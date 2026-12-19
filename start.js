'use strict';

// Store only the completed checklist items in this browser.
const tasks = Array.from(document.querySelectorAll('.task'));
const progress = document.querySelector('#prep-progress');
const progressStatus = document.querySelector('#progress-status');
const storageNote = document.querySelector('#storage-note');
const storageKey = 'lucksmith-osr:first-expedition:0.8';
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  const completed = new Set(Array.isArray(saved) ? saved : []);
  tasks.forEach(task => { task.checked = completed.has(task.value); });
  storageNote.textContent = 'Checkmarks are saved in this browser.';
} catch {
  storageNote.textContent = 'Checkmarks are available for this visit.';
}
function updateProgress() {
  const checked = tasks.filter(task => task.checked);
  progress.value = checked.length;
  progressStatus.textContent = checked.length === tasks.length
    ? 'Ready for the first expedition.'
    : checked.length + ' of ' + tasks.length + ' complete';
  return checked.map(task => task.value);
}
updateProgress();
progress.hidden = progressStatus.hidden = storageNote.hidden = false;
tasks.forEach(task => task.addEventListener('change', () => {
  const checked = updateProgress();
  try {
    localStorage.setItem(storageKey, JSON.stringify(checked));
    storageNote.textContent = 'Checkmarks are saved in this browser.';
  } catch {
    storageNote.textContent = 'Checkmarks are available for this visit.';
  }
}));

const copyStatus = document.querySelector('#copy-status');
function addCopyButton(source) {
  const button = document.createElement('button');
  const label = source.dataset.copyLabel || source.textContent.trim();
  button.type = 'button';
  button.className = 'copy';
  button.textContent = 'Copy';
  button.setAttribute('aria-label', 'Copy ' + label);
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      button.textContent = 'Copied';
      copyStatus.textContent = 'Copied ' + label + '.';
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(source);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      button.textContent = 'Use device copy';
      copyStatus.textContent = 'Use your device’s Copy action for the selected text.';
    }
    reset = setTimeout(() => { button.textContent = 'Copy'; }, 3500);
  });
  source.after(button);
}
document.querySelectorAll('.commands code, pre[data-copy-label]').forEach(addCopyButton);
