import { useEffect, useRef } from 'react';
import { useZero, useQuery } from '@rocicorp/zero/react';
import { Mic, MicOff, Volume2, VolumeX, PhoneOff, UserCircle2 } from 'lucide-react';
import { useCall } from '../contexts/CallContext';
import { useCallTimer } from '../hooks/useCallTimer';
import { useAuth } from '../contexts/AuthContext';
import type { ZeroSchema } from '../lib/zero-schema';

/**
 * Get a unique color gradient for a user based on their ID
 */
function getUserGradient(userId: string): string {
  const gradients = [
    'from-blue-500 to-blue-700',      // Blue
    'from-purple-500 to-purple-700',  // Purple
    'from-green-500 to-green-700',    // Green
    'from-orange-500 to-orange-700',  // Orange
    'from-pink-500 to-pink-700',      // Pink
    'from-teal-500 to-teal-700',      // Teal
  ];

  // Simple hash function to get consistent color for same user
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
}

/**
 * CallScreen Component
 * Active call UI with participant chips, live timer, and controls
 */
export function CallScreen() {
  const zero = useZero<ZeroSchema>();
  const { currentUser } = useAuth();
  const {
    currentCall,
    participants,
    remoteStream,
    isMuted,
    isSpeakerOn,
    toggleMute,
    toggleSpeaker,
    endCall,
    connectionState,
  } = useCall();

  const audioRef = useRef<HTMLAudioElement>(null);

  // Get current user's participant record to get joined_at time
  const myParticipant = participants.find(
    (p) => currentUser && p.user_id === currentUser.id
  );

  // Use call timer hook
  const { formattedTime } = useCallTimer(myParticipant?.joined_at || null);

  // Get all participants for this call
  const callParticipants = participants.filter(
    (p) => currentCall && p.call_id === currentCall.id
  );

  // Query user info for all participants
  const participantUserIds = callParticipants.map((p) => p.user_id);
  const [allUsers] = useQuery(zero.query.users);
  const users = participantUserIds.length > 0 ? allUsers : [];

  // Filter to only the participants in this call
  const participantUsers = users?.filter((u) =>
    participantUserIds.includes(u.id)
  ) || [];

  // Set remote stream to audio element
  useEffect(() => {
    if (audioRef.current && remoteStream) {
      audioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  if (!currentCall) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <p className="text-gray-500">No active call</p>
        </div>
      </div>
    );
  }

  // Get unique gradient for current user
  const gradient = currentUser ? getUserGradient(currentUser.id) : 'from-blue-500 to-blue-700';

  return (
    <div className={`flex flex-col min-h-screen bg-gradient-to-b ${gradient}`}>
      {/* Connection Status */}
      <div className="p-4 text-center">
        <p className="text-sm text-blue-100">
          {connectionState === 'connected'
            ? '🟢 Connected'
            : connectionState === 'connecting'
            ? '🟡 Connecting...'
            : connectionState === 'failed'
            ? '🔴 Connection Failed'
            : '⚪ Initializing...'}
        </p>
      </div>

      {/* Participants */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="flex flex-wrap gap-6 justify-center mb-8">
          {participantUsers.map((user) => (
            <div key={user.id} className="flex flex-col items-center">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.display_name}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white bg-blue-300 flex items-center justify-center shadow-lg">
                  <UserCircle2 className="w-16 h-16 text-white" />
                </div>
              )}
              <p className="mt-2 font-semibold text-white">{user.display_name}</p>
              {currentUser && user.id === currentUser.id && isMuted && (
                <p className="text-xs text-blue-200">🔇 Muted</p>
              )}
            </div>
          ))}
        </div>

        {/* Call Timer */}
        <div className="text-6xl font-bold text-white mb-4">
          {formattedTime}
        </div>

        <p className="text-blue-100 text-sm">
          {currentCall.status === 'calling' && 'Calling...'}
          {currentCall.status === 'ringing' && 'Ringing...'}
          {currentCall.status === 'ongoing' && 'Call in progress'}
        </p>
      </div>

      {/* Call Controls */}
      <div className="p-8 pb-12">
        <div className="max-w-md mx-auto flex items-center justify-center gap-6">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
              isMuted
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-white/20 hover:bg-white/30'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <MicOff className="w-6 h-6 text-white" />
            ) : (
              <Mic className="w-6 h-6 text-white" />
            )}
          </button>

          {/* End Call Button */}
          <button
            onClick={endCall}
            className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors shadow-lg"
            title="End Call"
          >
            <PhoneOff className="w-8 h-8 text-white" />
          </button>

          {/* Speaker Button */}
          <button
            onClick={toggleSpeaker}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
              isSpeakerOn
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-white/20 hover:bg-white/30'
            }`}
            title={isSpeakerOn ? 'Speaker Off' : 'Speaker On'}
          >
            {isSpeakerOn ? (
              <Volume2 className="w-6 h-6 text-white" />
            ) : (
              <VolumeX className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        <p className="text-center text-blue-100 text-xs mt-6">
          Speaker toggle may not work on all devices
        </p>
      </div>

      {/* Hidden audio element for remote stream */}
      <audio ref={audioRef} autoPlay playsInline />
    </div>
  );
}
