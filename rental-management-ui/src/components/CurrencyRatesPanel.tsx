import React from 'react';
import { useCurrency } from '../contexts/CurrencyContext';

const DEFAULT_CODES = [
  { code: 'USD', locale: 'en-US', label: 'US Dollar ($)' },
  { code: 'KES', locale: 'en-KE', label: 'Kenyan Shilling (KSh)' },
  { code: 'EUR', locale: 'de-DE', label: 'Euro (€)' },
  { code: 'GBP', locale: 'en-GB', label: 'British Pound (£)' },
  { code: 'TZS', locale: 'sw-TZ', label: 'Tanzanian Shilling (TSh)' },
  { code: 'UGX', locale: 'lg-UG', label: 'Ugandan Shilling (USh)' },
];

const getRates = (): Record<string, number> => {
  try {
    const stored = localStorage.getItem('exchangeRates');
    if (stored) return JSON.parse(stored);
  } catch {}
  return {};
};

const CurrencyRatesPanel: React.FC = () => {
  const { settings, setSettings } = useCurrency();
  const [rates, setRates] = React.useState<Record<string, number>>(() => getRates());

  const handleSave = () => {
    try {
      localStorage.setItem('exchangeRates', JSON.stringify(rates));
      alert('Exchange rates saved. Values will update immediately.');
    } catch (e) {
      alert('Failed to save rates');
    }
  };

  return (
    <div className="col-span-1 md:col-span-2">
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="text-md font-medium text-gray-900 mb-3">Currency & Exchange Rates</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Display Currency</label>
            <select
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={`${settings.code}|${settings.locale}`}
              onChange={(e) => {
                const [code, locale] = e.target.value.split('|');
                setSettings({ code, locale });
              }}
            >
              {DEFAULT_CODES.map(c => (
                <option key={c.code} value={`${c.code}|${c.locale}`}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="border-t md:border-t-0 md:border-l border-gray-200 pt-4 md:pt-0 md:pl-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Rates vs USD</label>
            <div className="grid grid-cols-2 gap-2">
              {DEFAULT_CODES.map(c => (
                <div key={c.code} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-24">{c.code}</span>
                  <input
                    type="number"
                    step="0.0001"
                    className="w-full border-gray-300 rounded-md shadow-sm ml-2"
                    value={rates[c.code] ?? ''}
                    placeholder={c.code === 'USD' ? '1' : 'rate'}
                    onChange={(e) => {
                      const value = e.target.value === '' ? undefined : Number(e.target.value);
                      setRates(prev => ({ ...prev, [c.code]: value as any }));
                    }}
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">Enter how much 1 USD equals in each currency.</p>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={handleSave} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Save Rates</button>
        </div>
      </div>
    </div>
  );
};

export default CurrencyRatesPanel;





