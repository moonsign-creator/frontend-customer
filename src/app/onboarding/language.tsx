import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Screen, s } from '@/components/ui';
import { useApp } from '@/lib/store';
import { colors, radius } from '@/lib/theme';
import type { Lang } from '@/lib/data';

const OPTIONS: { id: Lang; label: string; native: string }[] = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

export default function Language() {
  const { lang, setLang, t, loadDemo } = useApp();
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', marginTop: 32, marginBottom: 36 }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="moon" size={40} color={colors.gold} />
        </View>
        <Text style={[s.h1, { marginTop: 16, fontSize: 28 }]}>Moon Sign Astro</Text>
        <Text style={s.sub}>Astrology & Tarot consultations</Text>
      </View>
      <Text style={s.h2}>{t('Choose your language')}</Text>
      {OPTIONS.map((o) => (
        <Pressable
          key={o.id}
          onPress={() => setLang(o.id)}
          style={{ flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: radius.lg, borderWidth: 2, marginBottom: 12, backgroundColor: colors.white, borderColor: lang === o.id ? colors.primary : colors.line }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>{o.native}</Text>
            <Text style={s.small}>{o.label}</Text>
          </View>
          <Ionicons name={lang === o.id ? 'radio-button-on' : 'radio-button-off'} size={24} color={lang === o.id ? colors.primary : colors.faint} />
        </Pressable>
      ))}
      <Text style={[s.small, { marginBottom: 24 }]}>{t('You can change this any time from Account.')}</Text>
      <Button title={t('Continue')} onPress={() => router.push('/onboarding/phone')} />
      <Button
        title="Explore with demo account"
        variant="ghost"
        style={{ marginTop: 8 }}
        onPress={() => { loadDemo(); router.replace('/(tabs)'); }}
      />
    </Screen>
  );
}
