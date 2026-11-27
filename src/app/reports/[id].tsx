import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Button, Card, Header, Notice, P, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { REPORT_TYPES, fmtDate } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function ReportDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { reports, profiles, toast } = useApp();
  const o = reports.find((r) => r.id === id);
  if (!o) return <Screen><Header title="Report" /><P>Not found.</P></Screen>;
  const rt = REPORT_TYPES.find((r) => r.id === o.reportTypeId)!;
  const prof = profiles.find((p) => p.id === o.profileId);
  const steps = [
    { k: 'ordered', label: 'Ordered', done: true },
    { k: 'in_preparation', label: 'Being prepared by our astrologers', done: o.status !== 'ordered' },
    { k: 'ready', label: 'Ready to read', done: o.status === 'ready' },
  ];
  return (
    <Screen>
      <Header title={rt.name} subtitle={`${prof?.name} · ${fmtDate(o.orderedAt)}`} />
      <Card>
        {steps.map((st) => (
          <View key={st.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
            <Ionicons name={st.done ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={st.done ? colors.success : colors.faint} />
            <P style={{ color: st.done ? colors.ink : colors.muted }}>{st.label}</P>
          </View>
        ))}
      </Card>
      {o.questions ? <Card><Small>Your notes</Small><P>{o.questions}</P></Card> : null}
      {o.status === 'ready' ? (
        <>
          <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Ionicons name="document-text" size={48} color={colors.primary} />
            <P style={{ fontWeight: '700', marginTop: 8 }}>{rt.name}.pdf</P>
            <Badge label="Ready" tone="success" />
          </Card>
          <Button title="Read report" icon="eye" onPress={() => toast('Opening report (mock)')} />
          <Button title="Download PDF" icon="download" variant="secondary" style={{ marginTop: 10 }} onPress={() => toast('Downloaded (mock)')} />
        </>
      ) : (
        <Notice tone="info">We'll notify you as soon as your report is uploaded. You can read or download it here any time after that.</Notice>
      )}
    </Screen>
  );
}
