import { createAudioPlayer, type AudioPlayer, type AudioSource } from 'expo-audio';

let activePlayer: AudioPlayer | null = null;

export async function play(source: AudioSource) {
  if (!activePlayer) {
    activePlayer = createAudioPlayer(source);
  } else {
    activePlayer.replace(source);
  }

  activePlayer.play();
}

export async function pause() {
  activePlayer?.pause();
}

export async function stop() {
  if (!activePlayer) {
    return;
  }

  activePlayer.pause();
  await activePlayer.seekTo(0);
}

export function releaseAudio() {
  activePlayer?.remove();
  activePlayer = null;
}
