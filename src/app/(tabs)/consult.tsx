import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { Badge, Button, Card, Empty, H2, ListItem, P, Row, Screen, Small } from '@/components/ui';
import { SlabTable } from '@/components/SlabTable';
import { useApp } from '@/lib/store';
import { PRACTITIONERS, fmtDay, fmtTime, practitioner } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Consult() {
  const { t, bookings, profiles } = useApp();
  const upcoming = bookings.filter((b) => b.status === 'upcoming' && b.service === 'astrology').sort((a, b) => a.slotStart - b.slotStart);
  // Astrologers each profile has already consulted (UC-04)
  const past = new Map<string, Set<string>>();
  bookings.filter((b) => b.service === 'astrology' && b.status === 'completed' && b.practitionerId).forEach((b) => {
    if (!past.has(b.practitionerId!)) past.set(b.practitionerId!, new Set());
    past.get(b.practitionerId!)!.add(b.profileId);
  });

  return (
    <Screen>
      <Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink, marginBottom: 4 }}>Astrology consultation</Text>
      <P muted style={{ marginBottom: 16 }}>Pick a time in the next 24 hours. An experienced astrologer reads your chart for 10 minutes before the session starts.</P>

      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={{ color: colors.white, fontSize: 18, fontWeight: '800' }}>Ask your question</Text>
        <Text style={{ color: '#D8D2FA', marginTop: 4, marginBottom: 14 }}>Chat or voice call · one consultation per profile per day</Text>
        <Button title={t('Book consultation')} variant="gold" icon="calendar" onPress={() => router.push('/booking/new')} />
      </Card>

      <H2 style={{ marginTop: 8 }}>How pricing works</H2>
      <Card>
        <Small style={{ marginBottom: 8 }}>You don't choose a duration. The conversation simply runs, and you pay only for the stage you reach. The session ends automatically at 20 minutes.</Small>
        <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 6 }}>Chat</Text>
        <SlabTable service="astrology" mode="chat" />
        <Text style={{ fontWeight: '700', color: colors.ink, marginVertical: 6 }}>Voice call</Text>
        <SlabTable service="astrology" mode="voice" />
      </Card>

      <H2 style={{ marginTop: 8 }}>Upcoming</H2>
      {upcoming.length ? upcoming.map((b) => (
        <Card key={b.id} onPress={() => router.push(`/booking/${b.id}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontWeight: '700', fontSize: 16, color: colors.ink }}>{fmtDay(b.slotStart)}, {fmtTime(b.slotStart)}</Text>
              <Small>{profiles.find((p) => p.id === b.profileId)?.name} · {b.mode === 'chat' ? 'Chat' : 'Voice call'}</Small>
            </View>
            <Badge label={b.rescheduleCount ? 'Rescheduled' : 'Confirmed'} tone="success" />
          </Row>
        </Card>
      )) : <Card><Empty icon="calendar-outline" title="No upcoming consultations" /></Card>}

      {past.size ? (
        <>
          <H2 style={{ marginTop: 8 }}>Consult again</H2>
          <Card>
            <Small style={{ marginBottom: 4 }}>Book with an astrologer you have spoken to before. Only their free times are shown.</Small>
            {[...past.entries()].map(([pid, profs]) => {
              const pr = practitioner(pid)!;
              return (
                <ListItem
                  key={pid}
                  icon="person"
                  title={pr.name}
                  subtitle={`${pr.experienceYears} yrs · ★ ${pr.rating} · consulted by ${[...profs].map((id) => profiles.find((p) => p.id === id)?.name.split(' ')[0]).join(', ')}`}
                  onPress={() => router.push({ pathname: '/booking/new', params: { practitionerId: pid, profileId: [...profs][0] } })}
                />
              );
            })}
          </Card>
        </>
      ) : null}
      <Small style={{ textAlign: 'center', marginTop: 8 }}>{PRACTITIONERS.filter((p) => p.service === 'astrology').length} astrologers on the panel</Small>
    </Screen>
  );
}
