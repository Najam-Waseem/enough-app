import { useEffect, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import library from '@/content/books/library.json';
import { bookTexts, type BookText } from '@/content/books/texts';
import { loadPosition, savePosition } from '@/data/repos/library';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, space, type } from '@/ui/tokens';

// One chapter of a book. Your place is saved as you scroll, so the book opens where you stopped.
export default function Chapter() {
  const { c } = useTheme();
  const { id, ch } = useLocalSearchParams<{ id: string; ch: string }>();
  const index = Number(ch);
  const size = usePrefs((s) => s.prefs.readerSize);
  const font = fonts[usePrefs((s) => s.prefs.readerFont)];
  const meta = library.books.find((b) => b.id === id);
  const [text, setText] = useState<BookText | null>(null);
  const scroll = useRef<ScrollView>(null);
  const y = useRef(0);
  const restore = useRef<number | null>(null); // where to scroll once the text has been laid out

  useEffect(() => {
    // The text is read from the app's files when the chapter opens, then your saved place is looked up.
    const load = bookTexts[id];
    if (load) setText(load());
    loadPosition(id)
      .then((p) => {
        restore.current = p && p.chapter === index ? p.y : 0;
        if (restore.current > 0) scroll.current?.scrollTo({ y: restore.current, animated: false });
      })
      .catch(console.error);
    // Remember the place when you leave, even if you never stopped scrolling.
    return () => void savePosition(id, index, y.current).catch(console.error);
  }, [id, index]);

  const chapter = text?.chapters[index];
  if (!meta || !chapter)
    return (
      <Screen title="Book">
        <Body>{text ? "This chapter isn't available." : ' '}</Body>
      </Screen>
    );

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    y.current = e.nativeEvent.contentOffset.y;
  };
  const saveNow = () => void savePosition(id, index, y.current).catch(console.error);
  const next = index + 1 < meta.chapters.length;

  return (
    <Screen bottom>
      <View style={styles.top}>
        <Button label="Back" variant="text" onPress={() => router.back()} />
        <Text style={[styles.where, { color: c.text2 }]} numberOfLines={1}>
          {meta.title}
        </Text>
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.content}
        scrollEventThrottle={200}
        onScroll={onScroll}
        onScrollEndDrag={saveNow}
        onMomentumScrollEnd={saveNow}
        onContentSizeChange={() => {
          if (restore.current) {
            scroll.current?.scrollTo({ y: restore.current, animated: false });
            restore.current = null;
          }
        }}
      >
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          {chapter.title}
        </Text>
        {chapter.paragraphs.map((p, k) => (
          <Text key={k} style={[styles.body, { color: c.text, fontFamily: font, fontSize: size, lineHeight: Math.round(size * 1.6) }]}>
            {p}
          </Text>
        ))}
        <View style={styles.end}>
          {next ? (
            <Button
              label={`Next: ${meta.chapters[index + 1].title}`}
              onPress={() => {
                saveNow();
                router.replace(`/book/${id}/${index + 1}` as Href);
              }}
            />
          ) : (
            <Body>That's the end of the book.</Body>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  where: { flex: 1, textAlign: 'right', fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  content: { gap: space.lg, paddingVertical: space.lg },
  title: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  body: { fontFamily: fonts.serif },
  end: { marginTop: space.lg },
});
