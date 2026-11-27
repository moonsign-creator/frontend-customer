import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Card, Chip, H2, IconName, P, Row, s, Small } from '@/components/ui';
import { useActiveProfile, useApp } from '@/lib/store';
import {
  PERSONAL_DAY_MEANING, SIGNS, SIGNS_HI, SIGN_GLYPH, WEEKLY_HOROSCOPE, dailyHoroscope, fmtDay, fmtDuration, fmtTime,
  inr, moonSignIndex, personalDay, practitioner,
} from '@/lib/data';
import { colors, radius } from '@/lib/theme';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function Quick({ icon, label, onPress, tint }: { icon: IconName; label: string; onPress: () => void; tint: string }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 14, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: tint + '1A', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
        <Ionicons name={icon} size={22} color={tint} />
      </View>
      <Text style={{ fontSize: 12, fontWeight: '700', color: colors.ink, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export default function Home() {
  const { t, lang, profiles, setActiveProfile, balance, bookings, notifications } = useApp();
  const profile = useActiveProfile();
  if (!profile) return null;
  const signIdx = moonSignIndex(profile);
  const pd = personalDay(profile.dob);
  const now = Date.now();
  const next = bookings
    .filter((b) => b.status === 'upcoming' && b.service === 'astrology')
    .sort((a, b) => a.slotStart - b.slotStart)[0];
  const last = bookings
    .filter((b) => b.status === 'completed' && b.profileId === profile.id)
    .sort((a, b) => b.slotStart - a.slotStart)[0];
  const unread = notifications.filter((n) => !n.read).length;
  const nextProfile = next && profiles.find((p) => p.id === next.profileId);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.primaryDark }}>
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ backgroundColor: colors.primaryDark, padding: 16, paddingBottom: 56 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: '#C9C2F0', fontSize: 14 }}>{t(greeting())},</Text>
              <Text style={{ color: colors.white, fontSize: 22, fontWeight: '800' }}>{profiles.find((p) => p.relation === 'Self')?.name.split(' ')[0] ?? profile.name.split(' ')[0]}</Text>
            </View>
            <Pressable onPress={() => router.push('/notifications')} accessibilityLabel="Notifications" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="notifications-outline" size={22} color={colors.white} />
              {unread ? <View style={{ position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.gold }} /> : null}
            </Pressable>
          </Row>
          {profiles.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16 }} contentContainerStyle={{ gap: 8 }}>
              {profiles.map((p) => (
                <Pressable key={p.id} onPress={() => setActiveProfile(p.id)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: p.id === profile.id ? colors.gold : 'rgba(255,255,255,0.12)' }}>
                  <Text style={{ color: p.id === profile.id ? colors.primaryDark : colors.white, fontWeight: '700', fontSize: 13 }}>{p.name.split(' ')[0]} · {p.relation}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
        </View>

        <View style={{ paddingHorizontal: 16, marginTop: -40 }}>
          {/* Wallet */}
          <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Small>{t('Wallet balance')}</Small>
              <Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink }}>{inr(balance)}</Text>
            </View>
            <Button title={t('Add money')} icon="add" small onPress={() => router.push('/wallet/add')} />
          </Card>

          {/* Quick actions */}
          <Row gap={10} style={{ marginBottom: 12 }}>
            <Quick icon="chatbubbles" label={t('Book consultation')} tint={colors.primary} onPress={() => router.push('/booking/new')} />
            <Quick icon="sparkles" label="Live tarot" tint="#B5309A" onPress={() => router.push('/(tabs)/tarot')} />
            <Quick icon="document-text" label={t('Reports')} tint={colors.warning} onPress={() => router.push('/(tabs)/reports')} />
          </Row>

          {/* Next booking */}
          <Card onPress={next ? () => router.push(`/booking/${next.id}`) : undefined}>
            <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <H2 style={{ marginBottom: 0 }}>{t('Next booking')}</H2>
              {next ? <Badge label={fmtDay(next.slotStart, now)} tone="gold" /> : null}
            </Row>
            {next ? (
              <Row gap={12}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={next.mode === 'chat' ? 'chatbubble-ellipses' : 'call'} size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', fontSize: 16, color: colors.ink }}>{fmtTime(next.slotStart)} · {next.mode === 'chat' ? 'Chat' : 'Voice call'}</Text>
                  <Small>For {nextProfile?.name} · {next.category}</Small>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.faint} />
              </Row>
            ) : (
              <>
                <P muted>No upcoming consultation.</P>
                <Button title={t('Book consultation')} variant="secondary" small style={{ marginTop: 10, alignSelf: 'flex-start' }} onPress={() => router.push('/booking/new')} />
              </>
            )}
          </Card>

          {/* Daily horoscope */}
          <Card>
            <Row style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <H2 style={{ marginBottom: 0 }}>{t('Daily horoscope')}</H2>
              <Row gap={6}>
                <Text style={{ fontSize: 20 }}>{SIGN_GLYPH[signIdx]}</Text>
                <Badge label={`Moon sign: ${lang === 'hi' ? SIGNS_HI[signIdx] : SIGNS[signIdx]}`} />
              </Row>
            </Row>
            <P>{dailyHoroscope(signIdx)}</P>
          </Card>

          {/* Weekly horoscope */}
          <Card>
            <H2>{t('Weekly horoscope')}</H2>
            <P>{WEEKLY_HOROSCOPE.text}</P>
            <Small style={{ marginTop: 6 }}>{WEEKLY_HOROSCOPE.source}</Small>
          </Card>

          {/* Numerology */}
          <Card onPress={() => router.push('/numerology')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.goldSoft, borderColor: '#F3DFA8' }}>
            <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: '800', color: colors.primaryDark }}>{pd.pd}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: colors.ink, fontSize: 16 }}>{t('Personal Day')} {pd.pd}: {PERSONAL_DAY_MEANING[pd.pd].title}</Text>
              <Small>Tap to open the numerology calculator</Small>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.warning} />
          </Card>

          {/* Last session */}
          <Card onPress={last ? () => router.push(`/history/${last.id}`) : undefined}>
            <H2>{t('Last session')}</H2>
            {last ? (
              <Row gap={12}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: colors.ink }}>{practitioner(last.practitionerId)?.name ?? 'Tarot reader'}</Text>
                  <Small>{fmtDay(last.slotStart, now)} · {fmtDuration(last.durationSec ?? 0)} · {inr(last.charged ?? 0)}</Small>
                </View>
                <Chip label={last.service === 'tarot' ? 'Tarot' : last.mode === 'chat' ? 'Chat' : 'Voice'} />
              </Row>
            ) : <P muted>No sessions yet for {profile.name.split(' ')[0]}.</P>}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
