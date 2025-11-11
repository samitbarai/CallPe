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
        // 1. Create call record with status='ringing' (guest sees incoming call immediately)
        const callId = crypto.randomUUID();
        await zero.mutate.calls.insert({
          id: callId,
          created_by: currentUser.id,
          type: 'direct',
          status: 'ringing',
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
        console.log('[CallContext] Created call with status=ringing, callId:', callId);

        // 4. Request media stream
        await requestStream();
        console.log('[CallContext] Got media stream');

        // Wait for stream to be ready
        await new Promise((resolve) => setTimeout(resolve, 500));

        // 5. Create and send WebRTC offer
        console.log('[CallContext] Creating WebRTC offer...');
        const offer = await createOffer();
        console.log('[CallContext] Created offer:', offer ? 'success' : 'null');

        if (offer) {
          await sendOffer(offer, contactId);
          console.log('[CallContext] Sent offer to guest');
        } else {
          console.warn('[CallContext] createOffer returned null, skipping sendOffer');
        }

        // 6. Navigate to call screen
        navigate(`/call/${callId}`);
        console.log('[CallContext] Navigated to call screen');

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
    console.log('[CallContext] acceptCall() called');
    if (!currentUser || !incomingCall) {
      console.log('[CallContext] acceptCall() - No user or incoming call', { currentUser, incomingCall });
      setError('No incoming call');
      return;
    }

    console.log('[CallContext] acceptCall() - Starting to accept call', incomingCall.id);
    setIsInitiating(true);
    setError(null);

    try {
      // 1. Find the caller (the other participant)
      const callerParticipant = participants.find(
        (p) => p.call_id === incomingCall.id && p.user_id !== currentUser.id
      );

      if (callerParticipant) {
        setOtherUserId(callerParticipant.user_id);
        console.log('[CallContext] acceptCall() - Found caller:', callerParticipant.user_id);
      } else {
        console.error('[CallContext] acceptCall() - No caller participant found!');
        setError('Caller not found');
        setIsInitiating(false);
        return;
      }

      // 2. Find my participant record
      const myParticipant = participants.find(
        (p) => p.call_id === incomingCall.id && p.user_id === currentUser.id
      );

      if (!myParticipant) {
        console.error('[CallContext] acceptCall() - No participant record found for current user!');
        setError('Participant record not found');
        setIsInitiating(false);
        return;
      }

      // 3. Request media stream
      console.log('[CallContext] acceptCall() - Requesting media stream');
      await requestStream();

      // Wait for stream to be ready
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log('[CallContext] acceptCall() - Media stream ready');

      // 4. Update participant joined_at to mark as joined
      console.log('[CallContext] acceptCall() - Updating participant joined_at');
      const joinedAt = Date.now();
      await zero.mutate.call_participants.update({
        id: myParticipant.id,
        joined_at: joinedAt,
        updated_at: joinedAt,
      });
      console.log('[CallContext] acceptCall() - Participant updated with joined_at:', joinedAt);

      // 5. Update call status to ongoing
      console.log('[CallContext] acceptCall() - Updating call status to ongoing');
      await zero.mutate.calls.update({
        id: incomingCall.id,
        status: 'ongoing',
        updated_at: Date.now(),
      });
      console.log('[CallContext] acceptCall() - Call status updated to ongoing');

      // 6. Wait for mutations to sync (critical!)
      console.log('[CallContext] acceptCall() - Waiting for mutations to sync...');
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 7. Create and send answer (offer will be received via signaling hook)
      console.log('[CallContext] acceptCall() - Creating answer');
      const answer = await createAnswer();
      if (answer) {
        console.log('[CallContext] acceptCall() - Sending answer to caller');
        await sendAnswer(answer, callerParticipant.user_id);
        console.log('[CallContext] acceptCall() - Answer sent');
      } else {
        console.warn('[CallContext] acceptCall() - createAnswer returned null');
      }

      // 8. Navigate to call screen
      console.log('[CallContext] acceptCall() - Navigating to call screen');
      navigate(`/call/${incomingCall.id}`);

      console.log('[CallContext] acceptCall() - Complete');
      setIsInitiating(false);
    } catch (err) {
      console.error('[CallContext] Error accepting call:', err);
      setError('Failed to accept call');
      setIsInitiating(false);
    }
  }, [currentUser, incomingCall, zero, participants, requestStream, createAnswer, sendAnswer, navigate]);

  /**
   * Decline an incoming call
   */
  const declineCall = useCallback(async () => {
    console.log('[CallContext] declineCall() called');
    if (!incomingCall) {
      console.log('[CallContext] declineCall() - No incoming call');
      return;
    }

    try {
      console.log('[CallContext] declineCall() - Declining call', incomingCall.id);
      await zero.mutate.calls.update({
        id: incomingCall.id,
        status: 'declined',
        ended_at: Date.now(),
        updated_at: Date.now(),
      });

      console.log('[CallContext] declineCall() - Call declined successfully');
    } catch (err) {
      console.error('[CallContext] Error declining call:', err);
      setError('Failed to decline call');
    }
  }, [incomingCall, zero]);

  /**
   * End the current call
   */
  const endCall = useCallback(async () => {
    console.log('[CallContext] endCall() called');
    if (!currentCall || !currentUser) {
      console.log('[CallContext] endCall() - No current call or user');
      return;
    }

    console.log('[CallContext] endCall() - Ending call:', currentCall.id);

    try {
      const now = Date.now();

      // 1. Find current user's participant record
      const myParticipant = participants.find(
        (p) => p.call_id === currentCall.id && p.user_id === currentUser.id
      );

      if (myParticipant) {
        console.log('[CallContext] endCall() - Found my participant record');

        // Calculate duration if joined
        const joined = myParticipant.joined_at || 0;
        const hasJoined = joined > 0 && new Date(joined).getTime() !== 0;

        if (hasJoined) {
          const duration = Math.floor((now - new Date(joined).getTime()) / 1000);
          console.log('[CallContext] endCall() - Call duration:', duration, 'seconds');

          // Update participant left_at and duration
          await zero.mutate.call_participants.update({
            id: myParticipant.id,
            left_at: now,
            duration_seconds: duration,
            updated_at: now,
          });
          console.log('[CallContext] endCall() - Updated participant with left_at');
        } else {
          // Never joined, just mark as left
          console.log('[CallContext] endCall() - Never joined, marking as left');
          await zero.mutate.call_participants.update({
            id: myParticipant.id,
            left_at: now,
            updated_at: now,
          });
        }
      } else {
        console.warn('[CallContext] endCall() - No participant record found for current user!');
      }

      // 2. Always mark call as ended (for 1-to-1 calls, if either person ends it, call ends)
      console.log('[CallContext] endCall() - Marking call as ended');
      await zero.mutate.calls.update({
        id: currentCall.id,
        status: 'ended',
        ended_at: now,
        updated_at: now,
      });
      console.log('[CallContext] endCall() - Call marked as ended');

      // 3. Wait for mutations to sync
      console.log('[CallContext] endCall() - Waiting for mutations to sync...');
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 4. Close peer connection and stop media
      console.log('[CallContext] endCall() - Closing peer connection and stopping media');
      closePeerConnection();
      stopStream();
      setOtherUserId(null);

      // 5. Navigate back to contacts
      console.log('[CallContext] endCall() - Navigating to contacts');
      navigate('/contacts');

      console.log('[CallContext] endCall() - Complete');
    } catch (err) {
      console.error('[CallContext] Error ending call:', err);
      setError('Failed to end call');

      // Try to clean up anyway
      closePeerConnection();
      stopStream();
      setOtherUserId(null);
      navigate('/contacts');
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
