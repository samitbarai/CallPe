import { Zero } from '@rocicorp/zero';
import { schema } from './zero-schema';

// Environment variables for Zero configuration
const ZERO_SERVER_URL = import.meta.env.VITE_ZERO_SERVER_URL || 'http://localhost:4848';
const ZERO_AUTH_TOKEN = import.meta.env.VITE_ZERO_AUTH_TOKEN || '';

// Create Zero client instance
export const createZeroClient = (userId: string) => {
  const zero = new Zero({
    server: ZERO_SERVER_URL,
    schema,
    userID: userId,
    // Optional: Add auth token if using authentication
    auth: ZERO_AUTH_TOKEN ? () => ZERO_AUTH_TOKEN : undefined,
  });

  return zero;
};

// Singleton instance (will be initialized after user login)
let zeroInstance: ReturnType<typeof createZeroClient> | null = null;

export const getZeroClient = () => {
  if (!zeroInstance) {
    throw new Error('Zero client not initialized. Call initZeroClient first.');
  }
  return zeroInstance;
};

export const initZeroClient = (userId: string) => {
  zeroInstance = createZeroClient(userId);
  return zeroInstance;
};

export const resetZeroClient = () => {
  zeroInstance = null;
};
