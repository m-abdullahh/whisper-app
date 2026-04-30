import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../theme';

export function AnimatedScreen({
  screenKey,
  children,
}: {
  screenKey: string;
  children: React.ReactNode;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(18);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, screenKey, translateY]);

  return <Animated.View style={[styles.fill, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export function BrandMark({ size = 80 }: { size?: number }) {
  const circle = Math.round(size * 0.5);

  return (
    <View style={[styles.brandMark, { width: size, height: circle + 10 }]}>
      <View style={[styles.brandCircle, { width: circle, height: circle }]} />
      <View style={[styles.brandCircle, { width: circle, height: circle, left: circle * 0.4 }]} />
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.primaryButton, disabled && styles.disabled]}>
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.secondaryButton}>
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function TopChrome({
  title,
  timer,
  onOpenSettings,
}: {
  title?: string;
  timer?: string;
  onOpenSettings: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) }]}>
      <View style={styles.topBarLead}>{title ? <Text style={styles.topBarTitle}>{title}</Text> : null}</View>
      <View style={styles.topBarActions}>
        {timer ? <Text style={styles.timerText}>{timer}</Text> : null}
        <Pressable accessibilityLabel="Open settings" onPress={onOpenSettings} style={styles.iconButton}>
          <Text style={styles.menuText}>...</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  brandMark: { justifyContent: 'center', alignItems: 'flex-start', marginBottom: 16 },
  brandCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: theme.colors.accent,
    opacity: 0.25,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  disabled: { opacity: 0.45 },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '500' },
  secondaryButton: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: '#2E2E2E',
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  secondaryText: { color: theme.colors.text, fontSize: 15, fontWeight: '500' },
  topBar: {
    minHeight: 56,
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  topBarLead: { flex: 1, justifyContent: 'flex-end' },
  topBarTitle: { color: theme.colors.text, fontSize: 17, fontWeight: '600' },
  topBarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerText: { color: theme.colors.accent, fontSize: 13, fontWeight: '500' },
  iconButton: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  menuText: { color: theme.colors.secondaryText, fontSize: 18, fontWeight: '600' },
});
