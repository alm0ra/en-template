// useBookingSlots - fetches available booking slots for a product
import { useState, useEffect, useCallback } from 'react';
import { getBookingSlots } from '@/lib/shop/service';
import type { BookingSlot, BookingResource } from '@/lib/shop/types';
import { isDemoMode, DEMO_BOOKING_SLOTS, DEMO_BOOKING_RESOURCES } from '@/lib/demo-data';

export function useBookingSlots(productId: string | undefined) {
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [resources, setResources] = useState<BookingResource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | undefined>();

  if (isDemoMode()) {
    return {
      slots: DEMO_BOOKING_SLOTS,
      resources: DEMO_BOOKING_RESOURCES,
      isLoading: false,
      error: null,
      selectedDate: new Date().toISOString().split('T')[0],
      setSelectedDate: () => {},
      refresh: () => {},
    };
  }

  const fetch = useCallback(async () => {
    if (!productId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBookingSlots(productId, selectedDate);
      setSlots(data.slots);
      setResources(data.resources);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch booking slots');
    } finally {
      setIsLoading(false);
    }
  }, [productId, selectedDate]);

  useEffect(() => { fetch(); }, [fetch]);

  return { slots, resources, isLoading, error, selectedDate, setSelectedDate, refresh: fetch };
}

export default useBookingSlots;
