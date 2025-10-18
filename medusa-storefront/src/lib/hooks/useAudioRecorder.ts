import { useState, useEffect, useCallback, useRef } from 'react';
import { AudioRecorder } from '../audio/recorder';

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);

  useEffect(() => {
    recorderRef.current = new AudioRecorder();

    return () => {
      recorderRef.current?.stop();
    };
  }, []);

  const start = useCallback(
    async (onDataAvailable: (chunk: Blob) => void) => {
      try {
        setError(null);
        await recorderRef.current?.start(
          (chunk) => {
            onDataAvailable(chunk);
          },
          (err) => {
            setError(err);
            setIsRecording(false);
          }
        );
        setIsRecording(true);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to start recording');
        setError(error);
        setIsRecording(false);
        throw error;
      }
    },
    []
  );

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    setIsRecording(false);
  }, []);

  const pause = useCallback(() => {
    recorderRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    recorderRef.current?.resume();
  }, []);

  return {
    isRecording,
    error,
    start,
    stop,
    pause,
    resume,
  };
}
