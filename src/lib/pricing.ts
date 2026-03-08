// Centralized pricing configuration for Kapturio Copilot
// All components must use this config — no hardcoded prices elsewhere.

export interface PricingConfig {
  isPromo2026Active: boolean;
  monthlyPrice: number;       // current monthly price
  yearlyPrice: number;        // current yearly price
  monthlyPriceStandard: number;
  yearlyPriceStandard: number;
  monthlyPricePromo: number;
  yearlyPricePromo: number;
  stripePriceIdMonthly: string;
  stripePriceIdYearly: string;
  currency: string;
  promoLabel: string;
  promoDescription: string;
}

// Stripe Price IDs
const PRICE_IDS = {
  monthlyStandard: 'price_1T8bSRA3ZErslkugKR0tJUVy',   // 7.99€/month
  yearlyStandard: 'price_1T8bT9A3ZErslkugxyp2p0Fo',    // 79€/year
  monthlyPromo2026: 'price_1T8bTZA3ZErslkugfR1OLx1m',  // 5.99€/month
  yearlyPromo2026: 'price_1T8bUmA3ZErslkugcHPcH1o5',   // 59€/year
};

const STANDARD_MONTHLY = 7.99;
const STANDARD_YEARLY = 79;
const PROMO_MONTHLY = 5.99;
const PROMO_YEARLY = 59;

/**
 * Determines if 2026 promo is active based on server timestamp.
 * Falls back to client date if server time unavailable.
 */
export function isPromo2026(serverTimestamp?: string): boolean {
  const now = serverTimestamp ? new Date(serverTimestamp) : new Date();
  const year = now.getFullYear();
  return year === 2026;
}

/**
 * Returns the full pricing configuration.
 * Use serverTimestamp from the backend for accurate promo detection.
 */
export function getPricingConfig(serverTimestamp?: string): PricingConfig {
  const promo = isPromo2026(serverTimestamp);

  return {
    isPromo2026Active: promo,
    monthlyPrice: promo ? PROMO_MONTHLY : STANDARD_MONTHLY,
    yearlyPrice: promo ? PROMO_YEARLY : STANDARD_YEARLY,
    monthlyPriceStandard: STANDARD_MONTHLY,
    yearlyPriceStandard: STANDARD_YEARLY,
    monthlyPricePromo: PROMO_MONTHLY,
    yearlyPricePromo: PROMO_YEARLY,
    stripePriceIdMonthly: promo ? PRICE_IDS.monthlyPromo2026 : PRICE_IDS.monthlyStandard,
    stripePriceIdYearly: promo ? PRICE_IDS.yearlyPromo2026 : PRICE_IDS.yearlyStandard,
    currency: 'EUR',
    promoLabel: 'Promo 2026',
    promoDescription: 'Reducere valabilă doar în 2026',
  };
}

/** Format price for display: "7,99€" */
export function formatPrice(price: number): string {
  return price.toFixed(2).replace('.', ',') + '€';
}

export { PRICE_IDS };
