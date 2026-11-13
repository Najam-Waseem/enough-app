// The backup file: your own data only (saves, highlights, journal, sessions, urge presses, recall cards and
// reviews, and your preferences). Quotes, reads and books come with the app, so they are not in it.
export const BACKUP_VERSION = 1;

type Cell = string | number | null;
export type Row = Record<string, Cell>;

// The columns each table may carry. Anything else in a file is ignored, so a bad file cannot write elsewhere.
export const BACKUP_TABLES = {
  saved: ['id', 'ref_type', 'ref_id', 'created_at', 'note'],
  highlights: ['id', 'ref_type', 'ref_id', 'anchor', 'text', 'note', 'created_at'],
  journal_entries: ['id', 'prompt_id', 'body', 'created_at'],
  checkins: ['id', 'date', 'kind', 'text'],
  sessions: ['id', 'date', 'minutes_read', 'items_done', 'completed'],
  session_items: ['date', 'kind', 'ref_id', 'ts'],
  urge_events: ['id', 'ts', 'choice', 'seconds_paused'],
  srs_cards: ['id', 'ref_type', 'ref_id', 'step', 'due', 'last_rating', 'retired'],
  reviews: ['id', 'srs_card_id', 'ts', 'rating', 'recall_text'],
  reading_position: ['book_id', 'chapter_id', 'position', 'updated_at'],
} as const;
export type BackupTable = keyof typeof BACKUP_TABLES;
export const TABLE_ORDER = Object.keys(BACKUP_TABLES) as BackupTable[]; // srs_cards before reviews

// Only these preference keys travel with a backup; internal markers stay out.
export const BACKUP_SETTING_KEYS = ['deck_size', 'recall_cap', 'curated_share', 'reminder_minutes', 'theme', 'reader_size', 'onboarded', 'swap_from', 'reading_wpm', 'news_on', 'reader_font', 'watch_on', 'reduce_motion'] as const;

export type Backup = {
  app: 'enough';
  version: number;
  exported_at: string;
  tables: Record<BackupTable, Row[]>;
  settings: Record<string, string>;
};

export function buildBackup(tables: Record<BackupTable, Row[]>, settings: Record<string, string>, now: Date): Backup {
  return { app: 'enough', version: BACKUP_VERSION, exported_at: now.toISOString(), tables, settings };
}

export function backupFileName(now: Date): string {
  return `enough-backup-${now.toISOString().slice(0, 10)}.json`;
}

// Reads a backup file's text. Returns the clean backup or a plain-language reason it cannot be used.
export function parseBackup(text: string): { ok: true; backup: Backup } | { ok: false; reason: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: "This file isn't a backup from Enough." };
  }
  const o = raw as { app?: unknown; version?: unknown; exported_at?: unknown; tables?: unknown; settings?: unknown } | null;
  if (!o || o.app !== 'enough' || typeof o.tables !== 'object' || o.tables === null) return { ok: false, reason: "This file isn't a backup from Enough." };
  if (o.version !== BACKUP_VERSION) return { ok: false, reason: 'This backup comes from a different version of Enough.' };

  const tables = {} as Record<BackupTable, Row[]>;
  for (const name of TABLE_ORDER) {
    const rows = (o.tables as Record<string, unknown>)[name];
    if (rows !== undefined && !Array.isArray(rows)) return { ok: false, reason: `The backup is damaged (${name}).` };
    tables[name] = [];
    for (const r of (rows as unknown[]) ?? []) {
      if (typeof r !== 'object' || r === null) return { ok: false, reason: `The backup is damaged (${name}).` };
      const row: Row = {};
      for (const col of BACKUP_TABLES[name]) {
        const v = (r as Record<string, unknown>)[col];
        if (v === undefined || v === null) row[col] = null;
        else if (typeof v === 'string' || typeof v === 'number') row[col] = v;
        else return { ok: false, reason: `The backup is damaged (${name}).` };
      }
      tables[name].push(row);
    }
  }
  const settings: Record<string, string> = {};
  for (const k of BACKUP_SETTING_KEYS) {
    const v = (o.settings as Record<string, unknown> | undefined)?.[k];
    if (typeof v === 'string') settings[k] = v;
  }
  return { ok: true, backup: { app: 'enough', version: BACKUP_VERSION, exported_at: typeof o.exported_at === 'string' ? o.exported_at : '', tables, settings } };
}

export function countRows(b: Backup): number {
  return TABLE_ORDER.reduce((n, t) => n + b.tables[t].length, 0);
}
