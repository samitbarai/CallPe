import {
  createSchema,
  table,
  string,
  number,
  boolean,
  json,
  definePermissions,
  ANYONE_CAN,
  type PermissionsConfig
} from '@rocicorp/zero';

// Define Zero schema matching our Postgres tables
// Using the Zero schema builder API

const usersTable = table('users')
  .columns({
    id: string(),
    display_name: string(),
    email: string(),
    avatar_url: string().optional(),
    phone: string(),
    last_seen_at: number(), // PostgreSQL timestamptz → Unix timestamp
    created_at: number(),
    updated_at: number(),
  })
  .primaryKey('id');

const callsTable = table('calls')
  .columns({
    id: string(),
    created_by: string(),
    type: string(),
    status: string(),
    started_at: number(),
    ended_at: number().optional(),
    summary: string().optional(),
    created_at: number(),
    updated_at: number(),
  })
  .primaryKey('id');

const callParticipantsTable = table('call_participants')
  .columns({
    id: string(),
    call_id: string(),
    user_id: string(),
    joined_at: number(),
    left_at: number().optional(),
    duration_seconds: number(),
    role: string(),
    speaker_on: boolean(),
    muted: boolean(),
    created_at: number(),
    updated_at: number(),
  })
  .primaryKey('id');

const signalsTable = table('signals')
  .columns({
    id: string(),
    call_id: string(),
    from_user: string(),
    to_user: string(),
    kind: string(),
    payload: json(),
    created_at: number(),
  })
  .primaryKey('id');

export const schema = createSchema({
  tables: [usersTable, callsTable, callParticipantsTable, signalsTable],
});

export type ZeroSchema = typeof schema;

// Auth data type (JWT payload)
type AuthData = {
  sub: string | null; // user ID from JWT
};

// Permissions for development - allow all operations
// TODO: Implement proper permissions for production
export const permissions = definePermissions<AuthData, typeof schema>(schema, () => {
  return {
    users: {
      row: {
        select: ANYONE_CAN,
        insert: ANYONE_CAN,
        update: {
          preMutation: ANYONE_CAN,
        },
        delete: ANYONE_CAN,
      },
    },
    calls: {
      row: {
        select: ANYONE_CAN,
        insert: ANYONE_CAN,
        update: {
          preMutation: ANYONE_CAN,
        },
        delete: ANYONE_CAN,
      },
    },
    call_participants: {
      row: {
        select: ANYONE_CAN,
        insert: ANYONE_CAN,
        update: {
          preMutation: ANYONE_CAN,
        },
        delete: ANYONE_CAN,
      },
    },
    signals: {
      row: {
        select: ANYONE_CAN,
        insert: ANYONE_CAN,
        update: {
          preMutation: ANYONE_CAN,
        },
        delete: ANYONE_CAN,
      },
    },
  } satisfies PermissionsConfig<AuthData, typeof schema>;
});
