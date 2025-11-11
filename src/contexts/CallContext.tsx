import { createContext, useContext, ReactNode, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useZero } from '@rocicorp/zero/react';
import { useAuth } from './AuthContext';
import { useMediaStream } from '../hooks/useMediaStream';
import { useSignaling } from '../hooks/useSignaling';
import { useWebRTC } from '../hooks/useWebRTC';
import { useCallState } from '../hooks/useCallState';
import type { ZeroSchema } from '../lib/zero-schema';
import type { Call, CallParticipant } from '../types';

interface CallContextType {
  // Call state
  currentCall: Call | null;
  callState: string;
  incomingCall: Call | null;
  participants: CallParticipant[];
  isInCall: boolean;

  // Media state
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isSpeakerOn: boolean;
  connectionState: RTCPeerConnectionState | null;

  // Actions
  initiateCall: (contactId: string) => Promise<void>;
  acceptCall: () => Promise<void>;
  declineCall: () => Promise<void>;
  endCall: () => Promise<void>;
  toggleMute: () => void;
  toggleSpeaker: () => void;

  // Loading/error state
  isInitiating: boolean;
  error: string | null;
}

const CallContext = createContext<CallContextType | undefined>(undefined);

export function CallProvider({ children }: { children: ReactNode }) {
  const zero = useZero<ZeroSchema>();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // State
  const [isInitiating, setIsInitiating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otherUserId, setOtherUserId] = useState<string | null>(null);

  // Hooks
  const { currentCall, callState, incomingCall, participants, isInCall } = useCallState();

  const {
    localStream,
    isMuted,
    isSpeakerOn,
    error: mediaError,
    toggleMute,
    toggleSpeaker,
    requestStream,
    stopStream,
  } = useMediaStream();

  // Signaling
  const { sendOffer, sendAnswer, sendIceCandidate } = useSignaling({
    callId: currentCall?.id || null,
    onOffer: async (sdp) => {
      console.log('Received offer');
      await setRemoteOffer(sdp);
    },
    onAnswer: async (sdp) => {
      console.log('Received answer');
      await setRemoteAnswer(sdp);
    },
    onIceCandidate: async (candidate) => {
      console.log('Received ICE candidate');
      await addIceCandidate(candidate);
    },
  });

  // WebRTC
  const {
    remoteStream,
    connectionState,
    createOffer,
    createAnswer,
    setRemoteOffer,
    setRemoteAnswer,
    addIceCandidate,
    closePeerConnection,
  } = useWebRTC({
    localStream,
    onIceCandidate: (candidate) => {
      if (otherUserId) {
        sendIceCandidate(candidate.toJSON(), otherUserId);
      }
    },
  });

  // Update error from media
  useEffect(() => {
    if (mediaError) {
      setError(mediaError);
    }
  }, [mediaError]);

  /**
   * Initiate a call to another user
   */
  const initiateCall = useCallback(
    async (contactId: string) => {
      if (!currentUser) {
        setError('Not authenticated');
        return;
      }

      if (isInCall) {
        setError('Already in a call');
        return;
      }

      setIsInitiating(true);
      setError(null);
      setOtherUserId(contactId);

      try {
        // 1. Create call record
        const callId = crypto.randomUUID();
        await zero.mutate.calls.insert({
          id: callId,
          created_by: currentUser.id,
          type: 'direct',
          status: 'calling',
          started_at: Date.now(),
          ended_at: null,
          summary: null,
          created_at: Date.now(),
          updated_at: Date.now(),
        });

        // 2. Create call participants
        await zero.mutate.call_participants.insert({
          id: crypto.randomUUID(),
          call_id: callId,
          user_id: currentUser.id,
          joined_at: Date.now(),
          left_at: null,
          duration_seconds: 0,
          role: 'host',
          speaker_on: false,
          muted: false,
          created_at: Date.now(),
          updated_at: Date.now(),
        });

        await zero.mutate.call_participants.insert({
          id: crypto.randomUUID(),
          call_id: callId,
          user_id: contactId,
          joined_at: 0, // Not joined yet (will update on accept)
          left_at: null,
          duration_seconds: 0,
          role: 'guest',
          speaker_on: false,
          muted: false,
          created_at: Date.now(),
          updated_at: Date.now(),
        });

        // 3. Request media stream
        await requestStream();

        // Wait for stream to be ready
        await new Promise((resolve) => setTimeout(resolve, 500));

        // 4. Create and send offer
        const offer = await createOffer();
        if (offer) {
          await sendOffer(offer, contactId);
        }

        // 5. Navigate to call screen
        navigate(`/call/${callId}`);

        setIsInitiating(false);
      } catch (err) {
        console.error('Error initiating call:', err);
        setError('Failed to initiate call');
        setIsInitiating(false);
      }
    },
    [currentUser, isInCall, zero, requestStream, createOffer, sendOffer, navigate]
  );

  /**
   * Accept an incoming call
   */
  const acceptCall = useCallback(async () => {
    if (!currentUser || !incomingCall) {
      setError('No incoming call');
      return;
    }

    setIsInitiating(true);
    setError(null);

    try {
      // 1. Update call status to ringing
      await zero.mutate.calls.update({
        id: incomingCall.id,
        status: 'ringing',
        updated_at: Date.now(),
      });

      // 2. Find the caller (the other participant)
      const callerParticipant = participants.find(
        (p) => p.call_id === incomingCall.id && p.user_id !== currentUser.id
      );

      if (callerParticipant) {
        setOtherUserId(callerParticipant.user_id);
      }

      // 3. Request media stream
      await requestStream();

      // Wait for stream to be ready
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 4. Update participant joined_at
      const myParticipant = participants.find(
        (p) => p.call_id === incomingCall.id && p.user_id === currentUser.id
      );

      if (myParticipant) {
        await zero.mutate.call_participants.update({
          id: myParticipant.id,
          joined_at: Date.now(),
          updated_at: Date.now(),
        });
      }

      // 5. Create and send answer (offer will be received via signaling hook)
      const answer = await createAnswer();
      if (answer && callerParticipant) {
        await sendAnswer(answer, callerParticipant.user_id);
      }

      // 6. Update call status to ongoing
      await zero.mutate.calls.update({
        id: incomingCall.id,
        status: 'ongoing',
        updated_at: Date.now(),
      });

      // 7. Navigate to call screen
      navigate(`/call/${incomingCall.id}`);

      setIsInitiating(false);
    } catch (err) {
      console.error('Error accepting call:', err);
      setError('Failed to accept call');
      setIsInitiating(false);
    }
  }, [currentUser, incomingCall, zero, participants, requestStream, createAnswer, sendAnswer, navigate]);

  /**
   * Decline an incoming call
   */
  const declineCall = useCallback(async () => {
    if (!incomingCall) return;

    try {
      await zero.mutate.calls.update({
        id: incomingCall.id,
        status: 'declined',
        ended_at: Date.now(),
        updated_at: Date.now(),
      });

      console.log('Declined call');
    } catch (err) {
      console.error('Error declining call:', err);
      setError('Failed to decline call');
    }
  }, [incomingCall, zero]);

  /**
   * End the current call
   */
  const endCall = useCallback(async () => {
    if (!currentCall || !currentUser) return;

    try {
      // 1. Find current user's participant record
      const myParticipant = participants.find(
        (p) => p.call_id === currentCall.id && p.user_id === currentUser.id
      );

      if (myParticipant && myParticipant.joined_at) {
        const now = Date.now();
        const duration = Math.floor((now - myParticipant.joined_at) / 1000);

        // Update participant left_at and duration
        await zero.mutate.call_participants.update({
          id: myParticipant.id,
          left_at: now,
          duration_seconds: duration,
          updated_at: now,
        });
      }

      // 2. Check if this was the last participant
      const activeParticipants = participants.filter(
        (p) => p.call_id === currentCall.id && !p.left_at
      );

      if (activeParticipants.length <= 1) {
        // Update call status to ended
        await zero.mutate.calls.update({
          id: currentCall.id,
          status: 'ended',
          ended_at: Date.now(),
          updated_at: Date.now(),
        });
      }

      // 3. Close peer connection and stop media
      closePeerConnection();
      stopStream();
      setOtherUserId(null);

      // 4. Navigate back to contacts
      navigate('/contacts');

      console.log('Ended call');
    } catch (err) {
      console.error('Error ending call:', err);
      setError('Failed to end call');
    }
  }, [currentCall, currentUser, participants, zero, closePeerConnection, stopStream, navigate]);

  const value: CallContextType = {
    // Call state
    currentCall,
    callState,
    incomingCall,
    participants,
    isInCall,

    // Media state
    localStream,
    remoteStream,
    isMuted,
    isSpeakerOn,
    connectionState,

    // Actions
    initiateCall,
    acceptCall,
    declineCall,
    endCall,
    toggleMute,
    toggleSpeaker,

    // Loading/error state
    isInitiating,
    error,
  };

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall() {
  const context = useContext(CallContext);
  if (context === undefined) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return context;
}
