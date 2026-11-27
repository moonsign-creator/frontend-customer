import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Header, Screen, s } from '@/components/ui';
import { useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Phone() {
  const { t } = useApp();
  const [phone, setPhone] = useState('');
  const valid = /^[6-9]\d{9}$/.test(phone);
  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={t('Enter your mobile number')} subtitle={t("We'll send you a one-time password by SMS.")} />
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 14, marginBottom: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: colors.ink, marginRight: 10 }}>+91</Text>
        <TextInput
          value={phone}
          onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
          keyboardType="phone-pad"
          placeholder="98765 43210"
          placeholderTextColor={colors.faint}
          style={{ flex: 1, fontSize: 18, paddingVertical: 14, color: colors.ink }}
          autoFocus
        />
      </View>
      {phone.length === 10 && !valid ? <Text style={[s.small, { color: colors.danger }]}>Please enter a valid Indian mobile number.</Text> : null}
      <Text style={[s.small, { marginBottom: 24 }]}>By continuing you agree to our Terms and Privacy Policy.</Text>
      <Button title={t('Send OTP')} disabled={!valid} onPress={() => router.push({ pathname: '/onboarding/otp', params: { phone } })} />
    </Screen>
  );
}
