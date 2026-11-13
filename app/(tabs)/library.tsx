import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import library from '@/content/books/library.json';
import { allPositions, type Position } from '@/data/repos/library';
import { minutesFor } from '@/core/readingSpeed';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// Public-domain books you can read on the phone. Tapping one opens it where you stopped.
export default function Library() {
  const { c } = useTheme();
  const [positions, setPositions] = useState<Record<string, Position>>({});
  const wpm = usePrefs((s) => s.prefs.wpm);
  useFocusEffect(
    useCallback(() => {
      allPositions().then(setPositions).catch(console.error);
    }, []),
  );

  return (
    <Screen title="Library">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <Body>Public-domain books, stored on your phone.</Body>
        {/* An easy way in: a random chapter of a random book, opened at a random paragraph. Your saved places stay put. */}
        <Button
          label="Open a random page"
          variant="outline"
          onPress={() => {
            const b = library.books[Math.floor(Math.random() * library.books.length)];
            router.push(`/book/${b.id}/${Math.floor(Math.random() * b.chapters.length)}?random=1` as Href);
          }}
        />
        {library.books.map((b) => {
          const pos = positions[b.id];
          const where = pos ? b.chapters[pos.chapter]?.title : null;
          const words = b.chapters.reduce((n, ch) => n + ch.words, 0);
          return (
            <Pressable
              key={b.id}
              accessibilityRole="button"
              accessibilityLabel={`${b.title}, ${b.author}${where ? `. Continue at ${where}` : ''}`}
              onPress={() => router.push(`/book/${b.id}` as Href)}
              style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}
            >
              <Text style={[styles.title, { color: c.text }]}>{b.title}</Text>
              <Text style={[styles.meta, { color: c.text2 }]}>
                {b.author}
                {b.translator ? `, translated by ${b.translator}` : ''}
              </Text>
              <Text style={[styles.meta, { color: c.text2 }]}>
                {b.chapters.length > 1 ? `${b.chapters.length} chapters, ` : ''}about {minutesFor(words, wpm)} minutes
                {where ? `. Continue at ${where}.` : ''}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingBottom: space.xl },
  card: { minHeight: touch.mainButton, borderWidth: 1, borderRadius: radius.row, padding: space.lg, gap: space.xs },
  // shortcut: a title that only just fits got an empty second line on the Pixel 7 (Douglass); a little room on the right
  // keeps titles off that edge. Not yet checked on the phone; if the gap stays, measure with onTextLayout.
  title: { fontFamily: fonts.card, fontSize: type.readerBody.size, lineHeight: type.readerBody.line, paddingRight: space.xs },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
});
