import { Text } from 'react-native';
import { router } from 'expo-router';
import { Badge, Button, Card, Empty, Header, P, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fmtDate } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Support() {
  const { tickets } = useApp();
  return (
    <Screen footer={<Button title="Raise a new query" icon="create" onPress={() => router.push('/support/new')} />}>
      <Header title="Support" subtitle="Questions or complaints go straight to our team" />
      {tickets.length ? tickets.map((tk) => (
        <Card key={tk.id}>
          <Row style={{ justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontWeight: '700', color: colors.ink, flex: 1 }}>{tk.subject}</Text>
            <Badge label={{ open: 'Open', in_progress: 'In progress', resolved: 'Resolved' }[tk.status]} tone={tk.status === 'resolved' ? 'success' : 'gold'} />
          </Row>
          <Small>{tk.category} · {fmtDate(tk.createdAt)}</Small>
          <P style={{ marginTop: 6 }}>{tk.message}</P>
          {tk.reply ? <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft, marginTop: 8, marginBottom: 0 }}><Small>Reply from Moon Sign Astro</Small><P>{tk.reply}</P></Card> : null}
        </Card>
      )) : <Empty icon="help-buoy-outline" title="No queries yet" />}
    </Screen>
  );
}
