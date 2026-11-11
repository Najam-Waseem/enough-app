// Migration 0005: remove the Seneca seed q008, which has no source we can check (Najam, 11 Nov 2026).
// Kept when it was saved or has a recall card, so nothing the user made points at a missing quote.
export const sql = `
DELETE FROM quotes WHERE id = 'q008'
  AND id NOT IN (SELECT ref_id FROM saved WHERE ref_type = 'quote')
  AND id NOT IN (SELECT ref_id FROM srs_cards WHERE ref_type = 'quote');
`;
