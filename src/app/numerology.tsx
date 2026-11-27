import { useState } from 'react';
import { Text, View } from 'react-native';
import { Card, Chip, Header, P, Row, Screen, Small } from '@/components/ui';
import { useActiveProfile, useApp } from '@/lib/store';
import { PERSONAL_DAY_MEANING, fmtDob, personalDay } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Numerology() {
  const { profiles } = useApp();
  const active = useActiveProfile();
  const [pid, setPid] = useState(active?.id);
  const p = profiles.find((x) => x.id === pid) ?? active;
  if (!p) return null;
  const n = personalDay(p.dob);
  const m = PERSONAL_DAY_MEANING[n.pd];
  return (
    <Screen>
      <Header title="Personal Day" subtitle="Numerology for today, from date of birth" />
      <Row style={{ flexWrap: 'wrap', marginBottom: 16 }}>
        {profiles.map((x) => <Chip key={x.id} label={x.name.split(' ')[0]} selected={pid === x.id} onPress={() => setPid(x.id)} />)}
      </Row>
      <Card style={{ alignItems: 'center', paddingVertical: 28, backgroundColor: colors.primaryDark, borderColor: colors.primaryDark }}>
        <Text style={{ color: '#C9C2F0' }}>{p.name} · born {fmtDob(p.dob)}</Text>
        <Text style={{ color: colors.gold, fontSize: 72, fontWeight: '800' }}>{n.pd}</Text>
        <Text style={{ color: colors.white, fontSize: 20, fontWeight: '800' }}>{m.title}</Text>
      </Card>
      <Card><P>{m.text}</P></Card>
      <Row gap={10}>
        <Card style={{ flex: 1, alignItems: 'center' }}><Small>Personal Year</Small><Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink }}>{n.py}</Text></Card>
        <Card style={{ flex: 1, alignItems: 'center' }}><Small>Personal Month</Small><Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink }}>{n.pm}</Text></Card>
      </Row>
      <View><Small>Personal Year = birth day + birth month + current year, reduced to one digit. Personal Month adds the current month; Personal Day adds today's date.</Small></View>
    </Screen>
  );
}
