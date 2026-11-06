import { sql as m0001 } from './0001_init';

// Order matters. Index + 1 is the schema version stored in PRAGMA user_version.
export const migrations: string[] = [m0001];
