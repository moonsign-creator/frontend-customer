import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Empty, H2, Header, Notice, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fmtDate, fmtTime, inr } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Wallet() {
  const { t, balance, txns } = useApp();
  return (
    <Screen>
      <Header title={t('Wallet')} />
      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={{ color: '#D8D2FA' }}>{t('Wallet balance')}</Text>
        <Text style={{ color: colors.white, fontSize: 34, fontWeight: '800', marginVertical: 4 }}>{inr(balance)}</Text>
        <Button title={t('Add money')} variant="gold" icon="add" onPress={() => router.push('/wallet/add')} style={{ marginTop: 8 }} />
      </Card>
      <Notice tone="info">Your wallet balance is used for consultations and reports. In this version it cannot be withdrawn to a bank account.</Notice>
      <H2>Statement</H2>
      <Card style={{ paddingVertical: 4 }}>
        {txns.length ? txns.map((x, i) => (
          <Row key={x.id} gap={12} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: x.type === 'credit' ? colors.successSoft : colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={x.type === 'credit' ? 'arrow-down' : 'arrow-up'} size={18} color={x.type === 'credit' ? colors.success : colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600', color: colors.ink }}>{x.label}</Text>
              <Small>{fmtDate(x.at)}, {fmtTime(x.at)}</Small>
            </View>
            <Text style={{ fontWeight: '800', color: x.type === 'credit' ? colors.success : colors.ink }}>{x.type === 'credit' ? '+' : '−'}{inr(x.amount)}</Text>
          </Row>
        )) : <Empty icon="receipt-outline" title="No transactions yet" />}
      </Card>
    </Screen>
  );
}
