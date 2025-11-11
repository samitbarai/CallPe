import { useEffect, useState } from 'react';
import { useZero, useQuery } from '@rocicorp/zero/react';
import { Phone, PhoneOff, UserCircle2 } from 'lucide-react';
import { useCall } from '../contexts/CallContext';
import type { ZeroSchema } from '../lib/zero-schema';

/**
 * IncomingCallBanner Component
 * Slide-up banner for incoming calls with Accept/Decline actions
 * Automatically shows when there's an incoming call
 */
export function IncomingCallBanner() {
  const zero = useZero<ZeroSchema>();
  const { incomingCall, acceptCall, declineCall, participants } = useCall();
  const [isVisible, setIsVisible] = useState(false);

  // Find the caller (the participant who is not the current user)
  const callerParticipant = participants.find(
    (p) => incomingCall && p.call_id === incomingCall.id && p.role === 'host'
  );

  // Query caller info
  const [allUsers] = useQuery(zero.query.users);
  const caller = callerParticipant
    ? allUsers.find((u) => u.id === callerParticipant.user_id) || null
    : null;

  // Show/hide animation
  useEffect(() => {
    if (incomingCall) {
      setIsVisible(true);

      // Auto-dismiss after 30 seconds
      const timeout = setTimeout(() => {
        declineCall();
        setIsVisible(false);
      }, 30000);

      return () => clearTimeout(timeout);
    } else {
      setIsVisible(false);
    }
  }, [incomingCall, declineCall]);

  if (!incomingCall || !caller) {
    return null;
  }

  const handleAccept = () => {
    setIsVisible(false);
    acceptCall();
  };

  const handleDecline = () => {
    setIsVisible(false);
    declineCall();
  };

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="bg-white border-t-2 border-blue-500 shadow-2xl">
        <div className="max-w-md mx-auto p-6">
          {/* Caller Info */}
          <div className="flex items-center gap-4 mb-6">
            {caller.avatar_url ? (
              <img
                src={caller.avatar_url}
                alt={caller.display_name}
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center">
                <UserCircle2 className="w-10 h-10 text-white" />
              </div>
            )}

            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900">
                {caller.display_name}
              </h3>
              <p className="text-gray-500">Incoming call...</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleDecline}
              className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white py-4 px-6 rounded-full font-semibold transition-colors"
            >
              <PhoneOff className="w-5 h-5" />
              Decline
            </button>

            <button
              onClick={handleAccept}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-4 px-6 rounded-full font-semibold transition-colors"
            >
              <Phone className="w-5 h-5" />
              Accept
            </button>
          </div>

          {/* Auto-dismiss indicator */}
          <p className="text-center text-xs text-gray-400 mt-4">
            Auto-declines in 30 seconds
          </p>
        </div>
      </div>
    </div>
  );
}
