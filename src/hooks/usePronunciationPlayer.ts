import { useCallback, useEffect, useState } from 'react';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';

let audioModeConfigured = false;

async function ensureAudioMode(): Promise<void> {
  if (audioModeConfigured) return;

  await setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });

  audioModeConfigured = true;
}

export function usePronunciationPlayer(url: string) {
  const player = useAudioPlayer(url || null, { downloadFirst: Boolean(url) });
  const status = useAudioPlayerStatus(player);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureAudioMode().catch(() => {
      setError('Unable to configure audio playback.');
    });
  }, []);

  useEffect(() => {
    player.volume = 1.0;
    player.muted = false;
  }, [player, url]);

  const play = useCallback(async () => {
    if (!url) return;

    setError(null);

    try {
      await ensureAudioMode();

      if (status.playing) {
        player.pause();
        return;
      }

      await player.seekTo(0);
      player.volume = 1.0;
      player.muted = false;
      player.play();
    } catch {
      setError('Unable to play pronunciation. Please try again.');
    }
  }, [url, status.playing, player]);

  const pause = useCallback(() => {
    player.pause();
  }, [player]);

  const stop = useCallback(async () => {
    try {
      player.pause();
      await player.seekTo(0);
    } catch {
      setError('Unable to stop audio.');
    }
  }, [player]);

  return {
    play,
    pause,
    stop,
    isPlaying: status.playing,
    isLoading: !status.isLoaded || status.isBuffering,
    error,
  };
}
