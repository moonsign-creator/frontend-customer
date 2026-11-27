import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Card, Chip, Empty, Header, Row, Screen, Small } from '@/components/ui';
import { useActiveProfile, useApp } from '@/lib/store';
import { fmtDate, fmtDuration, inr, practitioner } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function History() {
  const { profiles, bookings } = useApp();
  const active = useActiveProfile();
  const [pid, setPid] = useState(active?.id);
  const list = bookings.filter((b) => b.profileId === pid && b.status !== 'upcoming').sort((a, b) => b.slotStart - a.slotStart);
  return (
    <Screen>
      <Header title="History" subtitle="Kept separately for each profile" />
      <Row style={{ flexWrap: 'wrap', marginBottom: 16 }}>
        {profiles.map((p) => <Chip key={p.id} label={p.name.split(' ')[0]} selected={pid === p.id} onPress={() => setPid(p.id)} />)}
      </Row>
      {list.length ? list.map((b) => {
        const pr = practitioner(b.practitionerId);
        return (
          <Card key={b.id} onPress={() => router.push(`/history/${b.id}`)}>
            <Row gap={12}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: b.service === 'tarot' ? '#F7E6F3' : colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={b.service === 'tarot' ? 'sparkles' : b.mode === 'chat' ? 'chatbubble-ellipses' : 'call'} size={18} color={b.service === 'tarot' ? '#B5309A' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: colors.ink }}>{pr?.name}</Text>
                <Small>{fmtDate(b.slotStart)} · {b.status === 'no_show' ? 'No-show' : `${fmtDuration(b.durationSec ?? 0)}`} · {inr(b.charged ?? 0)}</Small>
              </View>
              {b.status === 'no_show' ? <Badge label="No-show" tone="danger" /> : <Badge label={b.service === 'tarot' ? 'Tarot' : b.mode === 'chat' ? 'Chat' : 'Voice'} tone="muted" />}
            </Row>
          </Card>
        );
      }) : <Card><Empty icon="time-outline" title="No past sessions" text="Sessions for this profile will appear here." /></Card>}
    </Screen>
  );
}
