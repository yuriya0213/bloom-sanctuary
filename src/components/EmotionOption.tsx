import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { theme } from '@/constants/theme';

type EmotionOptionProps = {
  label: string;
  onPress: () => void;
};

export function EmotionOption({ label, onPress }: EmotionOptionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
      <View style={styles.marker} />
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    flexBasis: '48%',
    flexGrow: 1,
    gap: theme.spacing.sm,
    minHeight: 84,
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  marker: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radii.sm,
    height: 8,
    width: 32,
  },
  label: {
    fontWeight: '600',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }],
  },
});
