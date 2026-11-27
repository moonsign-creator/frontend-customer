import { useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Header, Notice, P, Screen } from '@/components/ui';
import { SlotPicker } from '@/components/SlotPicker';
import { useApp } from '@/lib/store';
import { fmtDay, fmtTime, slotsNext24h } from '@/lib/data';

export default function Reschedule() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, reschedule, canReschedule, toast } = useApp();
  const b = bookings.find((x) => x.id === id);
  const slots = useMemo(() => slotsNext24h(), []);
  const [slot, setSlot] = useState<number>();
  if (!b) return <Screen><Header title="Reschedule" /><P>Booking not found.</P></Screen>;
  const rs = canReschedule(b);

  return (
    <Screen
      footer={
        <Button
          title={slot ? `Move to ${fmtDay(slot)}, ${fmtTime(slot)}` : 'Pick a new time'}
          disabled={!slot || !rs.ok}
          onPress={() => { reschedule(b.id, slot!); toast('Rescheduled. Your old slot has been released.'); router.back(); }}
        />
      }
    >
      <Header title="Reschedule" subtitle={`Currently ${fmtDay(b.slotStart)}, ${fmtTime(b.slotStart)}`} />
      {rs.ok ? (
        <Notice tone="success">{b.rescheduleCount === 0 ? 'Your first reschedule is free.' : rs.reason}</Notice>
      ) : (
        <Notice tone="danger">{rs.reason}</Notice>
      )}
      {b.rescheduleCount === 0 ? <Notice tone="info">After this change, another reschedule will only be possible more than 12 hours before the session.</Notice> : null}
      <SlotPicker slots={slots} value={slot} onChange={setSlot} exclude={b.slotStart} />
    </Screen>
  );
}
