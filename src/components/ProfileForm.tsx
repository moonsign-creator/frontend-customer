import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Checkbox, Chip, Field, Row, s } from './ui';
import { PLACES, Profile } from '@/lib/data';
import { colors } from '@/lib/theme';
import { useApp } from '@/lib/store';

const RELATIONS: Profile['relation'][] = ['Self', 'Spouse', 'Child', 'Parent', 'Sibling', 'Other'];

function toDisplayDate(iso?: string) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
function to12(tob?: string) {
  if (!tob) return { t: '', ap: 'AM' as const };
  const [h, m] = tob.split(':').map(Number);
  return { t: `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')}`, ap: (h >= 12 ? 'PM' : 'AM') as 'AM' | 'PM' };
}
function maskDate(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}
function maskTime(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}:${d.slice(2)}`;
}

export function ProfileForm({
  initial, defaultRelation = 'Self', submitLabel, onSubmit, askConsent,
}: {
  initial?: Profile; defaultRelation?: Profile['relation']; submitLabel?: string;
  onSubmit: (p: Omit<Profile, 'id'>) => void; askConsent?: boolean;
}) {
  const { t, consentGiven, setConsent } = useApp();
  const [name, setName] = useState(initial?.name ?? '');
  const [relation, setRelation] = useState<Profile['relation']>(initial?.relation ?? defaultRelation);
  const [dob, setDob] = useState(toDisplayDate(initial?.dob));
  const init12 = to12(initial?.tob);
  const [tob, setTob] = useState(init12.t);
  const [ap, setAp] = useState<'AM' | 'PM'>(init12.ap);
  const [approx, setApprox] = useState(initial?.tobApproximate ?? false);
  const [place, setPlace] = useState(initial?.place ?? '');
  const [placeFocus, setPlaceFocus] = useState(false);
  const [consent, setLocalConsent] = useState(consentGiven);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const suggestions = place.length >= 2 && placeFocus
    ? PLACES.filter((p) => p.toLowerCase().includes(place.toLowerCase()) && p !== place).slice(0, 4)
    : [];

  const submit = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Please enter a name.';
    const dm = dob.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    let iso = '';
    if (!dm) e.dob = 'Use DD/MM/YYYY.';
    else {
      const [, d, m, y] = dm;
      const date = new Date(Number(y), Number(m) - 1, Number(d));
      if (date.getDate() !== Number(d) || date.getMonth() !== Number(m) - 1 || date > new Date() || Number(y) < 1900) e.dob = 'Please enter a valid date of birth.';
      iso = `${y}-${m}-${d}`;
    }
    const tm = tob.match(/^(\d{2}):(\d{2})$/);
    let tob24 = '';
    if (!tm) e.tob = approx ? 'Enter your best guess, e.g. 06:00.' : 'Use HH:MM.';
    else {
      const h = Number(tm[1]);
      const m = Number(tm[2]);
      if (h < 1 || h > 12 || m > 59) e.tob = 'Please enter a valid time.';
      const h24 = (h % 12) + (ap === 'PM' ? 12 : 0);
      tob24 = `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    if (place.trim().length < 2) e.place = 'Please enter the place of birth.';
    if (askConsent && !consent) e.consent = 'Please accept to continue.';
    setErrors(e);
    if (Object.keys(e).length) return;
    if (askConsent) setConsent(true);
    onSubmit({ name: name.trim(), relation, dob: iso, tob: tob24, tobApproximate: approx, place: place.trim() });
  };

  return (
    <View>
      <Field label={t('Full name')} value={name} onChangeText={setName} placeholder="e.g. Rahul Verma" error={errors.name} autoCapitalize="words" />
      <Text style={s.label}>Relation</Text>
      <Row style={{ flexWrap: 'wrap', marginBottom: 14 }}>
        {RELATIONS.map((r) => <Chip key={r} label={r} selected={relation === r} onPress={() => setRelation(r)} />)}
      </Row>
      <Field label={t('Date of birth')} value={dob} onChangeText={(v) => setDob(maskDate(v))} placeholder="DD/MM/YYYY" keyboardType="number-pad" error={errors.dob} />
      <Text style={s.label}>{t('Time of birth')}</Text>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Field value={tob} onChangeText={(v) => setTob(maskTime(v))} placeholder="HH:MM" keyboardType="number-pad" error={errors.tob} />
        </View>
        <Row style={{ paddingTop: 6 }}>
          <Chip label="AM" selected={ap === 'AM'} onPress={() => setAp('AM')} />
          <Chip label="PM" selected={ap === 'PM'} onPress={() => setAp('PM')} />
        </Row>
      </Row>
      <View style={{ marginTop: -6, marginBottom: 8 }}>
        <Checkbox checked={approx} onChange={setApprox} label={t("I don't know the exact time") + ' (mark as approximate)'} />
        {approx ? <Text style={[s.small, { marginLeft: 32 }]}>Your astrologer will see that the birth time is approximate.</Text> : null}
      </View>
      <View style={{ zIndex: 10 }}>
        <Field
          label={t('Place of birth')} value={place} onChangeText={setPlace} placeholder="City, State"
          onFocus={() => setPlaceFocus(true)} onBlur={() => setTimeout(() => setPlaceFocus(false), 150)} error={errors.place}
        />
        {suggestions.length ? (
          <View style={{ marginTop: -10, marginBottom: 14, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.white }}>
            {suggestions.map((p) => (
              <Pressable key={p} onPress={() => { setPlace(p); setPlaceFocus(false); }} style={{ padding: 12, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Ionicons name="location-outline" size={16} color={colors.muted} />
                <Text style={{ color: colors.ink }}>{p}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
      {askConsent ? (
        <View style={{ marginBottom: 12 }}>
          <Checkbox
            checked={consent}
            onChange={setLocalConsent}
            label="I agree that my consultations will be securely recorded and stored, and that session notes may be shared with a future practitioner for continuity."
          />
          {errors.consent ? <Text style={[s.small, { color: colors.danger, marginLeft: 32 }]}>{errors.consent}</Text> : null}
        </View>
      ) : null}
      <Button title={submitLabel ?? t('Save profile')} onPress={submit} />
    </View>
  );
}
