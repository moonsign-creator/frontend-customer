import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Field, H2, Notice, P, Row, Small, Stars } from '@/components/ui';
import { useApp } from '@/lib/store';
import {
  MAX_MINUTES, PREREAD_MIN, SLABS, blockedReason, chargeFor, fmtDuration, inr, practitioner, slabFor, slabPrice,
} from '@/lib/data';
import { colors, radius } from '@/lib/theme';

type Stage = 'preread' | 'connecting' | 'live' | 'summary';

const MOCK_REPLIES_ASTRO = [
  'Namaste. I have gone through the chart and your questions carefully.',
  'Your ascendant lord is well placed, and Jupiter is transiting your 9th house. This supports growth, but patience is needed until the next new moon.',
  'For the matter you asked about, the period after mid-January looks favourable. Avoid major commitments in the next three weeks.',
  'I will also share a few simple remedies. They will appear in your session history as text.',
];
const MOCK_REPLIES_TAROT = [
  'Hello! Take a deep breath and think of your question. I am drawing three cards for you.',
  'The first card is the Three of Pentacles: teamwork and recognition are coming your way.',
  'The second card, the Star, shows hope and healing. The difficult phase is ending.',
  'The last card is the Chariot. Move forward with confidence, but keep your emotions steady.',
];

export default function Session() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, profiles, chats, appendChat, finishSession, rate, toast } = useApp();
  const b = bookings.find((x) => x.id === id);
  const isTarot = b?.service === 'tarot';
  const [stage, setStage] = useState<Stage>(isTarot ? 'connecting' : 'preread');
  const [prereadLeft, setPrereadLeft] = useState(PREREAD_MIN * 60);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [warnedFor, setWarnedFor] = useState<number[]>([]);
  const [warning, setWarning] = useState<number | null>(null);
  const [dropped, setDropped] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [input, setInput] = useState('');
  const [blocked, setBlocked] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [result, setResult] = useState<{ sec: number; charged: number } | null>(null);
  const replyIdx = useRef(0);
  const scroller = useRef<ScrollViewInstance>(null);

  const pr = practitioner(b?.practitionerId);
  const prof = profiles.find((p) => p.id === b?.profileId);
  const messages = chats[id ?? ''] ?? [];

  // Pre-read countdown (astrology only)
  useEffect(() => {
    if (stage !== 'preread') return;
    const t = setInterval(() => setPrereadLeft((l) => Math.max(0, l - 1 * speed)), 1000);
    return () => clearInterval(t);
  }, [stage, speed]);
  useEffect(() => { if (stage === 'preread' && prereadLeft <= 0) setStage('live'); }, [prereadLeft, stage]);

  // Tarot: connect straight to the reader
  useEffect(() => {
    if (stage !== 'connecting') return;
    const t = setTimeout(() => setStage('live'), 1800);
    return () => clearTimeout(t);
  }, [stage]);

  // Server-controlled timer (simulated). Keeps running while disconnected.
  useEffect(() => {
    if (stage !== 'live') return;
    const t = setInterval(() => setElapsed((e) => e + 0.25 * speed), 250);
    return () => clearInterval(t);
  }, [stage, speed]);

  // Opening message
  useEffect(() => {
    if (stage === 'live' && b && b.mode === 'chat' && !messages.length) {
      appendChat(b.id, { from: 'system', text: 'Session started. This conversation is securely stored.' });
      setTimeout(() => sendReply(), 1200);
    }
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

  // Slab warnings, one minute before each next rate, and auto-end at max
  useEffect(() => {
    if (stage !== 'live' || !b) return;
    for (const slab of [10, 15]) {
      if (elapsed >= (slab - 1) * 60 && elapsed < slab * 60 && !warnedFor.includes(slab)) {
        setWarnedFor((w) => [...w, slab]);
        setWarning(slab === 10 ? 15 : 20);
      }
    }
    if (elapsed >= MAX_MINUTES * 60) end('auto');
  }, [elapsed]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { scroller.current?.scrollToEnd({ animated: true }); }, [messages.length]);

  if (!b) return <SafeAreaView style={{ flex: 1, padding: 16 }}><P>Session not found.</P><Button title="Go home" onPress={() => router.replace('/')} /></SafeAreaView>;

  function sendReply() {
    if (!b) return;
    const list = isTarot ? MOCK_REPLIES_TAROT : MOCK_REPLIES_ASTRO;
    if (replyIdx.current >= list.length) return;
    appendChat(b.id, { from: 'them', text: list[replyIdx.current++] });
  }

  function send() {
    const text = input.trim();
    if (!text || !b) return;
    const reason = blockedReason(text);
    if (reason) { setBlocked(reason); return; }
    setBlocked(null);
    appendChat(b.id, { from: 'me', text });
    setInput('');
    setTimeout(sendReply, 2000);
  }

  function end(by: 'customer' | 'practitioner' | 'auto') {
    if (!b) return;
    const sec = Math.min(elapsed, MAX_MINUTES * 60);
    const charged = chargeFor(b.service, b.mode, sec);
    finishSession(b.id, sec, by);
    setResult({ sec, charged });
    setStage('summary');
  }

  const slab = slabFor(elapsed);
  const pct = Math.min(1, elapsed / (MAX_MINUTES * 60));

  // ---------- Summary ----------
  if (stage === 'summary' && result) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={{ alignItems: 'center', marginVertical: 24 }}>
            <Ionicons name="checkmark-circle" size={64} color={colors.success} />
            <Text style={{ fontSize: 24, fontWeight: '800', color: colors.ink, marginTop: 8 }}>Session complete</Text>
            <Small>with {pr?.name}</Small>
          </View>
          <Card>
            <Row style={{ justifyContent: 'space-around' }}>
              <View style={{ alignItems: 'center' }}><Small>Duration</Small><Text style={{ fontSize: 22, fontWeight: '800', color: colors.ink }}>{fmtDuration(result.sec)}</Text></View>
              <View style={{ alignItems: 'center' }}><Small>Charged</Small><Text style={{ fontSize: 22, fontWeight: '800', color: colors.ink }}>{inr(result.charged)}</Text></View>
            </Row>
            <Small style={{ textAlign: 'center', marginTop: 10 }}>Only the time you attended was charged ({slabFor(result.sec)}-minute rate).</Small>
          </Card>
          <H2>How was your session?</H2>
          <Card>
            <View style={{ alignItems: 'center', marginBottom: 12 }}><Stars value={stars} onChange={setStars} size={36} /></View>
            <Field label="Feedback (optional)" value={feedback} onChangeText={setFeedback} multiline placeholder="Used only for quality and training" />
            <Button title="Submit feedback" disabled={!stars} onPress={() => { rate(b.id, stars, feedback); toast('Thank you for your feedback'); router.replace('/(tabs)'); }} />
          </Card>
          <Button title="Skip" variant="ghost" onPress={() => router.replace('/(tabs)')} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ---------- Pre-read / connecting ----------
  if (stage === 'preread' || stage === 'connecting') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.primaryDark }}>
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
            <Ionicons name={isTarot ? 'sparkles' : 'planet'} size={56} color={colors.gold} />
          </View>
          {stage === 'preread' ? (
            <>
              <Text style={{ color: colors.white, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{pr?.name} is reading your horoscope</Text>
              <Text style={{ color: '#C9C2F0', textAlign: 'center', marginTop: 8, lineHeight: 22 }}>
                The astrologer is reading {prof?.relation === 'Self' ? 'your' : `${prof?.name.split(' ')[0]}'s`} horoscope and preparing answers to your questions. Your session will begin within 10 minutes.
              </Text>
              <Text style={{ color: colors.gold, fontSize: 40, fontWeight: '800', marginTop: 24, fontVariant: ['tabular-nums'] }}>{fmtDuration(prereadLeft)}</Text>
              <Text style={{ color: '#C9C2F0', fontSize: 13, marginTop: 4 }}>Please stay on this screen</Text>
              <View style={{ marginTop: 24, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.08)' }}>
                <Text style={{ color: '#C9C2F0', fontSize: 13, textAlign: 'center' }}>
                  <Ionicons name="lock-closed" size={12} /> This session will be securely stored. Notes may be shared with a future practitioner for continuity.
                </Text>
              </View>
              <Button title="Demo: astrologer starts now" variant="gold" small style={{ marginTop: 24 }} onPress={() => setStage('live')} />
            </>
          ) : (
            <>
              <Text style={{ color: colors.white, fontSize: 20, fontWeight: '800' }}>Connecting you to a reader…</Text>
              <Text style={{ color: '#C9C2F0', marginTop: 8 }}>This usually takes a few seconds</Text>
            </>
          )}
          <Pressable onPress={() => router.back()} style={{ marginTop: 20, padding: 8 }}><Text style={{ color: '#C9C2F0', fontWeight: '700' }}>Leave</Text></Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ---------- Live ----------
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Top bar with server timer and slab position */}
      <View style={{ backgroundColor: colors.primaryDark, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontWeight: '800', fontSize: 16 }}>{pr?.name}</Text>
            <Text style={{ color: '#C9C2F0', fontSize: 12 }}>{isTarot ? 'Tarot' : 'Astrology'} · {b.mode === 'chat' ? 'Chat' : 'Voice'} · for {prof?.name.split(' ')[0]}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: colors.gold, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{fmtDuration(elapsed)}</Text>
            <Text style={{ color: '#C9C2F0', fontSize: 11 }}>{slab}-min rate · {inr(slabPrice(b.service, b.mode, slab))}</Text>
          </View>
        </Row>
        <View style={{ marginTop: 10, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}>
          <View style={{ width: `${pct * 100}%`, height: 6, backgroundColor: colors.gold }} />
        </View>
        <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
          <Text style={{ color: '#9D95CF', fontSize: 10 }}>0</Text>
          {SLABS.map((m) => <Text key={m} style={{ color: slab === m ? colors.gold : '#9D95CF', fontSize: 10, fontWeight: '700' }}>{m} min</Text>)}
        </Row>
      </View>

      {warning ? (
        <View style={{ margin: 12, marginBottom: 0, padding: 12, borderRadius: radius.md, backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: '#F2C77E' }}>
          <Text style={{ fontWeight: '700', color: colors.ink }}>You're about to move into the {warning}-minute rate ({inr(slabPrice(b.service, b.mode, warning as 15 | 20))})</Text>
          <Text style={{ color: colors.muted, marginTop: 2, marginBottom: 8 }}>No recharge needed; your balance was confirmed at booking.</Text>
          <Row>
            <Button title="Continue" small onPress={() => setWarning(null)} />
            <Button title="End now" small variant="secondary" onPress={() => end('customer')} />
          </Row>
        </View>
      ) : null}

      {dropped ? (
        <View style={{ margin: 12, marginBottom: 0 }}>
          <Notice tone="danger" icon="cloud-offline">Connection lost. The timer keeps running on the server; rejoin within the remaining time.</Notice>
          <Button title="Rejoin session" icon="refresh" onPress={() => { setDropped(false); toast('Reconnected'); }} />
        </View>
      ) : null}

      {b.mode === 'chat' ? (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ padding: 12, gap: 8 }}>
            {messages.map((m) => (
              m.from === 'system' ? (
                <Text key={m.id} style={{ alignSelf: 'center', color: colors.muted, fontSize: 12, marginVertical: 4 }}>{m.text}</Text>
              ) : (
                <View key={m.id} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '82%', backgroundColor: m.from === 'me' ? colors.primary : colors.white, borderRadius: 16, borderBottomRightRadius: m.from === 'me' ? 4 : 16, borderBottomLeftRadius: m.from === 'me' ? 16 : 4, padding: 12, borderWidth: m.from === 'me' ? 0 : 1, borderColor: colors.line }}>
                  <Text style={{ color: m.from === 'me' ? colors.white : colors.ink, lineHeight: 21 }}>{m.text}</Text>
                </View>
              )
            ))}
          </ScrollView>
          {blocked ? <View style={{ paddingHorizontal: 12 }}><Notice tone="danger" icon="shield">{blocked} Message not sent.</Notice></View> : null}
          <Row style={{ padding: 10, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white }}>
            <TextInput
              value={input}
              onChangeText={(v) => { setInput(v); setBlocked(null); }}
              placeholder="Type your message"
              placeholderTextColor={colors.faint}
              editable={!dropped}
              onSubmitEditing={send}
              style={{ flex: 1, backgroundColor: colors.bg, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: colors.ink }}
            />
            <Pressable onPress={send} accessibilityLabel="Send" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="send" size={18} color={colors.white} />
            </Pressable>
          </Row>
        </KeyboardAvoidingView>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ width: 140, height: 140, borderRadius: 70, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 6, borderColor: dropped ? colors.line : colors.primary + '40' }}>
            <Text style={{ fontSize: 52, fontWeight: '800', color: colors.primary }}>{pr?.name.replace(/^(Pt\.|Dr\.|Acharya)\s/, '')[0]}</Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: colors.ink, marginTop: 16 }}>{pr?.name}</Text>
          <Row style={{ marginTop: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger }} />
            <Small>Recording · securely stored</Small>
          </Row>
          <Row gap={24} style={{ marginTop: 36 }}>
            <RoundBtn icon={muted ? 'mic-off' : 'mic'} label={muted ? 'Unmute' : 'Mute'} active={muted} onPress={() => setMuted(!muted)} />
            <RoundBtn icon={speaker ? 'volume-high' : 'volume-low'} label="Speaker" active={speaker} onPress={() => setSpeaker(!speaker)} />
          </Row>
        </View>
      )}

      {/* Bottom controls */}
      <View style={{ padding: 12, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line }}>
        {confirmEnd ? (
          <Row>
            <Button title="Keep talking" variant="secondary" style={{ flex: 1 }} onPress={() => setConfirmEnd(false)} />
            <Button title={`End · ${inr(chargeFor(b.service, b.mode, elapsed))}`} variant="danger" style={{ flex: 1 }} onPress={() => end('customer')} />
          </Row>
        ) : (
          <Button title={b.mode === 'voice' ? 'End call' : 'End session'} icon={b.mode === 'voice' ? 'call' : 'close-circle'} variant="danger" onPress={() => setConfirmEnd(true)} />
        )}
        <Row style={{ justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }} gap={4}>
          <Small>Demo:</Small>
          <Button title={speed === 1 ? 'Fast-forward ×30' : 'Normal speed'} variant="ghost" small onPress={() => setSpeed(speed === 1 ? 30 : 1)} />
          <Button title="Drop connection" variant="ghost" small onPress={() => setDropped(true)} />
        </Row>
      </View>
    </SafeAreaView>
  );
}

function RoundBtn({ icon, label, active, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ alignItems: 'center' }}>
      <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: active ? colors.primary : colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={26} color={active ? colors.white : colors.ink} />
      </View>
      <Small style={{ marginTop: 6 }}>{label}</Small>
    </Pressable>
  );
}
