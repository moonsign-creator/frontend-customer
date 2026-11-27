import { router, useLocalSearchParams } from 'expo-router';
import { Header, Screen } from '@/components/ui';
import { ProfileForm } from '@/components/ProfileForm';
import { useApp } from '@/lib/store';

export default function EditProfile() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { profiles, addProfile, updateProfile, toast } = useApp();
  const existing = profiles.find((p) => p.id === id);
  return (
    <Screen>
      <Header title={existing ? 'Edit profile' : 'Add a family member'} subtitle={existing ? existing.name : 'Spouse, child, parent or anyone you consult for'} />
      <ProfileForm
        initial={existing}
        defaultRelation="Spouse"
        onSubmit={(p) => {
          if (existing) updateProfile({ ...p, id: existing.id });
          else addProfile(p);
          toast(existing ? 'Profile updated' : 'Profile added');
          router.back();
        }}
      />
    </Screen>
  );
}
