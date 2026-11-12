import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { dayNumber, localDate } from '@/core/dates';
import { addEntry, journalPrompts, type Prompt } from '@/data/repos/journal';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// One prompt a day, free text. The prompt rotates by date, so it is the same all day.
export default function Journal() {
  const { c } = useTheme();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    journalPrompts()
      .then((ps) => setPrompt(ps.length ? ps[dayNumber(localDate()) % ps.length] : null))
      .catch(console.error);
  }, []);

  const save = async () => {
    if (text.trim()) await addEntry(prompt?.id ?? null, text.trim());
    router.back();
  };

  return (
    <Screen bottom>
      <View style={styles.top}>
        <Button label="Close" variant="text" onPress={() => router.back()} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={[styles.prompt, { color: c.text }]}>
          {prompt?.text ?? 'Write a line about today.'}
        </Text>
        <TextInput
          accessibilityLabel="Your entry"
          placeholder="Write here"
          placeholderTextColor={c.text2}
          multiline
          value={text}
          onChangeText={setText}
          style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.border }]}
        />
      </ScrollView>
      <Button label="Save" onPress={() => save().catch(console.error)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row' },
  content: { gap: space.lg, paddingVertical: space.lg },
  prompt: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  input: {
    minHeight: touch.mainButton * 4,
    borderWidth: 1,
    borderRadius: radius.row,
    padding: space.lg,
    textAlignVertical: 'top',
    fontFamily: fonts.sans,
    fontSize: type.ui.size,
    lineHeight: type.ui.line,
  },
});
