import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, TextInputInstance, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Header, Notice, Screen, s } from '@/components/ui';
import { useApp } from '@/lib/store';
import { colors, radius } from '@/lib/theme';

const DEMO_OTP = '123456';
const RESEND_SEC = 30;
const MAX_FAILS = 3;

export default function Otp() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { t, login } = useApp();
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(RESEND_SEC);
  const [fails, setFails] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const locked = fails >= MAX_FAILS;

  const verify = () => {
    if (code === DEMO_OTP) {
      login(phone ?? '');
      router.replace('/onboarding/profile');
      return;
    }
    const f = fails + 1;
    setFails(f);
    setCode('');
    setError(f >= MAX_FAILS ? null : `Incorrect OTP. ${MAX_FAILS - f} attempt${MAX_FAILS - f === 1 ? '' : 's'} left.`);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={t('Verify OTP')} subtitle={`Sent to +91 ${phone}`} />
      <Notice tone="info">Demo build: use OTP {DEMO_OTP}.</Notice>
      {locked ? (
        <Notice tone="danger">Too many incorrect attempts. Please try again after some time.</Notice>
      ) : (
        <>
          <Pressable onPress={() => input.current?.focus()} style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 12 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <View key={i} style={{ width: 46, height: 56, borderRadius: radius.md, borderWidth: 2, borderColor: code.length === i ? colors.primary : colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 22, fontWeight: '700', color: colors.ink }}>{code[i] ?? ''}</Text>
              </View>
            ))}
          </Pressable>
          <TextInput
            ref={input}
            value={code}
            onChangeText={(v) => { setError(null); setCode(v.replace(/\D/g, '').slice(0, 6)); }}
            keyboardType="number-pad"
            autoFocus
            style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
          />
          {error ? <Text style={[s.small, { color: colors.danger, marginBottom: 8 }]}>{error}</Text> : null}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: 16 }}>
            {left > 0 ? (
              <Text style={s.small}>Resend OTP in 0:{String(left).padStart(2, '0')}</Text>
            ) : (
              <Pressable onPress={() => setLeft(RESEND_SEC)}><Text style={{ color: colors.primary, fontWeight: '700' }}>{t('Resend OTP')}</Text></Pressable>
            )}
          </View>
          <Button title={t('Verify')} disabled={code.length !== 6} onPress={verify} />
        </>
      )}
    </Screen>
  );
}
