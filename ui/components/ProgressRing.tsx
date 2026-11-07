import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';

const SIZE = 64;
const STROKE = 6;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

// Accent on a neutral track. Never red, whatever the progress.
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const { c } = useTheme();
  const frac = total > 0 ? Math.min(done / total, 1) : 0;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${done} of ${total} done today`}>
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={c.track} strokeWidth={STROKE} fill="none" />
        {frac > 0 && (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            stroke={c.accent}
            strokeWidth={STROKE}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${CIRC * frac} ${CIRC}`}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        )}
      </Svg>
    </View>
  );
}
