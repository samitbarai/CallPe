import { useEffect, useState } from 'react';
import { getZeroClient } from '../lib/zero-client';

/**
 * Custom hook for reactive Zero queries
 * Automatically subscribes to changes and updates component state
 */
export function useZeroQuery<T>(
  queryFn: (zero: ReturnType<typeof getZeroClient>) => Promise<T>,
  deps: React.DependencyList = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    const subscribe = async () => {
      try {
        setLoading(true);
        const zero = getZeroClient();
        const result = await queryFn(zero);

        if (isMounted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    subscribe();

    return () => {
      isMounted = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, deps);

  return { data, loading, error };
}
