# Product Requirements Document — CallPe

**Version:** v1.0 (MVP)

---

## 1. 🧭 Purpose

CallPe is a peer-to-peer, real-time audio calling app that supports 1-to-1 and small group calls (≤ 4 participants) using a local-first architecture built on Zero + Postgres for signaling and state, and WebRTC for media.

**The goal:** near-instant, privacy-friendly audio communication with clear call states, live timers, and lightweight UX — built to feel like WhatsApp but architected for modern local-first sync.

---

## 2. 🎯 Goals

- P2P audio calling between registered users.
- Group calls up to 4 participants (mesh topology).
- Local-first signaling and call state via Zero.
- Loudspeaker / earpiece toggle.
- Per-user call duration tracking.
- Post-call summary & history list.
- Accurate call states with smooth transitions.
- Contact search and quick redial.

---

## 3. 🚫 Non-Goals (for MVP)

- Video calls.
- Push notifications or background service workers.
- Cross-device sync of call logs (beyond Zero replication).
- Screen sharing, file transfer, or conferencing > 4 participants.

---

## 4. 👥 User Stories

### 1. Make a call

- As a user, I can select a contact and start a call.
- UI instantly shows "Calling…" while Zero notifies the peer.

### 2. Receive a call

- As a user, I see an incoming call banner with Accept / Decline.
- If I'm already in another call, caller sees Busy state.

### 3. Join / leave a group call

- As a user, I can add up to 3 others during an ongoing call.
- Each new participant sees others' names and live timer from their join time.

### 4. In-call controls

- Mute / Unmute microphone.
- Toggle Loudspeaker / Earpiece.
- Leave call.

### 5. Call timers

- The call room shows elapsed time since each participant joined.
- Total call duration stored on hang-up.

### 6. Post-call summary

- After a call ends, I see "Missed call from X", or "54 min discussion with Samit, Arun, Dev".
- All summaries appear in a Call List page, searchable by contact.

---

## 5. 🔄 Call State Machine

| State | Description | Trigger |
|-------|-------------|---------|
| Idle | No active call | default |
| Calling | Caller initiated, waiting for peer's response | `createCall()` |
| Ringing | Callee notified, awaiting answer | inbound offer received |
| Ongoing | Both sides connected; timer running | ICE connected |
| Busy | Callee already on another call | remote state = "busy" |
| Declined | Callee rejected call | reject action |
| Missed | Caller hung up before answer | timeout or disconnect |
| Ended | Normal hang-up | all participants left |

Zero will broadcast state changes instantly via reactive queries.

---

## 6. 🧠 System Architecture

```text
React (frontend)
  ├─ Zero client (queries & mutations)
  ├─ WebRTC (peer connection, ICE, audio)
  ├─ Auth (JWT)
  └─ UI Components (Call screen, Call list, Contact search)
        ↓
Zero-Cache (real-time sync service)
        ↓
Postgres (source of truth)
        ↔
Coturn (STUN/TURN relay for NAT traversal)
```

---

## 7. 🗄️ Database Schema (Postgres 15+)

```sql
CREATE TABLE users (
  id uuid PRIMARY KEY,
  display_name text,
  email text UNIQUE,
  avatar_url text,
  phone text UNIQUE,
  last_seen_at timestamptz
);

CREATE TABLE calls (
  id uuid PRIMARY KEY,
  created_by uuid REFERENCES users(id),
  type text CHECK (type IN ('direct','group')),
  status text CHECK (status IN ('calling','ringing','ongoing','busy','declined','missed','ended')),
  started_at timestamptz,
  ended_at timestamptz,
  summary text
);

CREATE TABLE call_participants (
  id uuid PRIMARY KEY,
  call_id uuid REFERENCES calls(id),
  user_id uuid REFERENCES users(id),
  joined_at timestamptz DEFAULT now(),
  left_at timestamptz,
  duration_seconds int DEFAULT 0,
  role text CHECK (role IN ('host','guest')),
  speaker_on boolean DEFAULT false,
  muted boolean DEFAULT false
);

CREATE TABLE signals (
  id uuid PRIMARY KEY,
  call_id uuid REFERENCES calls(id),
  from_user uuid,
  to_user uuid,
  kind text CHECK (kind IN ('offer','answer','ice')),
  payload jsonb,
  created_at timestamptz DEFAULT now()
);
```

---

## 8. 💬 Key Data Flows

### 1. Initiate Call

- Caller inserts `calls(status='calling')` via Zero mutation.
- Callee's client subscribes to new calls targeting them.
- UI updates to Ringing.

### 2. Accept / Decline / Busy

- Callee inserts update:
  - **accept** → start ICE handshake.
  - **decline** → `status='declined'`.
  - **if already active** → `status='busy'`.

### 3. Ongoing Call

- Both peers exchange signals (offers, answers, ICE).
- ICE establishes P2P route.
- `calls.status='ongoing'`; per-user `joined_at` recorded.

### 4. End Call

- On hang-up, each participant updates `left_at`, `duration_seconds`.
- When last leaves, system sets `calls.status='ended'` and auto-generates summary text.

### 5. Call Summary List

- `SELECT * FROM calls ORDER BY ended_at DESC`
- Display with avatars, names, total duration, and status label.

---

## 9. 🖥️ Frontend Components

| Component | Description |
|-----------|-------------|
| CallList | Shows history (missed, ended, ongoing) + search bar |
| CallTile | One row: avatar(s), names, duration, status |
| CallScreen | Active call UI: participant chips, per-user timer, loudspeaker toggle |
| IncomingBanner | Slide-up sheet with Accept / Decline |
| CallButton | Floating action to start call from contact |
| CallTimerHook | React hook computing live duration since `joined_at` |

---

## 10. 🔊 Loudspeaker / Earpiece Control

Implemented via Web Audio / `HTMLAudioElement.setSinkId()` (desktop) or native bridge (mobile hybrid wrapper).

Boolean flag `speaker_on` stored in `call_participants`.

---

## 11. 📈 Success Metrics

| Metric | Target |
|--------|--------|
| Call setup time | < 2 s |
| Audio latency | < 250 ms |
| Drop rate | < 3 % |
| TURN fallback usage | < 10 % |
| UX metrics | > 90 % successful connection rate |

---

## 12. ⚠️ Risks

- Mesh bandwidth explosion above 4 participants.
- Browser differences (esp. Safari mobile) for `setSinkId`.
- TURN cost if users behind corporate NATs.
- Timer drift between clients (fix via synced `joined_at`).

---

## 13. 🛠️ Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Frontend | React + TypeScript + Vite |
| State / Sync | Zero client (local-first) |
| Backend | Postgres 15+, Zero-cache Docker |
| Media | WebRTC (ICE + STUN/TURN via Coturn) |
| Auth | Node + Express + JWT |
| Hosting | Vercel (frontend), Render/Fly (backend) |
| Optional | LiveKit SFU (future scalability) |

---

## 14. 🧩 API & Integration Points

### Zero Mutations

- `createCall({ created_by, type, participants[] })`
- `updateCallStatus({ id, status })`
- `insertSignal({ call_id, from_user, to_user, kind, payload })`
- `updateParticipant({ id, muted, speaker_on })`

### Express Endpoints (auth)

- `/login` → returns JWT
- `/me` → profile info

---

## 15. 🧱 MVP Timeline (6 weeks)

| Week | Deliverable |
|------|-------------|
| 1 | Setup Postgres, Zero, Auth, STUN/TURN |
| 2 | User list + basic calling UI |
| 3 | 1-to-1 audio + call states |
| 4 | Group call (≤ 4) + timers |
| 5 | Loudspeaker + mute + call summaries |
| 6 | Call history UI + search + testing |

---

## 16. 🚀 Future Roadmap

- Video support (toggle camera).
- Push notifications for incoming calls.
- Rich call analytics / feedback.
- CallPe SDK for integration into other apps.

---

## 17. ✅ Acceptance Criteria

1. Two browsers can successfully call each other over WebRTC mesh.
2. All call states propagate instantly via Zero.
3. Loudspeaker toggle works on supported devices.
4. Call duration shown per user.
5. Call list shows accurate summaries (missed, ended, duration, participants).

---

