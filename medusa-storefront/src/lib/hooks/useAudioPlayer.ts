import { useState, useEffect, useCallback, useRef } from 'react';
import { AudioPlayer } from '../audio/player';

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    playerRef.current = new AudioPlayer();

    return () => {
      playerRef.current?.dispose();
    };
  }, []);

  const play = useCallback(async (audioData: ArrayBuffer | string) => {
    try {
      setError(null);
      setIsPlaying(true);

      await playerRef.current?.play(audioData, () => {
        setIsPlaying(false);
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to play audio');
      setError(error);
      setIsPlaying(false);
      throw error;
    }
  }, []);

  const stop = useCallback(() => {
    playerRef.current?.stop();
    setIsPlaying(false);
  }, []);

  return {
    isPlaying,
    error,
    play,
    stop,
  };
}
