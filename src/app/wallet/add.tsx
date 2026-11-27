import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Chip, H2, Header, IconName, Notice, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { MIN_TOPUP, inr } from '@/lib/data';
import { colors, radius } from '@/lib/theme';

const METHODS: { id: string; label: string; icon: IconName }[] = [
  { id: 'UPI', label: 'UPI', icon: 'qr-code' },
  { id: 'Card', label: 'Debit / Credit card', icon: 'card' },
  { id: 'Netbanking', label: 'Netbanking', icon: 'business' },
];
type Phase = 'form' | 'gateway' | 'verifying' | 'success' | 'failed';

export default function AddMoney() {
  const { suggest } = useLocalSearchParams<{ suggest?: string }>();
  const { t, balance, topUp } = useApp();
  const [amount, setAmount] = useState(suggest ? String(Math.max(Number(suggest), MIN_TOPUP)) : '500');
  const [method, setMethod] = useState('UPI');
  const [phase, setPhase] = useState<Phase>('form');
  const amt = Number(amount) || 0;
  const valid = amt >= MIN_TOPUP && amt <= 50000;

  const outcome = (o: 'success' | 'fail' | 'delayed') => {
    if (o === 'fail') { setPhase('failed'); return; }
    if (o === 'delayed') {
      // Confirmation delayed: verify directly with the gateway before crediting, exactly once.
      setPhase('verifying');
      setTimeout(() => { topUp(amt, method); setPhase('success'); }, 2200);
      return;
    }
    topUp(amt, method);
    setPhase('success');
  };

  if (phase === 'gateway') {
    return (
      <Screen>
        <Header title="Payment gateway" subtitle="Mock of UPI / card / netbanking" />
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Ionicons name="shield-checkmark" size={44} color={colors.primary} />
          <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: 8 }}>{inr(amt)}</Text>
          <Small>Paying via {method}</Small>
        </Card>
        <Small style={{ textAlign: 'center', marginBottom: 12 }}>Demo: choose what the gateway returns</Small>
        <Button title="Payment succeeds" icon="checkmark" onPress={() => outcome('success')} />
        <Button title="Succeeds, confirmation delayed" variant="secondary" style={{ marginTop: 10 }} onPress={() => outcome('delayed')} />
        <Button title="Payment fails / abandoned" variant="ghost" style={{ marginTop: 10 }} onPress={() => outcome('fail')} />
      </Screen>
    );
  }
  if (phase === 'verifying' || phase === 'success' || phase === 'failed') {
    const m = {
      verifying: { icon: 'sync' as IconName, color: colors.warning, title: 'Confirming your payment…', text: 'We are checking with the payment gateway before crediting your wallet. Your money will never be credited twice or lost.' },
      success: { icon: 'checkmark-circle' as IconName, color: colors.success, title: `${inr(amt)} added`, text: `New balance ${inr(balance)}.` },
      failed: { icon: 'close-circle' as IconName, color: colors.danger, title: 'Payment failed', text: 'Nothing was added to your wallet and no money was taken. Please try again.' },
    }[phase];
    return (
      <Screen>
        <View style={{ alignItems: 'center', marginTop: 60, marginBottom: 32 }}>
          <Ionicons name={m.icon} size={72} color={m.color} />
          <Text style={{ fontSize: 24, fontWeight: '800', color: colors.ink, marginTop: 12 }}>{m.title}</Text>
          <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 }}>{m.text}</Text>
        </View>
        {phase === 'success' ? <Button title="Continue" onPress={() => router.back()} /> : null}
        {phase === 'failed' ? <><Button title="Try again" onPress={() => setPhase('gateway')} /><Button title="Cancel" variant="ghost" style={{ marginTop: 8 }} onPress={() => router.back()} /></> : null}
      </Screen>
    );
  }

  return (
    <Screen footer={<Button title={`Pay ${inr(amt)}`} disabled={!valid} onPress={() => setPhase('gateway')} />}>
      <Header title={t('Add money')} subtitle={`Current balance ${inr(balance)}`} />
      <Card>
        <Text style={{ fontWeight: '600', color: colors.ink }}>Amount</Text>
        <Row style={{ marginVertical: 8 }} gap={4}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.ink }}>₹</Text>
          <TextInput value={amount} onChangeText={(v) => setAmount(v.replace(/\D/g, '').slice(0, 5))} keyboardType="number-pad" style={{ flex: 1, fontSize: 32, fontWeight: '800', color: colors.ink, paddingVertical: 4 }} />
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          {[200, 500, 1000, 2000].map((v) => <Chip key={v} label={inr(v)} selected={amt === v} onPress={() => setAmount(String(v))} />)}
        </Row>
        {!valid ? <Small style={{ color: colors.danger, marginTop: 8 }}>Minimum top-up is {inr(MIN_TOPUP)}.</Small> : <Small style={{ marginTop: 8 }}>Minimum top-up {inr(MIN_TOPUP)}</Small>}
      </Card>
      <H2>Pay with</H2>
      {METHODS.map((m) => (
        <Pressable key={m.id} onPress={() => setMethod(m.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 2, marginBottom: 10, backgroundColor: colors.white, borderColor: method === m.id ? colors.primary : colors.line }}>
          <Ionicons name={m.icon} size={22} color={colors.primary} />
          <Text style={{ flex: 1, fontWeight: '600', color: colors.ink }}>{m.label}</Text>
          <Ionicons name={method === m.id ? 'radio-button-on' : 'radio-button-off'} size={22} color={method === m.id ? colors.primary : colors.faint} />
        </Pressable>
      ))}
      <Notice tone="info">Wallet balance is spend-only: it pays for consultations and reports.</Notice>
    </Screen>
  );
}
