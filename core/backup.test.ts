import { backupFileName, buildBackup, countRows, parseBackup, TABLE_ORDER, type BackupTable, type Row } from './backup';

const empty = () => Object.fromEntries(TABLE_ORDER.map((t) => [t, [] as Row[]])) as Record<BackupTable, Row[]>;
const sample = () => {
  const t = empty();
  t.saved = [{ id: 1, ref_type: 'quote', ref_id: 'q002', created_at: 1000, note: 'Read this when angry.' }];
  t.reviews = [{ id: 1, srs_card_id: 1, ts: 2000, rating: 'got', recall_text: null }];
  return buildBackup(t, { deck_size: '5', theme: 'dark' }, new Date('2026-11-09T10:00:00Z'));
};

describe('backup file', () => {
  it('round-trips through text', () => {
    const r = parseBackup(JSON.stringify(sample()));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.backup.tables.saved).toEqual([{ id: 1, ref_type: 'quote', ref_id: 'q002', created_at: 1000, note: 'Read this when angry.' }]);
      expect(r.backup.tables.reviews[0].rating).toBe('got');
      expect(r.backup.settings).toEqual({ deck_size: '5', theme: 'dark' });
      expect(countRows(r.backup)).toBe(2);
    }
  });

  it('names the file by date', () => {
    expect(backupFileName(new Date('2026-11-09T23:59:00Z'))).toBe('enough-backup-2026-11-09.json');
  });

  it('refuses things that are not a backup', () => {
    expect(parseBackup('not json').ok).toBe(false);
    expect(parseBackup('{"app":"other","version":1,"tables":{}}').ok).toBe(false);
    expect(parseBackup('[]').ok).toBe(false);
    expect(parseBackup('null').ok).toBe(false);
  });

  it('refuses another version', () => {
    const r = parseBackup(JSON.stringify({ ...sample(), version: 2 }));
    expect(r.ok).toBe(false);
  });

  it('refuses damaged rows', () => {
    const bad = { ...sample(), tables: { ...sample().tables, saved: ['oops'] } };
    expect(parseBackup(JSON.stringify(bad)).ok).toBe(false);
    const nested = { ...sample(), tables: { ...sample().tables, saved: [{ id: { x: 1 } }] } };
    expect(parseBackup(JSON.stringify(nested)).ok).toBe(false);
  });

  it('ignores unknown tables, unknown columns and unknown settings', () => {
    const file = { ...sample(), tables: { ...sample().tables, quotes: [{ id: 'x' }] }, settings: { deck_size: '5', evil: 'x', quotes_fetched_at: '1' } };
    file.tables.saved = [{ id: 1, ref_type: 'quote', ref_id: 'q1', created_at: 5, extra: 'drop me' } as unknown as Row];
    const r = parseBackup(JSON.stringify(file));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(Object.keys(r.backup.tables)).not.toContain('quotes');
      expect(r.backup.tables.saved[0]).toEqual({ id: 1, ref_type: 'quote', ref_id: 'q1', created_at: 5, note: null });
      expect(r.backup.settings).toEqual({ deck_size: '5' });
    }
  });
});
