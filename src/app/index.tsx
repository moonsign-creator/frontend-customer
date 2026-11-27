import { Redirect } from 'expo-router';
import { useApp } from '@/lib/store';

export default function Index() {
  const { loggedIn, profiles } = useApp();
  if (!loggedIn) return <Redirect href="/onboarding/language" />;
  if (!profiles.length) return <Redirect href="/onboarding/profile" />;
  return <Redirect href="/(tabs)" />;
}
