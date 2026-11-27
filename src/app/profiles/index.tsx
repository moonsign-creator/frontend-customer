import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Badge, Button, Card, Header, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { ageFrom, fmtDob, fmtTob } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Profiles() {
  const { profiles } = useApp();
  return (
    <Screen footer={<Button title="Add a family member" icon="person-add" onPress={() => router.push('/profiles/edit')} />}>
      <Header title="Profiles" subtitle="Each family member has their own birth details and history" />
      {profiles.map((p) => (
        <Card key={p.id} onPress={() => router.push(`/profiles/edit?id=${p.id}`)}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 18 }}>{p.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700', fontSize: 16, color: colors.ink }}>{p.name}</Text>
                <Badge label={p.relation} />
              </Row>
              <Small>{fmtDob(p.dob)} · {fmtTob(p.tob)}{p.tobApproximate ? ' (approx.)' : ''} · {ageFrom(p.dob)} yrs</Small>
              <Small>{p.place}</Small>
            </View>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
