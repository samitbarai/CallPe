import { useMemo } from 'react';
import { useZero, useQuery } from '@rocicorp/zero/react';
import { useAuth } from '../contexts/AuthContext';
import type { ZeroSchema } from '../lib/zero-schema';
import type { Call, CallParticipant, CallStatus } from '../types';

interface UseCallStateReturn {
  currentCall: Call | null;
  callState: CallStatus | 'idle';
  incomingCall: Call | null;
  participants: CallParticipant[];
  isInCall: boolean;
}

/**
 * Hook for managing call state machine
 * Subscribes to calls and call_participants tables
 * Detects incoming calls and tracks current call state
 */
export function useCallState(): UseCallStateReturn {
  const zero = useZero<ZeroSchema>();
  const { currentUser } = useAuth();

  // Subscribe to all active calls (not ended) where user is a participant
  const [allCallsRaw] = useQuery(zero.query.calls.where('status', '!=', 'ended'));
  const allCalls = currentUser ? allCallsRaw : [];

  // Subscribe to all call participants for current user
  const [allParticipantsRaw] = useQuery(
    currentUser
      ? zero.query.call_participants.where('user_id', '=', currentUser.id)
      : zero.query.call_participants.where('user_id', '=', '')
  );
  const allParticipants = currentUser ? allParticipantsRaw : [];

  /**
   * Find current user's active call
   */
  const currentCall = useMemo(() => {
    if (!currentUser || !allCalls || !allParticipants) return null;

    // Find participant record for an ongoing or calling/ringing call
    // Also check that the participant hasn't left the call yet
    const activeParticipant = allParticipants.find((p) => {
      const call = allCalls.find((c) => c.id === p.call_id);
      return (
        call &&
        ['calling', 'ringing', 'ongoing'].includes(call.status) &&
        !p.left_at // Participant hasn't left yet
      );
    });

    if (!activeParticipant) return null;

    // Get the call
    const call = allCalls.find((c) => c.id === activeParticipant.call_id);
    return call || null;
  }, [currentUser, allCalls, allParticipants]);

  /**
   * Detect incoming calls (where current user is guest and call is ringing)
   */
  const incomingCall = useMemo(() => {
    if (!currentUser || !allCalls || !allParticipants) return null;

    // Find participant record where user is guest and call is ringing
    const incomingParticipant = allParticipants.find((p) => {
      const call = allCalls.find((c) => c.id === p.call_id);
      // Check if joined_at is 0 or epoch time (meaning not actually joined)
      const hasNotJoined = !p.joined_at || new Date(p.joined_at).getTime() === 0;
      return (
        call &&
        call.status === 'ringing' &&
        p.role === 'guest' &&
        hasNotJoined && // Haven't joined yet
        !p.left_at // Haven't left/declined yet
      );
    });

    if (!incomingParticipant) return null;

    // Get the call
    const call = allCalls.find((c) => c.id === incomingParticipant.call_id);
    return call || null;
  }, [currentUser, allCalls, allParticipants]);

  /**
   * Get participants for current call
   */
  const [participantsRaw] = useQuery(
    currentCall
      ? zero.query.call_participants.where('call_id', '=', currentCall.id)
      : zero.query.call_participants.where('call_id', '=', '')
  );
  const participants = currentCall ? participantsRaw : [];

  /**
   * Determine call state
   */
  const callState: CallStatus | 'idle' = useMemo(() => {
    if (!currentCall) return 'idle';
    return currentCall.status as CallStatus;
  }, [currentCall]);

  /**
   * Check if user is in an active call
   */
  const isInCall = useMemo(() => {
    return callState !== 'idle' && ['calling', 'ringing', 'ongoing'].includes(callState);
  }, [callState]);

  return {
    currentCall: currentCall as Call | null,
    callState,
    incomingCall: incomingCall as Call | null,
    participants: participants as CallParticipant[],
    isInCall,
  };
}
