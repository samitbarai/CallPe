// Database schema types matching Postgres tables

export type CallStatus =
  | 'calling'
  | 'ringing'
  | 'ongoing'
  | 'busy'
  | 'declined'
  | 'missed'
  | 'ended';

export type CallType = 'direct' | 'group';

export type ParticipantRole = 'host' | 'guest';

export type SignalKind = 'offer' | 'answer' | 'ice';

export interface User {
  id: string;
  display_name: string;
  email: string;
  avatar_url: string | null;
  phone: string;
  last_seen_at: number; // Unix timestamp (ms)
  created_at: number;
  updated_at: number;
}

export interface Call {
  id: string;
  created_by: string;
  type: CallType;
  status: CallStatus;
  started_at: number;
  ended_at: number | null;
  summary: string | null;
  created_at: number;
  updated_at: number;
}

export interface CallParticipant {
  id: string;
  call_id: string;
  user_id: string;
  joined_at: number;
  left_at: number | null;
  duration_seconds: number;
  role: ParticipantRole;
  speaker_on: boolean;
  muted: boolean;
  created_at: number;
  updated_at: number;
}

export interface Signal {
  id: string;
  call_id: string;
  from_user: string;
  to_user: string;
  kind: SignalKind;
  payload: WebRTCSignalPayload;
  created_at: number;
}

// WebRTC-specific types
export interface WebRTCSignalPayload {
  sdp?: RTCSessionDescriptionInit;
  ice?: RTCIceCandidateInit;
}

// UI/Application types
export interface CallWithParticipants extends Call {
  participants: (CallParticipant & { user: User })[];
}

export interface IncomingCall {
  call: Call;
  caller: User;
}
