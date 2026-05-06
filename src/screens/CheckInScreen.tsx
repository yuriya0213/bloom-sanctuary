import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { EmotionOption } from '@/components/EmotionOption';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { copy } from '@/constants/strings';
import { theme } from '@/constants/theme';
import { emotions } from '@/features/emotion/emotions';
import type { EmotionId } from '@/features/emotion/types';
import type { CheckInInputMode } from '@/features/session/types';
import { requestMicrophonePermission } from '@/services/permissions';
import { useSessionStore } from '@/store/session-store';

export function CheckInScreen() {
  const router = useRouter();
  const { startSession } = useSessionStore();
  const [note, setNote] = useState('');
  const [voiceReady, setVoiceReady] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);

  const handleVoiceInput = useCallback(async () => {
    const permission = await requestMicrophonePermission();
    const isGranted = permission.granted;

    setVoiceReady(isGranted);
    setVoiceMessage(isGranted ? copy.checkIn.voiceInputReady : copy.checkIn.voiceInputDenied);
  }, []);

  const handleEmotionPress = useCallback(
    (emotionId: EmotionId) => {
      const trimmedNote = note.trim();
      const inputMode: CheckInInputMode = voiceReady ? 'voice' : trimmedNote ? 'text' : 'skipped';

      startSession(emotionId, {
        note: trimmedNote,
        inputMode,
      });
      router.push('./session');
    },
    [note, router, startSession, voiceReady],
  );

  return (
    <AppScreen>
      <ScrollView style={styles.stack}>
        <View style={styles.header}>
          <AppText variant="title">{copy.checkIn.title}</AppText>
          <AppText muted>{copy.checkIn.subtitle}</AppText>
        </View>

        <View style={styles.emotionGrid}>
          {emotions.map((emotion) => (
            <EmotionOption
              key={emotion.id}
              label={copy.emotions[emotion.labelKey]}
              onPress={() => handleEmotionPress(emotion.id)}
            />
          ))}
        </View>

        <View style={styles.inputGroup}>
          <AppText variant="caption" muted>
            {copy.checkIn.inputLabel}
          </AppText>
          <TextInput
            accessibilityLabel={copy.checkIn.inputLabel}
            multiline
            onChangeText={setNote}
            placeholder={copy.checkIn.inputPlaceholder}
            placeholderTextColor={theme.colors.textMuted}
            style={styles.input}
            textAlignVertical="top"
            value={note}
          />
          <View style={styles.inputActions}>
            <PrimaryButton
              label={voiceReady ? copy.checkIn.voiceInputReady : copy.checkIn.voiceInput}
              onPress={handleVoiceInput}
              variant="secondary"
            />
          </View>
          {voiceMessage ? (
            <AppText variant="caption" muted>
              {voiceMessage}
            </AppText>
          ) : (
            <AppText variant="caption" muted>
              {copy.checkIn.skipInputHint}
            </AppText>
          )}
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            label={copy.checkIn.viewInsights}
            onPress={() => router.push('./insights')}
            variant="secondary"
          />
          <PrimaryButton
            label="Cat"
            onPress={() => router.push('./cat')}
            variant="secondary"
          />
        </View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stack: {
    flex: 1,
    gap: theme.spacing.xl,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: theme.spacing.sm,
  },
  emotionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  inputGroup: {
    gap: theme.spacing.sm,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    color: theme.colors.text,
    fontFamily: theme.fonts?.sans,
    fontSize: theme.typography.body,
    lineHeight: 22,
    minHeight: 96,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  inputActions: {
    alignItems: 'flex-start',
  },
  footer: {
    marginTop: 'auto',
    gap: theme.spacing.md,
  },
});
