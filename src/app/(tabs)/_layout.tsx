import { Tabs } from 'expo-router/tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

type Icon = React.ComponentProps<typeof Ionicons>['name'];
const tab = (icon: Icon, active: Icon) => ({ color, focused }: { color: unknown; focused: boolean }) => (
  <Ionicons name={focused ? active : icon} size={24} color={color as string} />
);

export default function TabsLayout() {
  const { t } = useApp();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: { borderTopColor: colors.line, height: 64, paddingTop: 6, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('Home'), tabBarIcon: tab('home-outline', 'home') }} />
      <Tabs.Screen name="consult" options={{ title: t('Consult'), tabBarIcon: tab('chatbubbles-outline', 'chatbubbles') }} />
      <Tabs.Screen name="tarot" options={{ title: t('Tarot'), tabBarIcon: tab('sparkles-outline', 'sparkles') }} />
      <Tabs.Screen name="reports" options={{ title: t('Reports'), tabBarIcon: tab('document-text-outline', 'document-text') }} />
      <Tabs.Screen name="account" options={{ title: t('Account'), tabBarIcon: tab('person-circle-outline', 'person-circle') }} />
    </Tabs>
  );
}
