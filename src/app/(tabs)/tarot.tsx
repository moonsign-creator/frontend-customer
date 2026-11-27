import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Chip, H2, Notice, Row, Screen, Small } from '@/components/ui';
import { SlabTable } from '@/components/SlabTable';
import { useActiveProfile, useApp } from '@/lib/store';
import { Mode, inr, maxPrice } from '@/lib/data';
import { colors, radius } from '@/lib/theme';

type Gender = 'female' | 'male' | 'any';
const AVG_WAIT_MIN = 6;

export default function Tarot() {
  const { t, balance, profiles, tarotReadersOnline, setTarotReadersOnline, startTarot, optOutTarotWaitlist, tarotWaitlistOptOutAt } = useApp();
  const active = useActiveProfile();
  const [mode, setMode] = useState<Mode>('chat');
  const [gender, setGender] = useState<Gender>('any');
  const [profileId, setProfileId] = useState(active?.id);
  const [waiting, setWaiting] = useState(false);
  const [position, setPosition] = useState(3);

  const required = maxPrice('tarot', mode);
  const enough = balance >= required;

  // Waiting room: first come, first served. Simulate the queue moving.
  useEffect(() => {
    if (!waiting) return;
    if (tarotReadersOnline > 0) {
      connect();
      return;
    }
    const id = setInterval(() => setPosition((p) => Math.max(1, p - 1)), 4000);
    return () => clearInterval(id);
  }, [waiting, tarotReadersOnline]); // eslint-disable-line react-hooks/exhaustive-deps

  function connect() {
    const b = startTarot(mode, gender, profileId ?? profiles[0].id);
    setWaiting(false);
    if (b) router.push(`/session/${b.id}`);
  }

  function onConnect() {
    if (tarotReadersOnline > 0) connect();
    else { setPosition(3); setWaiting(true); }
  }

  if (waiting) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', marginTop: 32 }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: '#F7E6F3', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="hourglass" size={52} color="#B5309A" />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 18 }}>You're in the waiting room</Text>
          <Small style={{ marginTop: 4 }}>All readers are busy right now</Small>
        </View>
        <Card style={{ marginTop: 24 }}>
          <Row style={{ justifyContent: 'space-around' }}>
            <View style={{ alignItems: 'center' }}><Small>Your position</Small><Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>{position}</Text></View>
            <View style={{ alignItems: 'center' }}><Small>Expected wait</Small><Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>~{position * AVG_WAIT_MIN} min</Text></View>
          </Row>
        </Card>
        <Small style={{ textAlign: 'center', marginBottom: 16 }}>We'll connect you automatically as soon as a reader is free. Keep the app open.</Small>
        <Button title="Leave waiting room" variant="secondary" onPress={() => { setWaiting(false); optOutTarotWaitlist(); }} />
        <Small style={{ textAlign: 'center', marginTop: 8 }}>If you leave, we'll notify you once a day when readers are available.</Small>
        <Button title="Demo: a reader becomes available" variant="ghost" small style={{ marginTop: 24 }} onPress={() => setTarotReadersOnline(2)} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={{ fontSize: 26, fontWeight: '800', color: colors.ink, marginBottom: 4 }}>Live tarot</Text>
      <Small style={{ marginBottom: 16 }}>{t('Talk to a tarot reader now')}. No booking or advance questions needed.</Small>

      <Card style={{ backgroundColor: '#2A0F3D', borderColor: '#2A0F3D' }}>
        <Row>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: tarotReadersOnline ? '#4ADE80' : '#F87171' }} />
          <Text style={{ color: colors.white, fontSize: 18, fontWeight: '800' }}>
            {tarotReadersOnline ? `${tarotReadersOnline} ${t('readers available')}` : 'All readers are busy'}
          </Text>
        </Row>
        <Text style={{ color: '#D9C4EA', marginTop: 6 }}>
          {tarotReadersOnline ? 'You will be connected straight away.' : `You'll join a short waiting room (about ${AVG_WAIT_MIN * 3} min).`}
        </Text>
      </Card>

      {tarotWaitlistOptOutAt ? <Notice tone="info">You left the waiting room earlier. We'll remind you once a day until you use the service.</Notice> : null}

      <H2>Reader preference</H2>
      <Row style={{ marginBottom: 16 }}>
        <Chip label="Female reader" icon="woman" selected={gender === 'female'} onPress={() => setGender('female')} />
        <Chip label="Male reader" icon="man" selected={gender === 'male'} onPress={() => setGender('male')} />
        <Chip label="Any" selected={gender === 'any'} onPress={() => setGender('any')} />
      </Row>

      <H2>Mode</H2>
      <Row gap={10} style={{ marginBottom: 12 }}>
        {(['chat', 'voice'] as Mode[]).map((m) => (
          <Pressable key={m} onPress={() => setMode(m)} style={{ flex: 1, flexDirection: 'row', gap: 8, padding: 14, borderRadius: radius.lg, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderColor: mode === m ? '#B5309A' : colors.line }}>
            <Ionicons name={m === 'chat' ? 'chatbubble-ellipses' : 'call'} size={20} color={mode === m ? '#B5309A' : colors.muted} />
            <Text style={{ fontWeight: '700', color: colors.ink }}>{m === 'chat' ? t('Chat') : t('Voice call')}</Text>
          </Pressable>
        ))}
      </Row>
      <SlabTable service="tarot" mode={mode} />

      {profiles.length > 1 ? (
        <>
          <H2 style={{ marginTop: 16 }}>Reading for</H2>
          <Row style={{ flexWrap: 'wrap', marginBottom: 8 }}>
            {profiles.map((p) => <Chip key={p.id} label={p.name.split(' ')[0]} selected={profileId === p.id} onPress={() => setProfileId(p.id)} />)}
          </Row>
        </>
      ) : null}

      <View style={{ marginTop: 16 }}>
        {enough ? (
          <Button title={tarotReadersOnline ? t('Connect now') : 'Join waiting room'} icon="sparkles" onPress={onConnect} style={{ backgroundColor: '#B5309A', borderColor: '#B5309A' }} />
        ) : (
          <>
            <Notice tone="danger">You need at least {inr(required)} (the 20-minute tarot price) to connect. Balance: {inr(balance)}.</Notice>
            <Button title="Add money" icon="wallet" onPress={() => router.push({ pathname: '/wallet/add', params: { suggest: String(Math.max(required - balance, 200)) } })} />
          </>
        )}
        <Small style={{ textAlign: 'center', marginTop: 8 }}>Take as many tarot sessions as you like. Each session ends automatically at 20 minutes.</Small>
      </View>

      <Row style={{ justifyContent: 'center', marginTop: 20 }}>
        <Small>Demo:</Small>
        <Button title={tarotReadersOnline ? 'Simulate all readers busy' : 'Simulate readers online'} variant="ghost" small onPress={() => setTarotReadersOnline(tarotReadersOnline ? 0 : 3)} />
      </Row>
    </Screen>
  );
}
