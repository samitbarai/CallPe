-- CallPe Database Schema
-- Version: 1.0 (MVP)
-- Reference: PRD.md Section 7

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  display_name text NOT NULL,
  email text UNIQUE NOT NULL,
  avatar_url text,
  phone text UNIQUE NOT NULL,
  last_seen_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Calls table
CREATE TABLE calls (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by uuid REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('direct','group')),
  status text NOT NULL CHECK (status IN ('calling','ringing','ongoing','busy','declined','missed','ended')),
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  summary text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Call participants table
CREATE TABLE call_participants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  call_id uuid REFERENCES calls(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  joined_at timestamptz DEFAULT now(),
  left_at timestamptz,
  duration_seconds int DEFAULT 0,
  role text NOT NULL CHECK (role IN ('host','guest')),
  speaker_on boolean DEFAULT false,
  muted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(call_id, user_id)
);

-- Signals table for WebRTC signaling
CREATE TABLE signals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  call_id uuid REFERENCES calls(id) ON DELETE CASCADE,
  from_user uuid REFERENCES users(id) ON DELETE CASCADE,
  to_user uuid REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('offer','answer','ice')),
  payload jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_calls_created_by ON calls(created_by);
CREATE INDEX idx_calls_status ON calls(status);
CREATE INDEX idx_calls_ended_at ON calls(ended_at DESC);
CREATE INDEX idx_call_participants_call_id ON call_participants(call_id);
CREATE INDEX idx_call_participants_user_id ON call_participants(user_id);
CREATE INDEX idx_signals_call_id ON signals(call_id);
CREATE INDEX idx_signals_to_user ON signals(to_user);
CREATE INDEX idx_signals_created_at ON signals(created_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calls_updated_at BEFORE UPDATE ON calls
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_call_participants_updated_at BEFORE UPDATE ON call_participants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
