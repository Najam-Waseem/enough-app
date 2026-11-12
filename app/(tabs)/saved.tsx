import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { cleanQuery, countLabel } from '@/core/search';
import { listEntries, type Entry } from '@/data/repos/journal';
import { listHighlights, listSavedQuotes, NOTE_MAX, setNote, type SavedHighlight, type SavedQuote } from '@/data/repos/saved';
import { searchAll, type SearchResult } from '@/data/repos/search';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

const dateOf = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

export default function Saved() {
  const { c } = useTheme();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [highlights, setHighlights] = useState<SavedHighlight[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<SearchResult | null>(null);
  const [editing, setEditing] = useState<{ key: string; text: string } | null>(null);

  const load = useCallback(() => {
    Promise.all([listSavedQuotes(), listHighlights(), listEntries()])
      .then(([q, h, e]) => {
        setQuotes(q);
        setHighlights(h);
        setEntries(e);
      })
      .catch(console.error);
  }, []);
  useFocusEffect(load);

  const saveNote = async (kind: 'quote' | 'highlight', id: string | number) => {
    if (!editing) return;
    await setNote(kind, id, editing.text);
    setEditing(null);
    load();
  };

  // Search as you type; a later query wins over an earlier one that finishes late.
  useEffect(() => {
    const q = cleanQuery(query);
    if (!q) return setFound(null);
    let live = true;
    searchAll(q).then((r) => live && setFound(r)).catch(console.error);
    return () => {
      live = false;
    };
  }, [query]);

  const card = { backgroundColor: c.surface, borderColor: c.border };
  const head = [styles.head, { color: c.text2 }];
  // A plain function, not a component, so the note box keeps its focus while you type.
  const renderCard = (key: string | number, text: string, meta: string, note?: { kind: 'quote' | 'highlight'; id: string | number; value?: string | null }) => {
    const noteKey = note && `${note.kind}:${note.id}`;
    const open = !!note && editing?.key === noteKey;
    return (
      <View key={key} style={[styles.card, card]}>
        <Text style={[styles.text, { color: c.text }]}>{text}</Text>
        <Text style={[styles.meta, { color: c.text2 }]}>{meta}</Text>
        {note?.value && !open && <Text style={[styles.note, { color: c.text }]}>{note.value}</Text>}
        {note && open && (
          <>
            <TextInput
              accessibilityLabel="Your note"
              placeholder="A short note"
              placeholderTextColor={c.text2}
              multiline
              autoFocus
              maxLength={NOTE_MAX}
              value={editing?.text ?? ''}
              onChangeText={(t) => setEditing({ key: noteKey!, text: t })}
              style={[styles.noteInput, { color: c.text, backgroundColor: c.bg, borderColor: c.border }]}
            />
            <Button label="Save note" onPress={() => void saveNote(note.kind, note.id).catch(console.error)} />
            <Button label="Cancel" variant="text" onPress={() => setEditing(null)} />
          </>
        )}
        {note && !open && (
          <Button label={note.value ? 'Edit note' : 'Add a note'} variant="text" onPress={() => setEditing({ key: noteKey!, text: note.value ?? '' })} />
        )}
      </View>
    );
  };
  // Unchecked quotes say so wherever they appear, as on the deck.
  const quoteMeta = (q: SavedQuote) => `${q.author}${q.work_id ? `, ${q.work_id}` : ''}${q.status === 'unchecked' ? '. Unverified' : ''}`;
  const readTitle = (h: SavedHighlight) => h.book_title ?? h.body_md?.match(/^# (.+)$/m)?.[1] ?? 'Read';

  const shown = found ?? { quotes: { items: quotes, total: quotes.length }, highlights: { items: highlights, total: highlights.length }, entries: { items: entries, total: entries.length } };
  const none = shown.quotes.total + shown.highlights.total + shown.entries.total === 0;
  const label = (title: string, g: { items: unknown[]; total: number }) => (found ? `${title}. ${countLabel(g.items.length, g.total)}` : title);

  return (
    <Screen title="Saved">
      <TextInput
        accessibilityLabel="Search quotes, highlights, notes and your journal"
        placeholder="Search quotes, highlights, notes, journal"
        placeholderTextColor={c.text2}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.border }]}
      />
      {!found && <Button label="Write in your journal" variant="outline" onPress={() => router.push('/journal')} />}
      {!found && <Button label="Your week" variant="outline" onPress={() => router.push('/review' as Href)} />}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        {none && <Body>{found ? 'Nothing matches that.' : 'Nothing saved yet.'}</Body>}

        {shown.quotes.total > 0 && <Text style={head}>{label('Quotes', shown.quotes)}</Text>}
        {shown.quotes.items.map((q) => renderCard(q.id, q.text, quoteMeta(q), found ? undefined : { kind: 'quote', id: q.id, value: q.note }))}

        {shown.highlights.total > 0 && <Text style={head}>{label('Highlights', shown.highlights)}</Text>}
        {shown.highlights.items.map((h) => renderCard(h.id, h.text, readTitle(h), found ? undefined : { kind: 'highlight', id: h.id, value: h.note }))}

        {shown.entries.total > 0 && <Text style={head}>{label('Journal', shown.entries)}</Text>}
        {shown.entries.items.map((e) => renderCard(e.id, e.body, dateOf(e.created_at)))}

        {found && (found.quotes.total > found.quotes.items.length || found.entries.total > found.entries.items.length || found.highlights.total > found.highlights.items.length) && (
          <Body>Add a word to narrow it down.</Body>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingBottom: space.xl },
  head: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line, marginTop: space.md },
  card: { borderWidth: 1, borderRadius: radius.row, padding: space.lg, gap: space.sm },
  text: { fontFamily: fonts.card, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  note: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line },
  noteInput: {
    minHeight: touch.mainButton * 2,
    borderWidth: 1,
    borderRadius: radius.row,
    padding: space.md,
    textAlignVertical: 'top',
    fontFamily: fonts.sans,
    fontSize: type.ui.size,
    lineHeight: type.ui.line,
  },
  input: {
    minHeight: touch.min,
    borderWidth: 1,
    borderRadius: radius.row,
    paddingHorizontal: space.lg,
    fontFamily: fonts.sans,
    fontSize: type.ui.size,
    lineHeight: type.ui.line,
  },
});
