import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';

// Progress through the day's set. Takes the sky card's colours when it sits on one. Never red, whatever the progress.
export function ProgressRing({ done, total, stroke, track, size = 64 }: { done: number; total: number; stroke?: string; track?: string; size?: number }) {
  const { c } = useTheme();
  const SIZE = size;
  const STROKE = Math.round(size / 9);
  const R = (SIZE - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;
  const frac = total > 0 ? Math.min(done / total, 1) : 0;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${done} of ${total} done today`}>
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={track ?? c.track} strokeWidth={STROKE} fill="none" />
        {frac > 0 && (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            stroke={stroke ?? c.accent}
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
