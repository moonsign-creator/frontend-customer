import { router } from 'expo-router';
import { Header, Screen } from '@/components/ui';
import { ProfileForm } from '@/components/ProfileForm';
import { useApp } from '@/lib/store';

export default function CreateFirstProfile() {
  const { t, addProfile } = useApp();
  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={t('Create your profile')} subtitle="Your birth details help the astrologer read your chart accurately. You can add family members later." back={false} />
      <ProfileForm
        askConsent
        submitLabel={t('Continue')}
        onSubmit={(p) => { addProfile(p); router.replace('/(tabs)'); }}
      />
    </Screen>
  );
}
