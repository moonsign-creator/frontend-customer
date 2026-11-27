import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Empty, Header, IconName, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fmtDate, fmtTime } from '@/lib/data';
import { colors } from '@/lib/theme';

const ICON: Record<string, IconName> = { booking: 'calendar', session: 'chatbubbles', wallet: 'wallet', report: 'document-text', tarot: 'sparkles', support: 'help-buoy' };

export default function Notifications() {
  const { notifications, markNotificationsRead } = useApp();
  useEffect(() => () => markNotificationsRead(), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen>
      <Header title="Notifications" />
      {notifications.length ? notifications.map((n) => (
        <Card key={n.id} style={!n.read ? { borderColor: colors.primary } : undefined}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={ICON[n.kind]} size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.ink }}>{n.title}</Text>
              <Text style={{ color: colors.ink, marginTop: 2, lineHeight: 20 }}>{n.body}</Text>
              <Small style={{ marginTop: 4 }}>{fmtDate(n.at)}, {fmtTime(n.at)}</Small>
            </View>
          </Row>
        </Card>
      )) : <Empty icon="notifications-off-outline" title="No notifications" />}
    </Screen>
  );
}
