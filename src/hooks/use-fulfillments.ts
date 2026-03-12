// useFulfillments - fetches fulfillments & entitlements for an order
import { useState, useEffect, useCallback } from 'react';
import { getOrderFulfillments, downloadFile } from '@/lib/shop/service';
import type { Fulfillment, Entitlement } from '@/lib/shop/types';
import { isDemoMode, DEMO_FULFILLMENTS, DEMO_ENTITLEMENTS } from '@/lib/demo-data';

export function useFulfillments(orderId: string | undefined) {
  const [fulfillments, setFulfillments] = useState<Fulfillment[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [isLoading, setIsLoading] = useState(!!orderId);
  const [error, setError] = useState<string | null>(null);

  const [accessToken, setAccessToken] = useState<string | undefined>();

  if (isDemoMode()) {
    return {
      fulfillments: DEMO_FULFILLMENTS,
      entitlements: DEMO_ENTITLEMENTS,
      isLoading: false,
      error: null,
      download: async () => ({ download_url: '#' }),
      refresh: () => {},
    };
  }

  const fetch = useCallback(async () => {
    if (!orderId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await getOrderFulfillments(orderId);
      setFulfillments(data.fulfillments);
      setEntitlements(data.entitlements);
      if (data.access_token) setAccessToken(data.access_token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch fulfillment info');
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => { fetch(); }, [fetch]);

  const download = useCallback(async (fulfillmentId: string, fileId: string, tokenOverride?: string) => {
    return downloadFile(fulfillmentId, fileId, tokenOverride || accessToken || '');
  }, [accessToken]);

  return { fulfillments, entitlements, isLoading, error, download, refresh: fetch };
}

export default useFulfillments;
