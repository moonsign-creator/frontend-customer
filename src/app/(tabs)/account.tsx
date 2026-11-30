import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Chip, ListItem, Row, Screen, Small } from '@/components/ui';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/data';
import { colors } from '@/lib/theme';

export default function Account() {
  const { t, phone, profiles, balance, lang, setLang, logout, notifications, tickets } = useApp();
  const self = profiles.find((p) => p.relation === 'Self') ?? profiles[0];
  const unread = notifications.filter((n) => !n.read).length;
  const openTickets = tickets.filter((x) => x.status !== 'resolved').length;
  return (
    <Screen>
      <Row gap={14} style={{ marginBottom: 20 }}>
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.white, fontSize: 24, fontWeight: '800' }}>{self?.name[0]}</Text>
        </View>
        <View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: colors.ink }}>{self?.name}</Text>
          <Small>+91 {phone}</Small>
        </View>
      </Row>
      <Card style={{ paddingVertical: 4 }}>
        <ListItem icon="people" title={t('Profiles')} subtitle={`${profiles.length} linked to this account`} onPress={() => router.push('/profiles')} />
        <ListItem icon="time" title={t('History')} subtitle="Past sessions and chats, per profile" onPress={() => router.push('/history')} />
        <ListItem icon="wallet" title={t('Wallet')} subtitle={`Balance ${inr(balance)} · statement`} onPress={() => router.push('/wallet')} />
        <ListItem icon="calculator" title="Numerology" subtitle="Personal Day calculator" onPress={() => router.push('/numerology')} />
      </Card>
      <Card style={{ paddingVertical: 4 }}>
        <ListItem icon="notifications" title={t('Notifications')} subtitle={unread ? `${unread} unread` : 'All caught up'} onPress={() => router.push('/notifications')} />
        <ListItem icon="help-buoy" title={t('Support')} subtitle={openTickets ? `${openTickets} open query` : 'Raise a query or complaint'} onPress={() => router.push('/support')} />
      </Card>
      <Card>
        <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 8 }}>{t('Language')}</Text>
        <Row>
          <Chip label="English" selected={lang === 'en'} onPress={() => setLang('en')} />
          <Chip label="हिन्दी" selected={lang === 'hi'} onPress={() => setLang('hi')} />
        </Row>
      </Card>
      <Card style={{ paddingVertical: 4 }}>
        <ListItem icon="log-out" tint={colors.danger} title={t('Log out')} onPress={() => { logout(); router.replace('/onboarding/language'); }} />
      </Card>
      <Small style={{ textAlign: 'center' }}>Moon Sign Astro · v1.0.0 (front-end preview, mock data)</Small>
    </Screen>
  );
}
