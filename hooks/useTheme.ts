import { useColorScheme } from 'react-native';
import { colors, type Scheme } from '@/ui/tokens';

export function useTheme() {
  const scheme: Scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, c: colors[scheme] };
}
