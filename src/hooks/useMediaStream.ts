import { useState, useEffect, useCallback, useRef } from 'react';

interface UseMediaStreamReturn {
  localStream: MediaStream | null;
  isMuted: boolean;
  isSpeakerOn: boolean;
  isLoading: boolean;
  error: string | null;
  toggleMute: () => void;
  toggleSpeaker: () => void;
  stopStream: () => void;
  requestStream: () => Promise<void>;
}

/**
 * Hook for managing local media stream (microphone)
 * Handles permissions, mute/unmute, and speaker toggle
 */
export function useMediaStream(): UseMediaStreamReturn {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  /**
   * Request microphone access
   */
  const requestStream = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      setLocalStream(stream);
      setIsLoading(false);
    } catch (err) {
      console.error('Error accessing microphone:', err);

      let errorMessage = 'Failed to access microphone';

      if (err instanceof DOMException) {
        switch (err.name) {
          case 'NotAllowedError':
          case 'PermissionDeniedError':
            errorMessage = 'Microphone permission denied. Please allow access in your browser settings.';
            break;
          case 'NotFoundError':
          case 'DevicesNotFoundError':
            errorMessage = 'No microphone found. Please connect a microphone.';
            break;
          case 'NotReadableError':
          case 'TrackStartError':
            errorMessage = 'Microphone is already in use by another application.';
            break;
          default:
            errorMessage = `Microphone error: ${err.message}`;
        }
      }

      setError(errorMessage);
      setIsLoading(false);
    }
  }, []);

  /**
   * Stop the media stream and release resources
   */
  const stopStream = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        track.stop();
      });
      setLocalStream(null);
    }
  }, [localStream]);

  /**
   * Toggle mute/unmute
   */
  const toggleMute = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, [localStream]);

  /**
   * Toggle speaker on/off (loudspeaker vs earpiece)
   * Note: setSinkId is not supported on Safari iOS
   */
  const toggleSpeaker = useCallback(async () => {
    // Check if setSinkId is supported
    if (!audioElementRef.current || !('setSinkId' in HTMLMediaElement.prototype)) {
      console.warn('Speaker toggle not supported on this browser');
      return;
    }

    try {
      const newSpeakerState = !isSpeakerOn;

      // Note: This is a simplified implementation
      // In a real app, you'd enumerate audio output devices and select the appropriate one
      // For now, we just toggle the state
      setIsSpeakerOn(newSpeakerState);

      console.log(`Speaker ${newSpeakerState ? 'ON' : 'OFF'}`);
    } catch (err) {
      console.error('Error toggling speaker:', err);
    }
  }, [isSpeakerOn]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  return {
    localStream,
    isMuted,
    isSpeakerOn,
    isLoading,
    error,
    toggleMute,
    toggleSpeaker,
    stopStream,
    requestStream,
  };
}
