import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { copy } from '@/constants/strings';
import { theme } from '@/constants/theme';
import { useSessionStore } from '@/store/session-store';

export function SessionScreen() {
  const router = useRouter();
  const { checkIn } = useSessionStore();
  const emotionLabel = checkIn ? copy.emotions[checkIn.emotionId] : null;

  return (
    <AppScreen centered>
      <View style={styles.stack}>
        <AppText variant="heading">{copy.session.title}</AppText>
        <AppText muted>{copy.session.body}</AppText>
        {emotionLabel ? (
          <View style={styles.summary}>
            <AppText style={styles.summaryText}>
              {copy.session.checkInLabel} {emotionLabel}
            </AppText>
            <AppText muted>
              {copy.session.noteLabel} {checkIn?.note ?? copy.session.noNote}
            </AppText>
          </View>
        ) : null}
        <PrimaryButton label={copy.session.backHome} onPress={() => router.back()} variant="secondary" />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: 'center',
    gap: theme.spacing.md,
    maxWidth: 360,
    width: '100%',
  },
  summary: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    width: '100%',
  },
  summaryText: {
    fontWeight: '600',
  },
});
