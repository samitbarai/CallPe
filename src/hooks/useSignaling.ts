import { useEffect, useCallback } from 'react';
import { useZero, useQuery } from '@rocicorp/zero/react';
import { useAuth } from '../contexts/AuthContext';
import type { ZeroSchema } from '../lib/zero-schema';
import type { WebRTCSignalPayload } from '../types';

interface UseSignalingProps {
  callId: string | null;
  onOffer?: (sdp: RTCSessionDescriptionInit) => void;
  onAnswer?: (sdp: RTCSessionDescriptionInit) => void;
  onIceCandidate?: (candidate: RTCIceCandidateInit) => void;
}

interface UseSignalingReturn {
  sendOffer: (sdp: RTCSessionDescriptionInit, toUserId: string) => Promise<void>;
  sendAnswer: (sdp: RTCSessionDescriptionInit, toUserId: string) => Promise<void>;
  sendIceCandidate: (candidate: RTCIceCandidateInit, toUserId: string) => Promise<void>;
}

/**
 * Hook for WebRTC signaling via Zero's signals table
 * Handles sending and receiving offers, answers, and ICE candidates
 */
export function useSignaling({
  callId,
  onOffer,
  onAnswer,
  onIceCandidate,
}: UseSignalingProps): UseSignalingReturn {
  const zero = useZero<ZeroSchema>();
  const { currentUser } = useAuth();

  // Subscribe to incoming signals for this call
  const [signalsRaw] = useQuery(
    callId && currentUser
      ? zero.query.signals
          .where('call_id', '=', callId)
          .where('to_user', '=', currentUser.id)
      : zero.query.signals.where('call_id', '=', '')
  );
  const signals = callId && currentUser ? signalsRaw : [];

  /**
   * Process incoming signals
   */
  useEffect(() => {
    if (!signals || signals.length === 0) return;

    const processSignals = async () => {
      for (const signal of signals) {
        try {
          // Cast payload to WebRTCSignalPayload
          const payload = signal.payload as unknown as WebRTCSignalPayload;

          // Process based on signal kind
          switch (signal.kind) {
            case 'offer':
              if (payload?.sdp && onOffer) {
                onOffer(payload.sdp);
              }
              break;

            case 'answer':
              if (payload?.sdp && onAnswer) {
                onAnswer(payload.sdp);
              }
              break;

            case 'ice':
              if (payload?.ice && onIceCandidate) {
                onIceCandidate(payload.ice);
              }
              break;
          }

          // Delete processed signal to avoid re-processing
          await zero.mutate.signals.delete({
            id: signal.id,
          } as any);
        } catch (error) {
          console.error('Error processing signal:', error);
        }
      }
    };

    processSignals();
  }, [signals, onOffer, onAnswer, onIceCandidate, zero]);

  /**
   * Send WebRTC offer
   */
  const sendOffer = useCallback(
    async (sdp: RTCSessionDescriptionInit, toUserId: string) => {
      if (!callId || !currentUser) return;

      try {
        const payload: WebRTCSignalPayload = { sdp };

        await zero.mutate.signals.insert({
          id: crypto.randomUUID(),
          call_id: callId,
          from_user: currentUser.id,
          to_user: toUserId,
          kind: 'offer',
          payload: payload as any,
          created_at: Date.now(),
        });

        console.log('Sent offer to', toUserId);
      } catch (error) {
        console.error('Error sending offer:', error);
        throw error;
      }
    },
    [callId, currentUser, zero]
  );

  /**
   * Send WebRTC answer
   */
  const sendAnswer = useCallback(
    async (sdp: RTCSessionDescriptionInit, toUserId: string) => {
      if (!callId || !currentUser) return;

      try {
        const payload: WebRTCSignalPayload = { sdp };

        await zero.mutate.signals.insert({
          id: crypto.randomUUID(),
          call_id: callId,
          from_user: currentUser.id,
          to_user: toUserId,
          kind: 'answer',
          payload: payload as any,
          created_at: Date.now(),
        });

        console.log('Sent answer to', toUserId);
      } catch (error) {
        console.error('Error sending answer:', error);
        throw error;
      }
    },
    [callId, currentUser, zero]
  );

  /**
   * Send ICE candidate
   */
  const sendIceCandidate = useCallback(
    async (candidate: RTCIceCandidateInit, toUserId: string) => {
      if (!callId || !currentUser) return;

      try {
        const payload: WebRTCSignalPayload = { ice: candidate };

        await zero.mutate.signals.insert({
          id: crypto.randomUUID(),
          call_id: callId,
          from_user: currentUser.id,
          to_user: toUserId,
          kind: 'ice',
          payload: payload as any,
          created_at: Date.now(),
        });

        console.log('Sent ICE candidate to', toUserId);
      } catch (error) {
        console.error('Error sending ICE candidate:', error);
      }
    },
    [callId, currentUser, zero]
  );

  return {
    sendOffer,
    sendAnswer,
    sendIceCandidate,
  };
}
