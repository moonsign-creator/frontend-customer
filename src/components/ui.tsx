import React from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps,
  TextStyle, View, ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors, radius } from '@/lib/theme';
import { useApp } from '@/lib/store';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Screen({
  children, scroll = true, padded = true, style, edges = ['top'], footer,
}: {
  children: React.ReactNode; scroll?: boolean; padded?: boolean; style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom')[]; footer?: React.ReactNode;
}) {
  const inner = padded ? { padding: 16, paddingBottom: 32 } : undefined;
  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.bg }, style]}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
      {footer ? <View style={s.footer}>{footer}</View> : null}
      <Toast />
    </SafeAreaView>
  );
}

function Toast() {
  const { toastMsg } = useApp();
  if (!toastMsg) return null;
  return (
    <View pointerEvents="none" style={s.toastWrap}>
      <View style={s.toast}><Text style={{ color: colors.white, fontWeight: '600' }}>{toastMsg}</Text></View>
    </View>
  );
}

export function Header({ title, subtitle, back = true, right }: { title: string; subtitle?: string; back?: boolean; right?: React.ReactNode }) {
  return (
    <View style={s.header}>
      {back ? (
        <Pressable accessibilityLabel="Back" hitSlop={10} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={s.h1}>{title}</Text>
        {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function H2({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h2, style]}>{children}</Text>;
}
export function P({ children, style, muted }: { children: React.ReactNode; style?: StyleProp<TextStyle>; muted?: boolean }) {
  return <Text style={[s.p, muted && { color: colors.muted }, style]}>{children}</Text>;
}
export function Small({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.small, style]}>{children}</Text>;
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

export function Button({
  title, onPress, variant = 'primary', disabled, icon, loading, style, small,
}: {
  title: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
  disabled?: boolean; icon?: IconName; loading?: boolean; style?: StyleProp<ViewStyle>; small?: boolean;
}) {
  const v = {
    primary: { bg: colors.primary, fg: colors.white, border: colors.primary },
    secondary: { bg: colors.white, fg: colors.primary, border: colors.primary },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.danger, fg: colors.white, border: colors.danger },
    gold: { bg: colors.gold, fg: colors.primaryDark, border: colors.gold },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        small && { paddingVertical: 8, paddingHorizontal: 14 },
        { backgroundColor: v.bg, borderColor: v.border },
        (disabled || loading) && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={v.fg} style={{ marginRight: 8 }} /> : null}
          <Text style={[s.btnText, small && { fontSize: 14 }, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({ label, hint, error, ...props }: TextInputProps & { label?: string; hint?: string; error?: string | null }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput placeholderTextColor={colors.faint} {...props} style={[s.input, props.multiline && { minHeight: 96, textAlignVertical: 'top' }, error ? { borderColor: colors.danger } : null, props.style]} />
      {error ? <Text style={[s.small, { color: colors.danger, marginTop: 4 }]}>{error}</Text> : hint ? <Text style={[s.small, { marginTop: 4 }]}>{hint}</Text> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress, disabled, icon }: { label: string; selected?: boolean; onPress?: () => void; disabled?: boolean; icon?: IconName }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[s.chip, selected && { backgroundColor: colors.primary, borderColor: colors.primary }, disabled && { opacity: 0.4 }]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? colors.white : colors.primary} style={{ marginRight: 6 }} /> : null}
      <Text style={[s.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style, gap = 8 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function ListItem({ icon, title, subtitle, right, onPress, tint = colors.primary }: { icon: IconName; title: string; subtitle?: string; right?: React.ReactNode; onPress?: () => void; tint?: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.listItem, pressed && onPress && { backgroundColor: colors.primarySoft }]}>
      <View style={[s.iconBubble, { backgroundColor: tint + '1A' }]}><Ionicons name={icon} size={20} color={tint} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.listTitle}>{title}</Text>
        {subtitle ? <Text style={s.small}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.faint} /> : null)}
    </Pressable>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'success' | 'warning' | 'danger' | 'muted' | 'gold' }) {
  const m = {
    primary: [colors.primarySoft, colors.primary],
    success: [colors.successSoft, colors.success],
    warning: [colors.warningSoft, colors.warning],
    danger: [colors.dangerSoft, colors.danger],
    muted: [colors.line, colors.muted],
    gold: [colors.goldSoft, colors.warning],
  }[tone];
  return (
    <View style={{ backgroundColor: m[0], borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ color: m[1], fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function Notice({ tone = 'warning', icon, children }: { tone?: 'warning' | 'danger' | 'success' | 'info'; icon?: IconName; children: React.ReactNode }) {
  const m = {
    warning: [colors.warningSoft, colors.warning, 'alert-circle'],
    danger: [colors.dangerSoft, colors.danger, 'close-circle'],
    success: [colors.successSoft, colors.success, 'checkmark-circle'],
    info: [colors.primarySoft, colors.primary, 'information-circle'],
  }[tone] as [string, string, IconName];
  return (
    <View style={[s.notice, { backgroundColor: m[0] }]}>
      <Ionicons name={icon ?? m[2]} size={20} color={m[1]} style={{ marginTop: 1 }} />
      <Text style={{ flex: 1, color: colors.ink, lineHeight: 20 }}>{children}</Text>
    </View>
  );
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable onPress={() => onChange(!checked)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 }}>
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={22} color={checked ? colors.primary : colors.muted} />
      <Text style={{ flex: 1, color: colors.ink, lineHeight: 20 }}>{label}</Text>
    </Pressable>
  );
}

export function Stars({ value, onChange, size = 30 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <Row gap={6}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => onChange?.(n)} disabled={!onChange} accessibilityLabel={`${n} star`}>
          <Ionicons name={n <= value ? 'star' : 'star-outline'} size={size} color={colors.gold} />
        </Pressable>
      ))}
    </Row>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 12 }} />;
}

export function Empty({ icon, title, text }: { icon: IconName; title: string; text?: string }) {
  return (
    <View style={{ alignItems: 'center', padding: 32 }}>
      <Ionicons name={icon} size={40} color={colors.faint} />
      <Text style={[s.h2, { marginTop: 12, textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[s.p, { color: colors.muted, textAlign: 'center' }]}>{text}</Text> : null}
    </View>
  );
}

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  h1: { fontSize: 24, fontWeight: '800', color: colors.ink },
  h2: { fontSize: 17, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  sub: { fontSize: 14, color: colors.muted, marginTop: 2 },
  p: { fontSize: 15, color: colors.ink, lineHeight: 22 },
  small: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.line },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 20, borderRadius: radius.md, borderWidth: 1.5 },
  btnText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.ink },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white },
  chipText: { color: colors.ink, fontWeight: '600', fontSize: 14 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 4, borderRadius: radius.md },
  listTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  iconBubble: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  notice: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, marginBottom: 12 },
  footer: { padding: 16, paddingBottom: 24, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line },
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: 96, alignItems: 'center' },
  toast: { backgroundColor: colors.ink, paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.pill, maxWidth: '90%' },
});
