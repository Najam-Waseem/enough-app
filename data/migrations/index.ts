import { sql as m0001 } from './0001_init';
import { sql as m0002 } from './0002_session_items';

// Order matters. Index + 1 is the schema version stored in PRAGMA user_version.
export const migrations: string[] = [m0001, m0002];
