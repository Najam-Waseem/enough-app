import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useFocusEffect, useLocalSearchParams, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import library from '@/content/books/library.json';
import { loadPosition, type Position } from '@/data/repos/library';
import { minutesFor } from '@/core/readingSpeed';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { Row } from '@/ui/components/Row';
import { fonts, space, type } from '@/ui/tokens';

export default function Book() {
  const { c } = useTheme();
  const wpm = usePrefs((s) => s.prefs.wpm);
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = library.books.find((b) => b.id === id);
  const [pos, setPos] = useState<Position | null>(null);
  useFocusEffect(
    useCallback(() => {
      loadPosition(id).then(setPos).catch(console.error);
    }, [id]),
  );

  if (!book)
    return (
      <Screen title="Book">
        <Body>This book isn't available.</Body>
      </Screen>
    );
  // A book with one chapter opens straight into it.
  if (book.chapters.length === 1) return <Redirect href={`/book/${id}/0` as Href} />;

  const open = (i: number) => router.push(`/book/${id}/${i}` as Href);
  return (
    <Screen bottom>
      <Button label="Back" variant="text" onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
        {book.title}
      </Text>
      <Text style={[styles.meta, { color: c.text2 }]}>
        {book.author}
        {book.translator ? `, translated by ${book.translator}` : ''}
      </Text>
      {pos && book.chapters[pos.chapter] && <Button label={`Continue at ${book.chapters[pos.chapter].title}`} onPress={() => open(pos.chapter)} />}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {book.chapters.map((ch, i) => (
          <Row key={i} title={ch.title} detail={`${minutesFor(ch.words, wpm)} min`} onPress={() => open(i)} />
        ))}
        <View style={{ height: space.lg }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  list: { gap: space.sm, paddingTop: space.md },
});
