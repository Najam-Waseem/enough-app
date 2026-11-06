import { useEffect, useState } from 'react';
import { countQuotes } from '@/data/repos/quotes';
import { Body, Screen } from '@/ui/components/Screen';

export default function Today() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    countQuotes().then(setCount).catch(() => setCount(0));
  }, []);

  return (
    <Screen title="Today">
      <Body>{count === null ? ' ' : `${count} quotes are ready.`}</Body>
    </Screen>
  );
}
