import { sql as m0001 } from './0001_init';
import { sql as m0002 } from './0002_session_items';
import { sql as m0003 } from './0003_recall_done';
import { sql as m0004 } from './0004_read_locator';
import { sql as m0005 } from './0005_drop_q008';
import { sql as m0006 } from './0006_news';
import { sql as m0007 } from './0007_saved_note';
import { sql as m0008 } from './0008_videos';

// Order matters. Index + 1 is the schema version stored in PRAGMA user_version.
export const migrations: string[] = [m0001, m0002, m0003, m0004, m0005, m0006, m0007, m0008];
