import { createContext, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Курсы валют относительно USD
const EXCHANGE_RATES = {
  USD: 1,
  EUR: 0.92,
  BYN: 3.27,
};

const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  BYN: 'Br',
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const { i18n } = useTranslation();

  const [currency, setCurrency] = useState(
    localStorage.getItem('currency') || 'USD'
  );

  // Переключение языка — меняет i18n и сохраняет в localStorage
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  // Переключение валюты
  const changeCurrency = (curr) => {
    setCurrency(curr);
    localStorage.setItem('currency', curr);
  };

  // Форматирование цены — конвертирует из USD в выбранную валюту
  const convertPrice = (usdPrice) => {
    if (usdPrice == null || usdPrice === '') return 0;
    return parseFloat(usdPrice) * EXCHANGE_RATES[currency];
  };

  const formatPrice = (usdPrice) => {
    if (usdPrice == null || usdPrice === '') return '';
    const converted = convertPrice(usdPrice).toFixed(2);
    if (currency === 'BYN') return `${converted} ${CURRENCY_SYMBOLS[currency]}`;
    return `${CURRENCY_SYMBOLS[currency]} ${converted}`;
  };

  return (
    <SettingsContext.Provider value={{
      language: i18n.language,
      currency,
      changeLanguage,
      changeCurrency,
      convertPrice,
      formatPrice,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}