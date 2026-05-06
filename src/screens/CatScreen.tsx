import { Audio } from 'expo-av';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/ui/AppScreen';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/constants/theme';

const VIDEO_SOURCE = require('../../assets/videos/2.mp4');

const SOUND_MODULES = [
  require('../../assets/sounds/meow1.wav'),
  require('../../assets/sounds/meow2.wav'),
  require('../../assets/sounds/meow3.wav'),
];

export function CatScreen() {
  const player = useVideoPlayer(VIDEO_SOURCE, (p) => {
    p.loop = false;
    p.volume = 0
  });

  const handleMeow = useCallback(async () => {
    const module = SOUND_MODULES[Math.floor(Math.random() * SOUND_MODULES.length)];
    const { sound } = await Audio.Sound.createAsync(module);
    await sound.playAsync();
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });

    player.replay()
  }, [player]);

  return (
    <AppScreen>
      <View style={styles.container}>
        <VideoView
          contentFit="contain"
          nativeControls={false}
          player={player}
          style={styles.video}
        />
        <PrimaryButton label="Meow" onPress={handleMeow} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xl,
  },
  video: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: 'transparent',
  },
});
