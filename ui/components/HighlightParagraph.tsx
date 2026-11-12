import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { isMarked, sentenceAnchor, sentences } from '@/core/highlight';
import { radius, space, touch } from '@/ui/tokens';

// One paragraph of a read or a book. Tap a sentence to highlight it, tap again to remove it.
// TalkBack reads the paragraph as one item and offers an action to highlight all of it.
export function HighlightParagraph({
  text, base, marked, onToggle, textStyle, onLayout,
}: {
  text: string;
  base: string; // the paragraph's anchor, e.g. 'p3' or 'c2p3'
  marked: string[];
  onToggle: (anchor: string, text: string) => void;
  textStyle: TextStyle | TextStyle[];
  onLayout?: (y: number, height: number) => void;
}) {
  const { c } = useTheme();
  const parts = sentences(text);
  const whole = marked.includes(base);
  const any = whole || parts.some((_, i) => marked.includes(sentenceAnchor(base, i)));
  // Inside a paragraph highlighted whole, a tap removes that highlight rather than splitting it.
  const tap = (i: number) => (whole ? onToggle(base, text) : onToggle(sentenceAnchor(base, i), parts[i]));

  return (
    <View
      accessible
      accessibilityLabel={text}
      accessibilityState={{ selected: any }}
      accessibilityActions={[{ name: 'activate', label: whole ? 'Remove highlight' : 'Highlight paragraph' }]}
      onAccessibilityAction={() => onToggle(base, text)}
      onLayout={(e) => onLayout?.(e.nativeEvent.layout.y, e.nativeEvent.layout.height)}
      style={styles.para}
    >
      <Text style={textStyle}>
        {parts.map((s, i) => (
          <Text key={i}>
            <Text onPress={() => tap(i)} style={isMarked(marked, base, i) ? { backgroundColor: c.accentContainer } : undefined}>
              {s}
            </Text>
            {i < parts.length - 1 ? ' ' : ''}
          </Text>
        ))}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  para: { borderRadius: radius.row, padding: space.sm, minHeight: touch.min, justifyContent: 'center' },
});
