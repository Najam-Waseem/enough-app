import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { CHECKIN_MAX, CHECKIN_PROMPTS, checkinDate, type CheckinKind } from '@/core/checkin';
import { saveCheckin } from '@/data/repos/checkins';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// One line, morning or evening. Optional: Back leaves nothing behind.
export default function Checkin() {
  const { c } = useTheme();
  const { kind: raw } = useLocalSearchParams<{ kind: string }>();
  const kind: CheckinKind = raw === 'evening' ? 'evening' : 'morning';
  const [text, setText] = useState('');

  const save = async () => {
    await saveCheckin(checkinDate(), kind, text);
    router.back();
  };

  return (
    <Screen title={kind === 'morning' ? 'Morning check-in' : 'Evening check-in'} bottom>
      <Text style={[styles.prompt, { color: c.text }]}>{CHECKIN_PROMPTS[kind]}</Text>
      <TextInput
        accessibilityLabel={CHECKIN_PROMPTS[kind]}
        placeholder="A word or a line"
        placeholderTextColor={c.text2}
        autoFocus
        maxLength={CHECKIN_MAX}
        value={text}
        onChangeText={setText}
        style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.border }]}
      />
      <Button label="Save" onPress={() => void save().catch(console.error)} />
      <Button label="Back" variant="text" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  prompt: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  input: {
    minHeight: touch.mainButton,
    borderWidth: 1,
    borderRadius: radius.row,
    paddingHorizontal: space.lg,
    fontFamily: fonts.sans,
    fontSize: type.ui.size,
    lineHeight: type.ui.line,
  },
});
