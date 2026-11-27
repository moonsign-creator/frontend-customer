import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Button, Card, Divider, H2, Header, Notice, P, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { NO_SHOW_CHARGE, NO_SHOW_GRACE_MIN, fmtDay, fmtTime, inr, practitioner } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function BookingDetail() {
  const { id, justBooked } = useLocalSearchParams<{ id: string; justBooked?: string }>();
  const { bookings, profiles, canReschedule, markNoShow } = useApp();
  const b = bookings.find((x) => x.id === id);
  if (!b) return <Screen><Header title="Booking" /><P>Booking not found.</P></Screen>;
  const prof = profiles.find((p) => p.id === b.profileId);
  const pr = practitioner(b.practitionerId);
  const rs = canReschedule(b);
  const minsToStart = Math.round((b.slotStart - Date.now()) / 60000);

  return (
    <Screen>
      <Header title="Consultation" subtitle={`${fmtDay(b.slotStart)}, ${fmtTime(b.slotStart)}`} />
      {justBooked ? <Notice tone="success">Booking confirmed. We've sent you a notification and added it to your dashboard.</Notice> : null}
      {b.status === 'no_show' ? (
        <Notice tone="danger">You did not join within the grace period. A no-show charge of {inr(b.charged ?? NO_SHOW_CHARGE)} was deducted. Please make a fresh booking to continue the discussion.</Notice>
      ) : null}

      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <Row gap={10}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={b.mode === 'chat' ? 'chatbubble-ellipses' : 'call'} size={22} color={colors.primary} />
            </View>
            <View>
              <Text style={{ fontWeight: '800', fontSize: 16, color: colors.ink }}>{b.mode === 'chat' ? 'Chat' : 'Voice call'}</Text>
              <Small>{pr?.name} · ★ {pr?.rating}</Small>
            </View>
          </Row>
          <Badge
            label={{ upcoming: 'Confirmed', completed: 'Completed', no_show: 'No-show', cancelled: 'Cancelled', interrupted: 'Interrupted' }[b.status]}
            tone={b.status === 'upcoming' || b.status === 'completed' ? 'success' : 'danger'}
          />
        </Row>
        <Divider />
        <Small>For</Small>
        <P style={{ fontWeight: '600', marginBottom: 8 }}>{prof?.name} ({prof?.relation})</P>
        <Small>Topic</Small>
        <P style={{ fontWeight: '600', marginBottom: 8 }}>{b.category}</P>
        <Small>Questions</Small>
        {b.questions.map((q) => <P key={q}>• {q}</P>)}
        {b.note ? <P muted>“{b.note}”</P> : null}
        {b.rescheduleCount ? <Small style={{ marginTop: 8 }}>Rescheduled {b.rescheduleCount} time{b.rescheduleCount > 1 ? 's' : ''}</Small> : null}
      </Card>

      {b.status === 'upcoming' ? (
        <>
          <H2>What happens next</H2>
          <Card>
            <Step n={1} text="About 10 minutes before your time, the astrologer opens your chart. We'll notify you: “The astrologer is reading your horoscope and preparing answers to your questions.”" />
            <Step n={2} text="Open the app and wait in the session screen. The session starts when the astrologer is ready." />
            <Step n={3} text={`Please join on time. If you haven't joined ${NO_SHOW_GRACE_MIN} minutes after the astrologer is ready, the session is marked no-show and ${inr(NO_SHOW_CHARGE)} is charged.`} />
          </Card>
          <Button title="Go to session screen" icon="enter" onPress={() => router.push(`/session/${b.id}`)} />
          <Small style={{ textAlign: 'center', marginTop: 6, marginBottom: 16 }}>
            {minsToStart > 0 ? `Starts in about ${minsToStart >= 60 ? `${Math.floor(minsToStart / 60)} h ${minsToStart % 60} min` : `${minsToStart} min`}` : 'Your block has started'}
            {' · demo: you can enter now'}
          </Small>
          {rs.ok ? (
            <Button title="Reschedule" variant="secondary" icon="swap-horizontal" onPress={() => router.push(`/booking/reschedule?id=${b.id}`)} />
          ) : (
            <Notice tone="info">{rs.reason}</Notice>
          )}
          {rs.ok ? <Small style={{ textAlign: 'center', marginTop: 6 }}>{rs.reason}</Small> : null}
          <Divider />
          <Button title="Demo: simulate customer no-show" variant="ghost" small onPress={() => markNoShow(b.id)} />
        </>
      ) : null}

      {b.status === 'no_show' ? <Button title="Make a fresh booking" onPress={() => router.replace('/booking/new')} /> : null}
      {b.status === 'completed' ? <Button title="View session details" onPress={() => router.replace(`/history/${b.id}`)} /> : null}
    </Screen>
  );
}

function Step({ n, text }: { n: number; text: string }) {
  return (
    <Row gap={12} style={{ alignItems: 'flex-start', marginBottom: 10 }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.white, fontWeight: '800' }}>{n}</Text>
      </View>
      <Text style={{ flex: 1, color: colors.ink, lineHeight: 20 }}>{text}</Text>
    </Row>
  );
}
