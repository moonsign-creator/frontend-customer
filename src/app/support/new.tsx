import { useState } from 'react';
import { router } from 'expo-router';
import { Button, Chip, Field, Header, Row, Screen, s } from '@/components/ui';
import { Text } from 'react-native';
import { useApp } from '@/lib/store';

const CATS = ['Booking', 'Billing', 'Session quality', 'Reports', 'App issue', 'Other'];

export default function NewTicket() {
  const { addTicket, toast } = useApp();
  const [category, setCategory] = useState('Booking');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const ok = subject.trim().length > 3 && message.trim().length > 10;
  return (
    <Screen footer={<Button title="Submit" disabled={!ok} onPress={() => { addTicket({ category, subject: subject.trim(), message: message.trim() }); toast('Query submitted'); router.back(); }} />}>
      <Header title="New query" />
      <Text style={s.label}>Category</Text>
      <Row style={{ flexWrap: 'wrap', marginBottom: 14 }}>
        {CATS.map((c) => <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />)}
      </Row>
      <Field label="Subject" value={subject} onChangeText={setSubject} placeholder="Short summary" />
      <Field label="Details" value={message} onChangeText={setMessage} multiline placeholder="Tell us what happened. Include the session date if relevant." />
    </Screen>
  );
}
