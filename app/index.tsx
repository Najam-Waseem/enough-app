import { Redirect, type Href } from 'expo-router';
import { usePrefs } from '@/store/prefs';

// First run goes through onboarding once; after that the app opens on Today.
export default function Index() {
  const onboarded = usePrefs((s) => s.prefs.onboarded);
  return <Redirect href={(onboarded ? '/today' : '/onboarding') as Href} />;
}
