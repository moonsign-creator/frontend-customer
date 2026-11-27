import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Badge, Button, Card, Checkbox, Chip, Divider, Field, H2, Header, Notice, P, Row, Screen, Small,
} from '@/components/ui';
import { SlabTable } from '@/components/SlabTable';
import { SlotPicker } from '@/components/SlotPicker';
import { ProfileForm } from '@/components/ProfileForm';
import { useApp } from '@/lib/store';
import {
  COMMON_QUESTIONS, Mode, ageFrom, categoriesForAge, fmtDay, fmtTime, inr, maxPrice, practitioner, slabPrice, slotsNext24h,
} from '@/lib/data';
import { colors, radius } from '@/lib/theme';

const STEPS = ['Profile', 'Mode', 'Questions', 'Time', 'Confirm'];
const SAMPLE_TRANSCRIPT = 'I have been working at the same company for six years and feel stuck. I have an offer from another city but my family is hesitant.';

export default function NewBooking() {
  const params = useLocalSearchParams<{ practitionerId?: string; profileId?: string }>();
  const app = useApp();
  const { t, profiles, balance, consentGiven, setConsent, hasConsultationOnDay, createBooking, addProfile } = app;

  const [step, setStep] = useState(0);
  const [profileId, setProfileId] = useState<string | undefined>(params.profileId);
  const [addingProfile, setAddingProfile] = useState(false);
  const [mode, setMode] = useState<Mode>('chat');
  const [category, setCategory] = useState<string>();
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [listening, setListening] = useState(false);
  const [practitionerId, setPractitionerId] = useState<string | undefined>(params.practitionerId);
  const [slot, setSlot] = useState<number>();
  const [consent, setLocalConsent] = useState(consentGiven);

  const profile = profiles.find((p) => p.id === profileId);
  const age = profile ? ageFrom(profile.dob) : 30;
  const cats = categoriesForAge(age);
  useEffect(() => { setCategory(cats.def); setPicked([]); }, [profileId]); // eslint-disable-line react-hooks/exhaustive-deps

  const required = maxPrice('astrology', mode);
  const enoughBalance = balance >= required;
  const slots = useMemo(() => slotsNext24h(Date.now(), practitionerId), [practitionerId]);
  const freeSlots = slots.filter((s) => s.available);
  const pastPractitioner = practitioner(practitionerId);

  // Simulated voice-to-text for the question box.
  useEffect(() => {
    if (!listening) return;
    const id = setTimeout(() => { setNote((n) => (n ? n + ' ' : '') + SAMPLE_TRANSCRIPT); setListening(false); }, 1600);
    return () => clearTimeout(id);
  }, [listening]);

  const canNext = [
    !!profileId && !hasConsultationOnDay(profileId, Date.now()),
    enoughBalance,
    picked.length > 0 || note.trim().length > 5,
    !!slot,
    consent,
  ][step];

  const confirm = () => {
    if (!profileId || !slot) return;
    if (!consentGiven) setConsent(true);
    const b = createBooking({
      profileId, service: 'astrology', mode, slotStart: slot, practitionerId, category,
      questions: picked, note: note.trim() || undefined,
    });
    router.replace({ pathname: '/booking/[id]', params: { id: b.id, justBooked: '1' } });
  };

  return (
    <Screen
      edges={['top']}
      footer={
        addingProfile ? undefined : (
          <Row gap={10}>
            {step > 0 ? <Button title="Back" variant="secondary" onPress={() => setStep(step - 1)} style={{ flex: 1 }} /> : null}
            {step < 4 ? (
              <Button title={t('Continue')} disabled={!canNext} onPress={() => setStep(step + 1)} style={{ flex: 2 }} />
            ) : (
              <Button title={t('Confirm booking')} disabled={!canNext} onPress={confirm} style={{ flex: 2 }} icon="checkmark-circle" />
            )}
          </Row>
        )
      }
    >
      <Header title={t('Book consultation')} subtitle={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`} />
      <View style={{ flexDirection: 'row', gap: 4, marginBottom: 20 }}>
        {STEPS.map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? colors.primary : colors.line }} />)}
      </View>

      {step === 0 && (
        addingProfile ? (
          <Card>
            <H2>Add a profile</H2>
            <Small style={{ marginBottom: 12 }}>Your booking is saved. You'll return here after adding the profile.</Small>
            <ProfileForm
              defaultRelation="Spouse"
              submitLabel="Save and continue booking"
              onSubmit={(p) => { const np = addProfile(p); setProfileId(np.id); setAddingProfile(false); }}
            />
            <Button title="Cancel" variant="ghost" onPress={() => setAddingProfile(false)} />
          </Card>
        ) : (
          <View>
            <H2>{t('Who is this consultation for?')}</H2>
            {profiles.map((p) => {
              const booked = hasConsultationOnDay(p.id, Date.now());
              const sel = p.id === profileId;
              return (
                <Pressable
                  key={p.id}
                  disabled={booked}
                  onPress={() => setProfileId(p.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 2, marginBottom: 10, backgroundColor: colors.white, borderColor: sel ? colors.primary : colors.line, opacity: booked ? 0.5 : 1 }}
                >
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 18 }}>{p.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', fontSize: 16, color: colors.ink }}>{p.name}</Text>
                    <Small>{p.relation} · {ageFrom(p.dob)} yrs{p.tobApproximate ? ' · approx. birth time' : ''}</Small>
                    {booked ? <Small style={{ color: colors.warning }}>Already has a consultation today</Small> : null}
                  </View>
                  <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={22} color={sel ? colors.primary : colors.faint} />
                </Pressable>
              );
            })}
            <Button title="Add a family member" variant="ghost" icon="person-add" onPress={() => setAddingProfile(true)} />
            <Small style={{ marginTop: 8 }}>One consultation per profile per day.</Small>
          </View>
        )
      )}

      {step === 1 && (
        <View>
          <H2>{t('How would you like to talk?')}</H2>
          <Row gap={10} style={{ marginBottom: 16 }}>
            {(['chat', 'voice'] as Mode[]).map((m) => (
              <Pressable key={m} onPress={() => setMode(m)} style={{ flex: 1, padding: 16, borderRadius: radius.lg, borderWidth: 2, alignItems: 'center', backgroundColor: colors.white, borderColor: mode === m ? colors.primary : colors.line }}>
                <Ionicons name={m === 'chat' ? 'chatbubble-ellipses' : 'call'} size={28} color={mode === m ? colors.primary : colors.muted} />
                <Text style={{ fontWeight: '700', marginTop: 6, color: colors.ink }}>{m === 'chat' ? t('Chat') : t('Voice call')}</Text>
              </Pressable>
            ))}
          </Row>
          <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 8 }}>What each stage costs</Text>
          <SlabTable service="astrology" mode={mode} />
          <Small style={{ marginTop: 8, marginBottom: 16 }}>You only pay for the stage you reach. We'll warn you before you move into the next rate.</Small>
          {enoughBalance ? (
            <Notice tone="success">Your wallet ({inr(balance)}) covers the full 20 minutes ({inr(required)}). Nothing is deducted until the session ends.</Notice>
          ) : (
            <>
              <Notice tone="danger">You need at least {inr(required)} in your wallet to book (the 20-minute price). Current balance: {inr(balance)}.</Notice>
              <Button title={`Add ${inr(Math.max(required - balance, 200))} or more`} icon="wallet" onPress={() => router.push({ pathname: '/wallet/add', params: { suggest: String(Math.max(required - balance, 200)) } })} />
              <Small style={{ marginTop: 8, textAlign: 'center' }}>You'll come right back here after recharging.</Small>
            </>
          )}
        </View>
      )}

      {step === 2 && profile && (
        <View>
          <H2>{t('What would you like to ask?')}</H2>
          <Small style={{ marginBottom: 10 }}>Topics suggested for {profile.name.split(' ')[0]} ({age} yrs).</Small>
          <Row style={{ flexWrap: 'wrap', marginBottom: 16 }}>
            {cats.list.map((c) => <Chip key={c} label={c} selected={category === c} onPress={() => { setCategory(c); setPicked([]); }} />)}
          </Row>
          <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 6 }}>Most asked questions</Text>
          <Card style={{ paddingVertical: 6 }}>
            {(COMMON_QUESTIONS[category ?? 'Others'] ?? COMMON_QUESTIONS.Others).map((q) => (
              <Checkbox key={q} label={q} checked={picked.includes(q)} onChange={(v) => setPicked(v ? [...picked, q] : picked.filter((x) => x !== q))} />
            ))}
          </Card>
          <View>
            <Field
              label="Describe your situation (optional)"
              value={note}
              onChangeText={setNote}
              multiline
              placeholder="Write here, or tap the mic and speak"
              style={{ paddingRight: 56 }}
            />
            <Pressable
              onPress={() => setListening(true)}
              accessibilityLabel="Speak your question"
              style={{ position: 'absolute', right: 10, top: 36, width: 40, height: 40, borderRadius: 20, backgroundColor: listening ? colors.danger : colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name={listening ? 'radio' : 'mic'} size={20} color={listening ? colors.white : colors.primary} />
            </Pressable>
            {listening ? <Small style={{ color: colors.danger, marginTop: -8, marginBottom: 8 }}>Listening… speak in English or Hindi</Small> : null}
          </View>
        </View>
      )}

      {step === 3 && (
        <View>
          <H2>{t('Pick a time')}</H2>
          {pastPractitioner ? (
            <Notice tone="info" icon="person">
              Showing free times for {pastPractitioner.name} only.
            </Notice>
          ) : null}
          {pastPractitioner && freeSlots.length === 0 ? (
            <>
              <Notice tone="warning">{pastPractitioner.name} has no free times in the next 24 hours.</Notice>
              <Button title="Book with any available astrologer" onPress={() => { setPractitionerId(undefined); setSlot(undefined); }} />
            </>
          ) : (
            <SlotPicker slots={slots} value={slot} onChange={setSlot} />
          )}
          {pastPractitioner && freeSlots.length > 0 ? (
            <Button title="Show times for any astrologer" variant="ghost" style={{ marginTop: 8 }} onPress={() => { setPractitionerId(undefined); setSlot(undefined); }} />
          ) : null}
        </View>
      )}

      {step === 4 && profile && slot && (
        <View>
          <H2>{t('Review & confirm')}</H2>
          <Card>
            <Line label="For" value={`${profile.name} (${profile.relation})`} />
            <Line label="When" value={`${fmtDay(slot)}, ${fmtTime(slot)}`} />
            <Line label="Mode" value={mode === 'chat' ? 'Chat' : 'Voice call'} />
            <Line label="Astrologer" value={pastPractitioner?.name ?? 'Assigned when you confirm'} />
            <Line label="Topic" value={category ?? ''} />
            <Divider />
            <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 4 }}>Your questions</Text>
            {picked.map((q) => <P key={q}>• {q}</P>)}
            {note ? <P muted style={{ marginTop: 4 }}>“{note}”</P> : null}
            <Divider />
            <Row style={{ justifyContent: 'space-between' }}>
              <Small>Charged after the session</Small>
              <Badge label={`${inr(slabPrice('astrology', mode, 10))} – ${inr(maxPrice('astrology', mode))}`} tone="gold" />
            </Row>
          </Card>
          <Notice tone="info">The astrologer reads your chart for 10 minutes before the session. We'll notify you when that starts. If you don't join within 4 minutes of the astrologer being ready, a no-show charge applies.</Notice>
          {!consentGiven ? (
            <Checkbox checked={consent} onChange={setLocalConsent} label="I agree that this session will be securely recorded, and its notes may be shared with a future practitioner for continuity." />
          ) : (
            <Small>Recording consent was given when you created your profile.</Small>
          )}
        </View>
      )}
    </Screen>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <Row style={{ justifyContent: 'space-between', paddingVertical: 5 }}>
      <Small>{label}</Small>
      <Text style={{ fontWeight: '700', color: colors.ink, flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </Row>
  );
}
