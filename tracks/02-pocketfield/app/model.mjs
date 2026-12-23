export const FORMAT = 'pocketfield-backup';
export const VERSION = 1;
export const MAX_ENTRIES = 1000;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const STORAGE_KEY = 'longtail.pocketfield.v1';

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function text(value, max, name, required = false) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
    throw new Error(`Invalid ${name}.`);
  }
  return value;
}

function date(value, name) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    throw new Error(`Invalid ${name}.`);
  }
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) throw new Error(`Invalid ${name}.`);
  return value;
}

export function validateEntry(value) {
  if (!object(value)) throw new Error('Invalid entry.');
  const id = text(value.id, 100, 'entry ID', true);
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('Invalid entry ID.');
  if (!['note', 'supply'].includes(value.kind)) throw new Error('Invalid entry kind.');
  const title = text(value.title, 120, 'title', true);
  const body = text(value.body, 3000, 'details');
  if (typeof value.done !== 'boolean') throw new Error('Invalid completion status.');
  if (!Number.isSafeInteger(value.quantity) || value.quantity < 0 || value.quantity > 999999) {
    throw new Error('Invalid quantity.');
  }
  const unit = text(value.unit, 30, 'unit');
  const createdAt = date(value.createdAt, 'creation date');
  const updatedAt = date(value.updatedAt, 'update date');
  if (updatedAt < createdAt) throw new Error('Update date precedes creation date.');
  // Construct an allowlisted object. Imported properties and prototypes never enter state.
  return { id, kind: value.kind, title, body, quantity: value.quantity, unit, done: value.done, createdAt, updatedAt };
}

export function validateBackup(value) {
  if (!object(value) || value.format !== FORMAT || value.version !== VERSION) throw new Error('Unsupported backup format.');
  if (!Array.isArray(value.entries) || value.entries.length > MAX_ENTRIES) throw new Error('Too many entries.');
  const entries = value.entries.map(validateEntry);
  if (new Set(entries.map(entry => entry.id)).size !== entries.length) throw new Error('Duplicate entry IDs.');
  const exportedAt = date(value.exportedAt, 'export date');
  const language = value.settings?.language;
  if (!['en', 'vi'].includes(language)) throw new Error('Invalid language.');
  const backup = { format: FORMAT, version: VERSION, exportedAt, entries, settings: { language } };
  // The app's pretty-printed export must always fit its own import limit,
  // including when a third party supplied an unusually compact JSON file.
  if (new TextEncoder().encode(JSON.stringify(backup, null, 2) + '\n').byteLength > MAX_IMPORT_BYTES) {
    throw new Error('Collection exceeds 2 MB.');
  }
  return backup;
}

export function parseBackup(json) {
  if (typeof json !== 'string' || new TextEncoder().encode(json).byteLength > MAX_IMPORT_BYTES) {
    throw new Error('Backup exceeds 2 MB.');
  }
  return validateBackup(JSON.parse(json));
}

export function makeBackup(entries, language, now = new Date().toISOString()) {
  return validateBackup({ format: FORMAT, version: VERSION, exportedAt: now, entries, settings: { language } });
}

export function nextTimestamp(previous, now = Date.now()) {
  if (!Number.isSafeInteger(now)) throw new Error('Invalid clock.');
  const next = Math.max(now, previous ? Date.parse(date(previous, 'previous update date')) + 1 : now);
  // Keep four-digit ISO years; an imported maximum date must fail visibly,
  // rather than make a real edit indistinguishable from the previous version.
  if (next < -62167219200000 || next > 253402300799999) throw new Error('Timestamp cannot advance within supported years.');
  return new Date(next).toISOString();
}

function sameEntry(first, second) {
  return JSON.stringify(first) === JSON.stringify(second);
}

function conflictID(entry) {
  let hash = 2166136261;
  for (const byte of new TextEncoder().encode(JSON.stringify(entry))) hash = Math.imul(hash ^ byte, 16777619) >>> 0;
  return `${entry.id.slice(0, 70)}-conflict-${hash.toString(16).padStart(8, '0')}`;
}

export function mergeEntries(current, incoming) {
  const merged = new Map(current.map(value => {
    const entry = validateEntry(value);
    return [entry.id, entry];
  }));
  for (const value of incoming) {
    const entry = validateEntry(value);
    const existing = merged.get(entry.id);
    if (!existing || entry.updatedAt > existing.updatedAt) merged.set(entry.id, entry);
    else if (entry.updatedAt === existing.updatedAt && !sameEntry(entry, existing)) {
      // Clock ties cannot determine whose content is newer. Preserve both.
      // Derived IDs make repeated imports idempotent; payload comparison also
      // handles hash collisions without discarding either version.
      const stem = conflictID(entry);
      let suffix = 0;
      let copy;
      while (true) {
        copy = { ...entry, id: suffix ? `${stem}-${suffix}` : stem };
        const priorCopy = merged.get(copy.id);
        if (!priorCopy || sameEntry(priorCopy, copy)) break;
        suffix += 1;
      }
      merged.set(copy.id, copy);
    }
  }
  if (merged.size > MAX_ENTRIES) throw new Error('Collection exceeds 1,000 entries.');
  return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

function normalizeDraft(draft) {
  // A note hides and clears the supply fields, so they cannot make it differ.
  const kind = draft.kind === 'supply' ? 'supply' : 'note';
  return {
    kind,
    title: String(draft.title ?? '').trim(),
    body: String(draft.body ?? '').trim(),
    quantity: kind === 'supply' ? String(draft.quantity ?? '').trim() : '',
    unit: kind === 'supply' ? String(draft.unit ?? '').trim() : '',
  };
}

// True when the composer holds text that saving has not yet stored: either a
// started new entry, or an edit that changed the entry being edited.
export function draftDiffers(draft, entry = null) {
  const current = normalizeDraft(draft);
  const baseline = normalizeDraft(entry ?? { kind: 'note', title: '', body: '', quantity: '', unit: '' });
  return Object.keys(current).some(key => current[key] !== baseline[key]);
}

export function filterEntries(entries, query, kind) {
  const term = query.trim().normalize('NFKC').toLocaleLowerCase();
  return entries.filter(entry => {
    if (kind === 'open' && (entry.kind !== 'supply' || entry.done)) return false;
    if (['note', 'supply'].includes(kind) && entry.kind !== kind) return false;
    return `${entry.title} ${entry.body} ${entry.unit}`.normalize('NFKC').toLocaleLowerCase().includes(term);
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
}

export function csvCell(value) {
  let cell = String(value ?? '');
  // Spreadsheet programs can interpret formulas even after leading whitespace.
  // Quote every cell and neutralize =, +, -, @, tab and carriage-return prefixes.
  if (/^[\s\uFEFF]*[=+\-@]/u.test(cell) || /^[\t\r\n]/u.test(cell)) cell = `'${cell}`;
  return `"${cell.replaceAll('"', '""')}"`;
}

export function toCSV(entries) {
  const headers = ['id', 'kind', 'title', 'details', 'quantity', 'unit', 'completed', 'created_at', 'updated_at'];
  const rows = entries.map(validateEntry).map(entry => [entry.id, entry.kind, entry.title, entry.body,
    entry.kind === 'supply' ? entry.quantity : '', entry.kind === 'supply' ? entry.unit : '',
    entry.kind === 'supply' ? entry.done : '', entry.createdAt, entry.updatedAt]);
  return '\uFEFF' + [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
