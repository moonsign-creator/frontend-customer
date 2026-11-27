import { Pressable, Text, View } from 'react-native';
import { Slot, fmtDay, fmtTime } from '@/lib/data';
import { colors, radius } from '@/lib/theme';
import { Small } from './ui';

/** Hourly blocks within the next 24 hours; taken blocks are greyed out (UC-03 step 5). */
export function SlotPicker({ slots, value, onChange, exclude }: { slots: Slot[]; value?: number; onChange: (start: number) => void; exclude?: number }) {
  const groups: Record<string, Slot[]> = {};
  slots.forEach((sl) => {
    const k = fmtDay(sl.start);
    (groups[k] ??= []).push(sl);
  });
  return (
    <View>
      {Object.entries(groups).map(([day, list]) => (
        <View key={day} style={{ marginBottom: 14 }}>
          <Text style={{ fontWeight: '700', color: colors.muted, marginBottom: 8, textTransform: 'uppercase', fontSize: 12, letterSpacing: 0.6 }}>{day}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {list.map((sl) => {
              const disabled = !sl.available || sl.start === exclude;
              const selected = value === sl.start;
              return (
                <Pressable
                  key={sl.start}
                  disabled={disabled}
                  onPress={() => onChange(sl.start)}
                  style={{
                    width: '31%', paddingVertical: 12, borderRadius: radius.md, alignItems: 'center', borderWidth: 1.5,
                    borderColor: selected ? colors.primary : colors.line,
                    backgroundColor: selected ? colors.primary : disabled ? '#F0EEF4' : colors.white,
                  }}
                >
                  <Text style={{ fontWeight: '700', color: selected ? colors.white : disabled ? colors.faint : colors.ink, textDecorationLine: disabled ? 'line-through' : 'none' }}>
                    {fmtTime(sl.start)}
                  </Text>
                  {sl.sameBlock && !disabled ? <Text style={{ fontSize: 10, color: selected ? colors.white : colors.success, fontWeight: '700' }}>STARTS SOON</Text> : null}
                  {sl.start === exclude ? <Text style={{ fontSize: 10, color: colors.faint }}>current</Text> : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <Small>Greyed-out times are fully booked. You pick a time and we assign an available astrologer.</Small>
    </View>
  );
}
