import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Card, Empty, H2, IconName, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { REPORT_TYPES, fmtDate, inr } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Reports() {
  const { t, reports, profiles } = useApp();
  return (
    <Screen>
      <Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink, marginBottom: 4 }}>{t('Reports')}</Text>
      <Small style={{ marginBottom: 16 }}>Detailed written reports prepared by our astrologers. Order as many as you like.</Small>

      <H2>{t('My reports')}</H2>
      {reports.length ? reports.map((o) => {
        const rt = REPORT_TYPES.find((r) => r.id === o.reportTypeId)!;
        const prof = profiles.find((p) => p.id === o.profileId);
        return (
          <Card key={o.id} onPress={() => router.push(`/reports/${o.id}`)}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: colors.ink, fontSize: 15 }}>{rt.name}</Text>
                <Small>{prof?.name} · ordered {fmtDate(o.orderedAt)}</Small>
              </View>
              <Badge
                label={{ ordered: 'Ordered', in_preparation: 'In preparation', ready: 'Ready' }[o.status]}
                tone={o.status === 'ready' ? 'success' : 'gold'}
              />
            </Row>
          </Card>
        );
      }) : <Card><Empty icon="document-text-outline" title="No reports yet" /></Card>}

      <H2 style={{ marginTop: 12 }}>Available reports</H2>
      {REPORT_TYPES.map((r) => (
        <Card key={r.id} onPress={() => router.push(`/reports/order?type=${r.id}`)}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={r.icon as IconName} size={22} color={colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700', color: colors.ink, fontSize: 15, flex: 1 }}>{r.name}</Text>
                <Text style={{ fontWeight: '800', color: colors.primary }}>{inr(r.price)}{r.billing === 'monthly' ? '/mo' : ''}</Text>
              </Row>
              <Small>{r.description}</Small>
              <View style={{ marginTop: 6 }}><Badge label={r.billing === 'monthly' ? 'Monthly subscription' : 'One-time'} tone={r.billing === 'monthly' ? 'primary' : 'muted'} /></View>
            </View>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
