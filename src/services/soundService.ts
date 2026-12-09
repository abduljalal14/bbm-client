import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { BBM_SOUNDS } from '../assets/bbmAssets';

export type BbmSoundName = keyof typeof BBM_SOUNDS;

const playerCache: Partial<Record<BbmSoundName, AudioPlayer>> = {};

export function playBbmSound(name: BbmSoundName): void {
  try {
    let player = playerCache[name];
    if (!player) {
      player = createAudioPlayer(BBM_SOUNDS[name]);
      playerCache[name] = player;
    }
    void player.seekTo(0);
    player.play();
  } catch {
    // Audio playback is best-effort on headless/unsupported runtimes
  }
}
