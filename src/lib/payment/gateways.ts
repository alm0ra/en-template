// Gateway Configurations
// Agent can easily add new gateways here

import type { GatewayConfig, PaymentGateway } from './types';

export const GATEWAYS: Record<PaymentGateway, GatewayConfig> = {
  stripe: {
    id: 'stripe',
    name: 'Stripe',
    createFeature: 'checkout',
    verifyFeature: 'verify',
    defaultCurrency: 'USD',
    minAmount: 50, // 50 cents
    trackIdParam: 'session_id',
    isInternational: true,
  },
  oxapay: {
    id: 'oxapay',
    name: 'OxaPay',
    createFeature: 'create',
    verifyFeature: 'verify',
    defaultCurrency: 'USD',
    minAmount: 1,
    trackIdParam: 'trackId',
    isInternational: true,
  },
};

// Get gateway config by ID
export function getGateway(gateway: PaymentGateway): GatewayConfig {
  return GATEWAYS[gateway];
}

// Get all gateways
export function getAllGateways(): GatewayConfig[] {
  return Object.values(GATEWAYS);
}

// Check if gateway is valid
export function isValidGateway(gateway: string): gateway is PaymentGateway {
  return gateway in GATEWAYS;
}

// Format amount for display
export function formatAmount(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: currency === 'USD' ? 2 : 0,
  }).format(amount / 100); // Convert cents to dollars
}

// Convert dollars to cents
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

// Convert cents to dollars
export function centsToDollars(cents: number): number {
  return cents / 100;
}
