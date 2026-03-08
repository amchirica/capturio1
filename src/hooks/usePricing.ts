import { useEffect, useState } from 'react';
import { getPricingConfig, PricingConfig } from '@/lib/pricing';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook that fetches server time and returns pricing config.
 * Server-side promo detection to prevent client clock manipulation.
 */
export function usePricing(): PricingConfig & { loading: boolean } {
  const [config, setConfig] = useState<PricingConfig>(getPricingConfig());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServerTime = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('server-time');
        if (!error && data?.timestamp) {
          setConfig(getPricingConfig(data.timestamp));
        }
      } catch {
        // fallback to client time already set
      } finally {
        setLoading(false);
      }
    };
    fetchServerTime();
  }, []);

  return { ...config, loading };
}
