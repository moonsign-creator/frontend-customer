import { Text, View } from 'react-native';
import { Mode, SLABS, Service, inr, slabPrice } from '@/lib/data';
import { colors, radius } from '@/lib/theme';

export function SlabTable({ service, mode, current }: { service: Service; mode: Mode; current?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {SLABS.map((m) => {
        const active = current === m;
        return (
          <View key={m} style={{ flex: 1, padding: 10, borderRadius: radius.md, borderWidth: 1.5, borderColor: active ? colors.gold : colors.line, backgroundColor: active ? colors.goldSoft : colors.white, alignItems: 'center' }}>
            <Text style={{ fontSize: 12, color: colors.muted, fontWeight: '600' }}>up to {m} min</Text>
            <Text style={{ fontSize: 17, fontWeight: '800', color: colors.ink }}>{inr(slabPrice(service, mode, m))}</Text>
          </View>
        );
      })}
    </View>
  );
}
