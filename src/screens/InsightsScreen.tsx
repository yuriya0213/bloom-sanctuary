import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { copy } from '@/constants/strings';
import { theme } from '@/constants/theme';

export function InsightsScreen() {
  const router = useRouter();

  return (
    <AppScreen centered>
      <View style={styles.stack}>
        <AppText variant="heading">{copy.insights.title}</AppText>
        <AppText muted>{copy.insights.body}</AppText>
        <PrimaryButton label={copy.insights.backHome} onPress={() => router.back()} variant="secondary" />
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
});
