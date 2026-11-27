import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Field, H2, Header, Notice, P, Row, Screen, Small } from '@/components/ui';
import { useActiveProfile, useApp } from '@/lib/store';
import { REPORT_TYPES, inr } from '@/lib/data';

export default function OrderReport() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const { t, profiles, balance, orderReport, toast } = useApp();
  const active = useActiveProfile();
  const rt = REPORT_TYPES.find((r) => r.id === type) ?? REPORT_TYPES[0];
  const [profileId, setProfileId] = useState(active?.id);
  const [questions, setQuestions] = useState('');
  const enough = balance >= rt.price;

  return (
    <Screen
      footer={enough ? (
        <Button title={`${t('Order report')} · ${inr(rt.price)}`} onPress={() => { const o = orderReport(rt.id, profileId!, questions); toast('Report ordered'); router.replace(`/reports/${o.id}`); }} />
      ) : (
        <Button title="Add money first" icon="wallet" onPress={() => router.push({ pathname: '/wallet/add', params: { suggest: String(Math.max(rt.price - balance, 200)) } })} />
      )}
    >
      <Header title={rt.name} subtitle={`${inr(rt.price)}${rt.billing === 'monthly' ? ' per month' : ' · one-time'}`} />
      <Card><P>{rt.description}</P></Card>
      <H2>Report for</H2>
      <Row style={{ flexWrap: 'wrap', marginBottom: 16 }}>
        {profiles.map((p) => <Chip key={p.id} label={`${p.name.split(' ')[0]} · ${p.relation}`} selected={profileId === p.id} onPress={() => setProfileId(p.id)} />)}
      </Row>
      <Field label="Anything specific you'd like covered? (optional)" value={questions} onChangeText={setQuestions} multiline placeholder="e.g. Focus on career change in 2027" />
      {enough ? (
        <Notice tone="info">{inr(rt.price)} will be deducted from your wallet ({inr(balance)}). Our team prepares the report and we'll notify you when it is ready, usually within 3 working days.</Notice>
      ) : (
        <Notice tone="danger">Your wallet has {inr(balance)}. You need {inr(rt.price)} to order this report.</Notice>
      )}
      {rt.billing === 'monthly' ? <Small>Subscriptions renew monthly from your wallet. Cancel any time from My reports.</Small> : null}
    </Screen>
  );
}
