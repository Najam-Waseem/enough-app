import { useEffect, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import library from '@/content/books/library.json';
import { bookTexts, type BookText } from '@/content/books/texts';
import { loadPosition, savePosition } from '@/data/repos/library';
import { highlightAnchors, toggleHighlight } from '@/data/repos/saved';
import { localDate } from '@/core/dates';
import { decodePlace, encodePlace, offsetOf, placeAt, type Place } from '@/core/readingPlace';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { HighlightParagraph } from '@/ui/components/HighlightParagraph';
import { fonts, space, type } from '@/ui/tokens';

// One chapter of a book. Your place is saved as you scroll as the paragraph at the top and how far into it,
// so the book opens on the same text even after the text size or font changes.
export default function Chapter() {
  const { c } = useTheme();
  // random=1: a random page from the Library. It opens at a random paragraph and never moves your saved place.
  const { id, ch, random } = useLocalSearchParams<{ id: string; ch: string; random?: string }>();
  const visit = random === '1';
  const index = Number(ch);
  const size = usePrefs((s) => s.prefs.readerSize);
  const font = fonts[usePrefs((s) => s.prefs.readerFont)];
  const meta = library.books.find((b) => b.id === id);
  const [text, setText] = useState<BookText | null>(null);
  const [marked, setMarked] = useState<string[]>([]);
  const scroll = useRef<ScrollView>(null);
  const y = useRef(0);
  const tops = useRef<number[]>([]);
  const heights = useRef<number[]>([]);
  // Where to go once the text is laid out: a paragraph place, or an old pixel offset.
  const restore = useRef<Place | { y: number } | null>(null);

  const place = () => encodePlace(placeAt(tops.current, heights.current, y.current));
  useEffect(() => {
    // The text is read from the app's files when the chapter opens, then your saved place is looked up.
    const load = bookTexts[id];
    const loaded = load ? load() : null;
    setText(loaded);
    tops.current = [];
    heights.current = [];
    highlightAnchors(id, 'book').then(setMarked).catch(console.error);
    if (visit) {
      const n = loaded?.chapters[index]?.paragraphs.length ?? 0;
      restore.current = n > 0 ? { para: Math.floor(Math.random() * n), frac: 0 } : null;
      return;
    }
    loadPosition(id)
      .then((p) => {
        restore.current = p && p.chapter === index ? decodePlace(p.place) : null;
      })
      .catch(console.error);
    // Remember the place when you leave, even if you never stopped scrolling.
    return () => void savePosition(id, index, place()).catch(console.error);
  }, [id, index]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const saveNow = () => {
    if (!visit) savePosition(id, index, place()).catch(console.error);
  };
  const next = index + 1 < meta.chapters.length;
  // Scroll to the saved paragraph as soon as it has been laid out.
  const onParagraphLayout = (k: number, top: number, height: number) => {
    tops.current[k] = top;
    heights.current[k] = height;
    const r = restore.current;
    if (r && 'para' in r && r.para === k) {
      const to = offsetOf(r, tops.current, heights.current);
      if (to !== null) scroll.current?.scrollTo({ y: to, animated: false });
      restore.current = null;
    }
  };
  // A highlight is a sentence or a whole paragraph, and becomes a recall card like one in a read.
  const toggle = async (anchor: string, passage: string) => {
    const on = await toggleHighlight(id, anchor, passage, localDate(), 'book');
    setMarked((m) => (on ? [...m, anchor] : m.filter((a) => a !== anchor)));
  };

  return (
    <Screen bottom>
      <View style={styles.top}>
        <Button label="Back" variant="text" onPress={() => router.back()} />
        <Text style={[styles.where, { color: c.text2 }]} numberOfLines={1}>
          {meta.title}
        </Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}
        ref={scroll}
        contentContainerStyle={styles.content}
        scrollEventThrottle={200}
        onScroll={onScroll}
        onScrollEndDrag={saveNow}
        onMomentumScrollEnd={saveNow}
        onContentSizeChange={() => {
          const r = restore.current;
          if (r && 'y' in r) {
            if (r.y > 0) scroll.current?.scrollTo({ y: r.y, animated: false });
            restore.current = null;
          }
        }}
      >
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          {chapter.title}
        </Text>
        <Text style={[styles.hint, { color: c.text2 }]}>{visit ? 'A random page. ' : ''}Tap a sentence to highlight it.</Text>
        {chapter.paragraphs.map((p, k) => (
          <HighlightParagraph
            key={k}
            text={p}
            base={`c${index}p${k}`}
            marked={marked}
            onToggle={(anchor, passage) => void toggle(anchor, passage).catch(console.error)}
            onLayout={(top, height) => onParagraphLayout(k, top, height)}
            textStyle={[styles.body, { color: c.text, fontFamily: font, fontSize: size, lineHeight: Math.round(size * 1.6) }]}
          />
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
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  body: { fontFamily: fonts.serif },
  hint: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  end: { marginTop: space.lg },
});
