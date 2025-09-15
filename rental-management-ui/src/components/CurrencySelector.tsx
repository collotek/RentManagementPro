import React from 'react';
import { useCurrency } from '../contexts/CurrencyContext';

const COMMON_CURRENCIES = [
  { code: 'KES', label: 'Kenyan Shilling (KSh)', locale: 'en-KE' },
  { code: 'USD', label: 'US Dollar ($)', locale: 'en-US' },
  { code: 'EUR', label: 'Euro (€)', locale: 'de-DE' },
  { code: 'GBP', label: 'British Pound (£)', locale: 'en-GB' },
  { code: 'TZS', label: 'Tanzanian Shilling (TSh)', locale: 'sw-TZ' },
  { code: 'UGX', label: 'Ugandan Shilling (USh)', locale: 'lg-UG' },
];

const CurrencySelector: React.FC<{ className?: string }>
  = ({ className }) => {
  const { settings, setSettings } = useCurrency();

  return (
    <div className={className}>
      <label className="block text-xs text-gray-500 mb-1">Currency</label>
      <select
        className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm bg-white"
        value={`${settings.code}|${settings.locale}`}
        onChange={(e) => {
          const [code, locale] = e.target.value.split('|');
          setSettings({ code, locale });
        }}
      >
        {COMMON_CURRENCIES.map(c => (
          <option key={c.code} value={`${c.code}|${c.locale}`}>{c.label}</option>
        ))}
      </select>
    </div>
  );
};

export default CurrencySelector;





