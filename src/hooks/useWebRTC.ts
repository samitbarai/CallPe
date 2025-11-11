import { useState, useEffect, useCallback, useRef } from 'react';
import { CallPeerConnection } from '../lib/webrtc-config';

interface UseWebRTCProps {
  localStream: MediaStream | null;
  onIceCandidate: (candidate: RTCIceCandidate) => void;
}

interface UseWebRTCReturn {
  remoteStream: MediaStream | null;
  connectionState: RTCPeerConnectionState | null;
  createOffer: () => Promise<RTCSessionDescriptionInit | null>;
  createAnswer: () => Promise<RTCSessionDescriptionInit | null>;
  setRemoteOffer: (offer: RTCSessionDescriptionInit) => Promise<void>;
  setRemoteAnswer: (answer: RTCSessionDescriptionInit) => Promise<void>;
  addIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
  closePeerConnection: () => void;
}

/**
 * Hook for managing WebRTC peer connection
 * Wraps CallPeerConnection class and provides state management
 */
export function useWebRTC({ localStream, onIceCandidate }: UseWebRTCProps): UseWebRTCReturn {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<RTCPeerConnectionState | null>(null);
  const peerConnectionRef = useRef<CallPeerConnection | null>(null);
  const pendingIceCandidates = useRef<RTCIceCandidateInit[]>([]);

  /**
   * Initialize peer connection
   */
  useEffect(() => {
    if (!localStream) return;

    // Create peer connection
    const peerConnection = new CallPeerConnection(
      (candidate) => {
        onIceCandidate(candidate);
      },
      (stream) => {
        console.log('Received remote stream');
        setRemoteStream(stream);
      }
    );

    peerConnectionRef.current = peerConnection;

    // Set local stream
    peerConnection.setLocalStream(localStream);

    // Track connection state
    const checkConnectionState = setInterval(() => {
      const pc = peerConnectionRef.current;
      if (pc) {
        // Access the private peerConnection via type assertion
        const state = (pc as any).peerConnection?.connectionState;
        if (state) {
          setConnectionState(state);
        }
      }
    }, 1000);

    return () => {
      clearInterval(checkConnectionState);
    };
  }, [localStream, onIceCandidate]);

  /**
   * Create WebRTC offer
   */
  const createOffer = useCallback(async (): Promise<RTCSessionDescriptionInit | null> => {
    if (!peerConnectionRef.current) {
      console.error('Peer connection not initialized');
      return null;
    }

    try {
      const offer = await peerConnectionRef.current.createOffer();
      console.log('Created offer');
      return offer;
    } catch (error) {
      console.error('Error creating offer:', error);
      return null;
    }
  }, []);

  /**
   * Create WebRTC answer
   */
  const createAnswer = useCallback(async (): Promise<RTCSessionDescriptionInit | null> => {
    if (!peerConnectionRef.current) {
      console.error('Peer connection not initialized');
      return null;
    }

    try {
      const answer = await peerConnectionRef.current.createAnswer();
      console.log('Created answer');

      // Process any pending ICE candidates
      for (const candidate of pendingIceCandidates.current) {
        await peerConnectionRef.current.addIceCandidate(candidate);
      }
      pendingIceCandidates.current = [];

      return answer;
    } catch (error) {
      console.error('Error creating answer:', error);
      return null;
    }
  }, []);

  /**
   * Set remote offer (callee side)
   */
  const setRemoteOffer = useCallback(async (offer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) {
      console.error('Peer connection not initialized');
      return;
    }

    try {
      await peerConnectionRef.current.setRemoteDescription(offer);
      console.log('Set remote offer');
    } catch (error) {
      console.error('Error setting remote offer:', error);
      throw error;
    }
  }, []);

  /**
   * Set remote answer (caller side)
   */
  const setRemoteAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) {
      console.error('Peer connection not initialized');
      return;
    }

    try {
      await peerConnectionRef.current.setRemoteDescription(answer);
      console.log('Set remote answer');

      // Process any pending ICE candidates
      for (const candidate of pendingIceCandidates.current) {
        await peerConnectionRef.current.addIceCandidate(candidate);
      }
      pendingIceCandidates.current = [];
    } catch (error) {
      console.error('Error setting remote answer:', error);
      throw error;
    }
  }, []);

  /**
   * Add ICE candidate
   * Queue if remote description not set yet
   */
  const addIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!peerConnectionRef.current) {
      console.error('Peer connection not initialized');
      return;
    }

    try {
      // Check if remote description is set
      const pc = (peerConnectionRef.current as any).peerConnection;
      if (pc && !pc.remoteDescription) {
        // Queue ICE candidate for later
        pendingIceCandidates.current.push(candidate);
        console.log('Queued ICE candidate (remote description not set yet)');
      } else {
        await peerConnectionRef.current.addIceCandidate(candidate);
        console.log('Added ICE candidate');
      }
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
    }
  }, []);

  /**
   * Close peer connection
   */
  const closePeerConnection = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
      setRemoteStream(null);
      setConnectionState(null);
      pendingIceCandidates.current = [];
      console.log('Closed peer connection');
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      closePeerConnection();
    };
  }, [closePeerConnection]);

  return {
    remoteStream,
    connectionState,
    createOffer,
    createAnswer,
    setRemoteOffer,
    setRemoteAnswer,
    addIceCandidate,
    closePeerConnection,
  };
}
