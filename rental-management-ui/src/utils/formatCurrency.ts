import { CurrencySettings } from '../contexts/CurrencyContext';

const getSettings = (): CurrencySettings => {
  try {
    const stored = localStorage.getItem('currencySettings');
    if (stored) return JSON.parse(stored);
  } catch {}
  return { code: 'KES', locale: 'en-KE' };
};

// Base currency for stored amounts in the system
const BASE_CURRENCY = 'USD';

// Default exchange rates relative to 1 USD. You can override by saving
// an object with the same shape to localStorage key 'exchangeRates'.
const DEFAULT_RATES: Record<string, number> = {
  USD: 1,
  KES: 130,  // approx; can be overridden
  EUR: 0.92,
  GBP: 0.78,
  TZS: 2600,
  UGX: 3800,
};

const getRates = (): Record<string, number> => {
  try {
    const stored = localStorage.getItem('exchangeRates');
    if (stored) return { ...DEFAULT_RATES, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_RATES;
};

const convertFromBase = (amountInBase: number, targetCode: string): number => {
  const rates = getRates();
  const rate = rates[targetCode] ?? 1;
  return amountInBase * rate;
};

export const formatCurrency = (amount: number | string | null | undefined, override?: Partial<CurrencySettings>): string => {
  const numericAmount = typeof amount === 'string' ? Number(amount) : (amount ?? 0);
  const safeAmount = Number.isFinite(numericAmount) ? Number(numericAmount) : 0;
  const settings = { ...getSettings(), ...(override || {}) };
  // Convert from base currency (USD) to the selected currency
  const converted = settings.code === BASE_CURRENCY ? safeAmount : convertFromBase(safeAmount, settings.code);

  return new Intl.NumberFormat(settings.locale, {
    style: 'currency',
    currency: settings.code,
    currencyDisplay: 'symbol',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(converted);
};

export default formatCurrency;

