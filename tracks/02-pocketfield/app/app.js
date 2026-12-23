import { MAX_ENTRIES, MAX_IMPORT_BYTES, STORAGE_KEY, makeBackup, parseBackup, mergeEntries, filterEntries, toCSV, nextTimestamp, draftDiffers } from './model.mjs';
import { STRINGS } from './strings.mjs';

const $ = id => document.getElementById(id);
const state = { entries: [], language: navigator.language?.startsWith('vi') ? 'vi' : 'en', editing: null, lastSavedRaw: null, persisted: true, blocked: null, corruptRaw: null, undo: null, offline: 'offlinePreparing' };
let noticeTimer;
let dialogAction;
const t = key => STRINGS[state.language][key] || STRINGS.en[key] || key;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('class', 'icon');
  node.setAttribute('aria-hidden', 'true');
  node.setAttribute('focusable', 'false');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#icon-${name}`);
  node.append(use);
  return node;
}

function download(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = element('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function notify(key, undo = false) {
  clearTimeout(noticeTimer);
  $('notice-text').textContent = t(key);
  $('notice').hidden = false;
  $('undo').hidden = !undo;
  noticeTimer = setTimeout(() => { $('notice').hidden = true; state.undo = null; }, undo ? 20000 : 7000);
}

function showStatus() {
  $('network-label').textContent = t(navigator.onLine ? 'online' : 'offline');
  $('network-status').classList.toggle('is-offline', !navigator.onLine);
  $('network-status').querySelector('use').setAttribute('href', `#icon-${navigator.onLine ? 'wifi' : 'wifi-off'}`);
  $('offline-label').textContent = t(state.offline);
  $('offline-status').classList.toggle('is-ready', state.offline === 'offlineReady');
  $('offline-status').querySelector('use').setAttribute('href', `#icon-${state.offline === 'offlineReady' ? 'check' : 'cloud'}`);
  $('storage-label').textContent = t(state.blocked ? 'storageBlocked' : state.persisted ? 'storageSaved' : 'storageMemory');
  $('storage-status').classList.toggle('needs-attention', Boolean(state.blocked) || !state.persisted);
  const warning = state.blocked === 'corrupt' ? 'corruptError' : state.blocked === 'conflict' ? 'conflictError' : !state.persisted ? 'storageError' : null;
  $('storage-warning').hidden = !warning;
  $('storage-warning-text').textContent = warning ? t(warning) : '';
  // Make backup actions immediately available when persistence needs attention.
  if (warning) $('backup-tools').open = true;
  $('recover').hidden = state.blocked !== 'corrupt';
  $('reset-storage').hidden = state.blocked !== 'corrupt';
  $('reload').hidden = state.blocked !== 'conflict';
  $('save-entry').disabled = Boolean(state.blocked);
  $('import-json').disabled = Boolean(state.blocked);
  // Recovery must download the original unreadable bytes, not an empty export.
  $('export-json').disabled = state.blocked === 'corrupt';
  $('export-csv').disabled = state.blocked === 'corrupt';
}

function load() {
  try {
    state.lastSavedRaw = localStorage.getItem(STORAGE_KEY);
    if (state.lastSavedRaw !== null) {
      try {
        const backup = parseBackup(state.lastSavedRaw);
        state.entries = backup.entries;
        state.language = backup.settings.language;
      } catch {
        state.blocked = 'corrupt';
        state.corruptRaw = state.lastSavedRaw;
      }
    }
  } catch {
    state.persisted = false;
  }
}

function commit(entries) {
  if (state.blocked) { showStatus(); return false; }
  let serialized;
  try { serialized = JSON.stringify(makeBackup(entries, state.language)); } catch (error) {
    formError(error.message.includes('2 MB') ? 'maxStorage' : 'invalidForm');
    return false;
  }
  // Do not overwrite another tab's saved collection with an older snapshot.
  try {
    if (localStorage.getItem(STORAGE_KEY) !== state.lastSavedRaw) {
      state.blocked = 'conflict'; showStatus(); return false;
    }
  } catch { /* Storage may be disabled; keep a clearly marked in-memory copy. */ }
  state.entries = entries;
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    state.lastSavedRaw = serialized;
    state.persisted = true;
  } catch { state.persisted = false; }
  showStatus();
  return true;
}

function confirmAction(title, description, label, context, action) {
  $('dialog-title').textContent = t(title);
  $('dialog-description').textContent = t(description);
  $('dialog-confirm').textContent = t(label);
  $('dialog-context').textContent = context;
  dialogAction = action;
  $('confirm-dialog').returnValue = '';
  $('confirm-dialog').showModal();
  $('dialog-cancel').focus();
}

function renderLanguage() {
  document.documentElement.lang = state.language;
  document.title = t('pageTitle');
  $('language').value = state.language;
  $('language').setAttribute('aria-label', t('language'));
  $('dismiss-notice').setAttribute('aria-label', t('closeNotice'));
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll('[data-placeholder]').forEach(node => { node.setAttribute('placeholder', t(node.dataset.placeholder)); });
  document.querySelector('.skip-link').textContent = state.language === 'vi' ? 'Đi đến sổ tay' : 'Skip to fieldbook';
  document.querySelector('nav').setAttribute('aria-label', t('navigationLabel'));
  document.querySelector('.stats').setAttribute('aria-label', t('summaryLabel'));
  renderComposerState();
  showStatus();
  renderEntries();
}

function renderComposerState() {
  $('form-heading').textContent = t(state.editing ? 'editingEntry' : 'newEntry');
  $('save-label').textContent = t(state.editing ? 'update' : 'save');
  $('cancel-edit').hidden = !state.editing;
  document.querySelector('.composer').classList.toggle('is-editing', Boolean(state.editing));
  document.querySelector('.composer .section-top use').setAttribute('href', `#icon-${state.editing ? 'edit' : 'plus'}`);
}

function renderEntries() {
  $('total-count').textContent = state.entries.length;
  $('note-count').textContent = state.entries.filter(entry => entry.kind === 'note').length;
  $('supply-count').textContent = state.entries.filter(entry => entry.kind === 'supply').length;
  $('open-count').textContent = state.entries.filter(entry => entry.kind === 'supply' && !entry.done).length;
  const visible = filterEntries(state.entries, $('search').value, $('filter').value);
  $('visible-count').textContent = `${visible.length} ${t('countLabel')}`;
  $('entry-list').replaceChildren();
  $('empty-state').hidden = visible.length > 0;
  $('empty-heading').textContent = t(state.entries.length ? 'noResults' : 'emptyTitle');
  $('empty-description').textContent = t(state.entries.length ? 'noResultsDescription' : 'emptyDescription');
  $('reset-filters').hidden = state.entries.length === 0;
  const dateFormat = new Intl.DateTimeFormat(state.language === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  for (const entry of visible) {
    const card = element('article', `entry-card ${entry.kind}${entry.done && entry.kind === 'supply' ? ' is-done' : ''}`);
    card.dataset.id = entry.id;
    const top = element('div', 'entry-top');
    const kind = element('span', 'entry-kind');
    kind.append(icon(entry.kind), element('span', '', t(entry.kind)));
    top.append(kind);
    if (entry.kind === 'supply') top.append(element('span', 'quantity', `${entry.quantity} ${entry.unit}`.trim()));
    card.append(top);
    const title = element('h3', 'entry-title', entry.title);
    title.id = `entry-${entry.id}`;
    card.setAttribute('aria-labelledby', title.id);
    card.append(title);
    if (entry.body) card.append(element('p', 'entry-body', entry.body));
    if (entry.kind === 'supply') {
      const completion = element('label', 'completion');
      const checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.checked = entry.done;
      checkbox.disabled = Boolean(state.blocked);
      checkbox.setAttribute('aria-label', `${t(entry.done ? 'markOpen' : 'notCompleted')}: ${entry.title}`);
      checkbox.addEventListener('change', () => {
        let updatedAt;
        try { updatedAt = updateTime(entry); } catch { checkbox.checked = entry.done; notify('clockError'); return; }
        const changed = { ...entry, done: checkbox.checked, updatedAt };
        if (commit(state.entries.map(current => current.id === entry.id ? changed : current))) {
          renderEntries();
          const next = document.querySelector(`[data-id="${entry.id}"] input`);
          if (next) next.focus(); else $('filter').focus();
        } else checkbox.checked = entry.done;
      });
      completion.append(checkbox, element('span', '', t(entry.done ? 'completed' : 'open')));
      card.append(completion);
    }
    const bottom = element('div', 'entry-bottom');
    const stamp = element('time', '', dateFormat.format(new Date(entry.updatedAt)));
    stamp.dateTime = entry.updatedAt;
    stamp.title = `${t('updated')} ${stamp.textContent}`;
    bottom.append(stamp);
    const actions = element('div', 'entry-actions');
    const edit = element('button', 'icon-button');
    edit.append(icon('edit'));
    edit.type = 'button';
    edit.setAttribute('aria-label', `${t('edit')}: ${entry.title}`);
    edit.title = t('edit');
    edit.disabled = Boolean(state.blocked);
    edit.addEventListener('click', () => guardDraft(() => editEntry(entry)));
    const remove = element('button', 'icon-button danger');
    remove.append(icon('trash'));
    remove.type = 'button';
    remove.setAttribute('aria-label', `${t('remove')}: ${entry.title}`);
    remove.title = t('remove');
    remove.disabled = Boolean(state.blocked);
    const askDelete = () => confirmAction('deleteTitle', 'deleteDescription', 'deleteConfirm', entry.title, () => {
      if (commit(state.entries.filter(current => current.id !== entry.id))) {
        state.undo = entry;
        if (state.editing === entry.id) resetForm();
        renderEntries();
        notify('deleted', true);
        $('undo').focus();
      }
    });
    // Undo restores the saved entry, not changes still in the composer.
    remove.addEventListener('click', () => { if (state.editing === entry.id) guardDraft(askDelete); else askDelete(); });
    actions.append(edit, remove); bottom.append(actions); card.append(bottom); $('entry-list').append(card);
  }
}

function updateTime(entry) {
  // Imported archives can come from a device with a clock ahead of this one.
  return nextTimestamp(entry?.updatedAt);
}

function newID() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function setKind(kind) {
  document.querySelector(`input[name="kind"][value="${kind}"]`).checked = true;
  $('supply-fields').hidden = kind !== 'supply';
  $('entry-quantity').disabled = kind !== 'supply';
  $('entry-unit').disabled = kind !== 'supply';
}

function resetForm() {
  $('entry-form').reset();
  state.editing = null;
  renderComposerState();
  $('entry-extra').open = false;
  $('form-error').hidden = true;
  setKind('note');
}

function readDraft() {
  return {
    kind: document.querySelector('input[name="kind"]:checked').value,
    title: $('entry-title').value, body: $('entry-details').value,
    quantity: $('entry-quantity').value, unit: $('entry-unit').value,
  };
}

// Several actions replace or reload the composer. Each must ask first, because
// text typed but not yet saved has no copy anywhere and no undo.
function guardDraft(action) {
  if (!draftDiffers(readDraft(), state.entries.find(entry => entry.id === state.editing) || null)) { action(); return; }
  confirmAction('discardTitle', 'discardDescription', 'discardConfirm', $('entry-title').value.trim(), action);
}

function editEntry(entry) {
  state.editing = entry.id;
  $('entry-title').value = entry.title;
  $('entry-details').value = entry.body;
  $('entry-quantity').value = entry.quantity;
  $('entry-unit').value = entry.unit;
  setKind(entry.kind);
  renderComposerState();
  $('entry-extra').open = Boolean(entry.body);
  $('form-error').hidden = true;
  $('entry-title').focus();
  $('form-heading').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
}

function formError(key) {
  $('form-error').textContent = t(key);
  $('form-error').hidden = false;
}

$('entry-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!state.editing && state.entries.length >= MAX_ENTRIES) { formError('maxEntries'); return; }
  const kind = document.querySelector('input[name="kind"]:checked').value;
  const old = state.entries.find(entry => entry.id === state.editing);
  let now;
  try { now = updateTime(old); } catch { formError('clockError'); return; }
  const entry = {
    id: old?.id || newID(), kind,
    title: $('entry-title').value.trim(), body: $('entry-details').value.trim(),
    quantity: kind === 'supply' ? Number($('entry-quantity').value) : 0,
    unit: kind === 'supply' ? $('entry-unit').value.trim() : '',
    done: kind === 'supply' ? Boolean(old?.done) : false, createdAt: old?.createdAt || now, updatedAt: now,
  };
  if (!entry.title || (kind === 'supply' && !$('entry-quantity').value)) { formError('invalidForm'); return; }
  const next = old ? state.entries.map(current => current.id === old.id ? entry : current) : [entry, ...state.entries];
  if (commit(next)) {
    resetForm(); renderEntries(); notify(state.persisted ? 'saved' : 'savedMemory'); $('entry-title').focus();
  }
});

document.querySelectorAll('input[name="kind"]').forEach(input => input.addEventListener('change', () => setKind(input.value)));
$('cancel-edit').addEventListener('click', () => { resetForm(); $('entry-title').focus(); });
$('help-button').addEventListener('click', () => {
  $('help-dialog').showModal();
  $('help-close').focus();
});
$('help-dialog').addEventListener('close', () => $('help-button').focus());
$('language').addEventListener('change', () => {
  state.language = $('language').value;
  commit(state.entries);
  renderLanguage();
  // A language chosen in the app takes precedence over the incoming guide link.
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
  }
});
$('search').addEventListener('input', renderEntries);
$('filter').addEventListener('change', renderEntries);
$('reset-filters').addEventListener('click', () => { $('search').value = ''; $('filter').value = 'all'; renderEntries(); $('search').focus(); });
$('export-json').addEventListener('click', () => {
  download(JSON.stringify(makeBackup(state.entries, state.language), null, 2) + '\n', `pocketfield-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
  notify('exportDone');
});
$('export-csv').addEventListener('click', () => {
  download(toCSV(state.entries), `pocketfield-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
  notify('csvDone');
});
$('import-json').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async () => {
  const file = $('import-file').files?.[0];
  $('import-file').value = '';
  if (!file) return;
  try {
    if (file.size > MAX_IMPORT_BYTES) throw new Error('File too large');
    const backup = parseBackup(await file.text());
    let merged;
    try { merged = mergeEntries(state.entries, backup.entries); } catch { notify('importTooMany'); return; }
    const uniqueIDs = new Set([...state.entries, ...backup.entries].map(entry => entry.id)).size;
    const conflicts = merged.length - uniqueIDs;
    const counts = `${backup.entries.length} ${t('entries').toLocaleLowerCase()} → ${merged.length} ${t('entries').toLocaleLowerCase()}`;
    guardDraft(() => confirmAction('importTitle', 'importHelp', 'importConfirm', `${counts}${conflicts ? ` · ${conflicts} ${t('conflictCopies')}` : ''}`, () => {
      if (commit(merged)) { state.undo = null; resetForm(); renderEntries(); notify(state.persisted ? 'imported' : 'savedMemory'); }
    }));
  } catch { notify('importInvalid'); }
});
$('confirm-dialog').addEventListener('close', () => {
  const action = dialogAction;
  dialogAction = null;
  if ($('confirm-dialog').returnValue === 'confirm') action?.();
});
$('undo').addEventListener('click', () => {
  if (!state.undo) return;
  if (state.entries.length >= MAX_ENTRIES) { notify('maxEntries'); return; }
  if (commit([...state.entries.filter(entry => entry.id !== state.undo.id), state.undo])) {
    state.undo = null; renderEntries(); notify('undone'); $('entry-title').focus();
  }
});
$('dismiss-notice').addEventListener('click', () => { $('notice').hidden = true; state.undo = null; });
$('recover').addEventListener('click', () => download(state.corruptRaw || '', 'pocketfield-recovery.json', 'application/json'));
$('reset-storage').addEventListener('click', () => confirmAction('resetTitle', 'resetDescription', 'resetConfirm', '', () => {
  try {
    localStorage.removeItem(STORAGE_KEY); state.lastSavedRaw = null; state.blocked = null; state.corruptRaw = null; state.entries = []; state.persisted = true;
    resetForm(); renderLanguage();
  } catch { state.persisted = false; showStatus(); }
}));
$('reload').addEventListener('click', () => guardDraft(() => window.location.reload()));
window.addEventListener('storage', event => {
  if ((event.key === STORAGE_KEY || event.key === null) && event.newValue !== state.lastSavedRaw) {
    state.blocked = 'conflict'; showStatus(); renderEntries();
  }
});
window.addEventListener('online', showStatus);
window.addEventListener('offline', showStatus);

async function setupOffline() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) { state.offline = 'offlineUnsupported'; showStatus(); return; }
  try {
    const registration = await navigator.serviceWorker.register('./service-worker.js', { scope: './' });
    if (!registration.active) {
      await new Promise((resolve, reject) => {
        const worker = registration.installing || registration.waiting;
        if (!worker) { reject(new Error('No offline worker')); return; }
        const timeout = setTimeout(() => reject(new Error('Offline setup timed out')), 20000);
        const check = () => {
          if (worker.state === 'activated') { clearTimeout(timeout); resolve(); }
          if (worker.state === 'redundant') { clearTimeout(timeout); reject(new Error('Offline installation failed')); }
        };
        worker.addEventListener('statechange', check);
        check();
      });
    }
    // An active worker means its entire pre-cache transaction succeeded.
    state.offline = 'offlineReady'; showStatus();
  } catch { state.offline = 'offlineUnavailable'; showStatus(); }
}

load();
// Opening a localized link must never write to, or replace, an existing fieldbook.
const requestedLanguage = new URLSearchParams(location.search).get('lang');
if (requestedLanguage === 'vi' || requestedLanguage === 'en') state.language = requestedLanguage;
setKind('note');
renderLanguage();
setupOffline();
