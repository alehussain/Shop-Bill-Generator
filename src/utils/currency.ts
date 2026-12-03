import { CurrencyCode, CurrencyConfig } from '../types/billing';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  PKR: {
    code: 'PKR',
    label: 'PKR Rs.',
    symbol: 'Rs.',
    rateFromPkr: 1,
  },
  USD: {
    code: 'USD',
    label: 'USD $',
    symbol: '$',
    rateFromPkr: 0.0036,
  },
  EUR: {
    code: 'EUR',
    label: 'EUR €',
    symbol: '€',
    rateFromPkr: 0.0033,
  },
  GBP: {
    code: 'GBP',
    label: 'GBP £',
    symbol: '£',
    rateFromPkr: 0.0028,
  },
};

export function formatMoney(
  amountInPkr: number,
  currencyCode: CurrencyCode,
  options?: { signed?: boolean }
): string {
  const cfg = CURRENCIES[currencyCode];
  const converted = amountInPkr * cfg.rateFromPkr;
  const absFormatted = Math.abs(converted).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const prefix = cfg.code === 'PKR' ? `${cfg.symbol} ` : cfg.symbol;

  if (converted < 0) {
    return `-${prefix}${absFormatted}`;
  }
  if (options?.signed && converted > 0) {
    return `+${prefix}${absFormatted}`;
  }
  return `${prefix}${absFormatted}`;
}
