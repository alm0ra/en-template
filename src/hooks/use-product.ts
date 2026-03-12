// useProduct Hook - single product by slug

import { useState, useEffect } from 'react';
import { getProduct } from '@/lib/shop/service';
import type { Product } from '@/lib/shop/types';
import { isDemoMode, DEMO_PRODUCTS } from '@/lib/demo-data';

export function useProduct(slug: string | undefined) {
  const [result, setResult] = useState<{
    slug?: string;
    product: Product | null;
    error: string | null;
  }>({
    product: null,
    error: null,
  });

  if (isDemoMode()) {
    const product = DEMO_PRODUCTS.find(p => p.slug === slug) || null;
    return { product, isLoading: false, error: product ? null : 'Product not found' };
  }

  useEffect(() => {
    if (!slug) return;

    let cancelled = false;

    getProduct(slug)
      .then((data) => {
        if (!cancelled) {
          setResult({
            slug,
            product: data,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            slug,
            product: null,
            error: err instanceof Error ? err.message : 'Failed to load product',
          });
        }
      });

    return () => { cancelled = true; };
  }, [slug]);

  const product = result.slug === slug ? result.product : null;
  const error = result.slug === slug ? result.error : null;
  const isLoading = Boolean(slug) && result.slug !== slug;

  return { product, isLoading, error };
}

export default useProduct;
