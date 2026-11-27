import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, H2, Header, Notice, P, Row, Screen, Small, Stars } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fmtDate, fmtDuration, fmtTime, inr, practitioner } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function SessionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, profiles, chats, remedies } = useApp();
  const b = bookings.find((x) => x.id === id);
  if (!b) return <Screen><Header title="Session" /><P>Not found.</P></Screen>;
  const pr = practitioner(b.practitionerId);
  const prof = profiles.find((p) => p.id === b.profileId);
  const msgs = chats[b.id] ?? [];
  return (
    <Screen>
      <Header title={pr?.name ?? 'Session'} subtitle={`${fmtDate(b.slotStart)}, ${fmtTime(b.slotStart)} · ${prof?.name}`} />
      {b.status === 'no_show' ? <Notice tone="danger">Marked as no-show. {inr(b.charged ?? 0)} was charged for the astrologer's preparation.</Notice> : (
        <Card>
          <Row style={{ justifyContent: 'space-around' }}>
            <Stat label="Mode" value={`${b.service === 'tarot' ? 'Tarot · ' : ''}${b.mode === 'chat' ? 'Chat' : 'Voice'}`} />
            <Stat label="Duration" value={fmtDuration(b.durationSec ?? 0)} />
            <Stat label="Charged" value={inr(b.charged ?? 0)} />
          </Row>
          {b.rating ? <View style={{ alignItems: 'center', marginTop: 12 }}><Stars value={b.rating} size={20} />{b.feedback ? <Small style={{ marginTop: 4 }}>“{b.feedback}”</Small> : null}</View> : null}
        </Card>
      )}

      {remedies[b.id] ? (
        <>
          <H2>Remedies from your astrologer</H2>
          <Card style={{ backgroundColor: colors.goldSoft, borderColor: '#F3DFA8' }}>
            <Row style={{ alignItems: 'flex-start' }}>
              <Ionicons name="leaf" size={20} color={colors.warning} />
              <P style={{ flex: 1 }}>{remedies[b.id]}</P>
            </Row>
          </Card>
        </>
      ) : null}

      {b.status !== 'no_show' ? (
        <>
          <H2>{b.mode === 'chat' ? 'Conversation' : 'Recording'}</H2>
          {b.mode === 'chat' ? (
            msgs.length ? (
              <Card style={{ gap: 8 }}>
                {msgs.map((m) => m.from === 'system' ? (
                  <Small key={m.id} style={{ alignSelf: 'center' }}>{m.text}</Small>
                ) : (
                  <View key={m.id} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '85%', backgroundColor: m.from === 'me' ? colors.primarySoft : colors.bg, padding: 10, borderRadius: 12 }}>
                    <Text style={{ color: colors.ink, lineHeight: 20 }}>{m.text}</Text>
                  </View>
                ))}
              </Card>
            ) : <Card><Small>Transcript not available in this demo.</Small></Card>
          ) : (
            <Card><Row><Ionicons name="lock-closed" size={18} color={colors.muted} /><Small style={{ flex: 1 }}>The voice recording is securely stored. Recordings are available to our team for quality review.</Small></Row></Card>
          )}
        </>
      ) : null}
      <Small>Your questions: {b.questions.join(' · ') || 'none'}</Small>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <View style={{ alignItems: 'center' }}><Small>{label}</Small><Text style={{ fontWeight: '800', fontSize: 17, color: colors.ink }}>{value}</Text></View>;
}
