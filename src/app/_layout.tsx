import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { copy } from '@/constants/strings';
import { theme } from '@/constants/theme';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: theme.colors.background },
          headerShadowVisible: false,
          headerTintColor: theme.colors.text,
          headerTitleStyle: { fontWeight: '600' },
        }}>
        <Stack.Screen
          name="index"
          options={{ headerShown: false, title: copy.navigation.checkIn }}
        />
        <Stack.Screen name="session" options={{ title: copy.navigation.session }} />
        <Stack.Screen name="insights" options={{ title: copy.navigation.insights }} />
        <Stack.Screen name="cat" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
