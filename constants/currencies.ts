export interface Currency {
  code: string;
  symbol: string;
  name: string;
  nameAr?: string;
}

export const currencies: Currency[] = [
  { code: 'SAR', symbol: 'ر.س', name: 'Saudi Riyal', nameAr: 'ريال سعودي' },
  { code: 'USD', symbol: '$', name: 'US Dollar', nameAr: 'دولار أمريكي' },
  { code: 'EUR', symbol: '€', name: 'Euro', nameAr: 'يورو' },
  { code: 'GBP', symbol: '£', name: 'British Pound', nameAr: 'جنيه إسترليني' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', nameAr: 'درهم إماراتي' },
  { code: 'KWD', symbol: 'د.ك', name: 'Kuwaiti Dinar', nameAr: 'دينار كويتي' },
  { code: 'QAR', symbol: 'ر.ق', name: 'Qatari Riyal', nameAr: 'ريال قطري' },
  { code: 'BHD', symbol: 'د.ب', name: 'Bahraini Dinar', nameAr: 'دينار بحريني' },
  { code: 'OMR', symbol: 'ر.ع', name: 'Omani Rial', nameAr: 'ريال عماني' },
  { code: 'EGP', symbol: 'ج.م', name: 'Egyptian Pound', nameAr: 'جنيه مصري' },
  { code: 'JOD', symbol: 'د.أ', name: 'Jordanian Dinar', nameAr: 'دينار أردني' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira', nameAr: 'ليرة تركية' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', nameAr: 'روبية هندية' },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee', nameAr: 'روبية باكستانية' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', nameAr: 'ين ياباني' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', nameAr: 'يوان صيني' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', nameAr: 'دولار كندي' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', nameAr: 'دولار أسترالي' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc', nameAr: 'فرنك سويسري' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble', nameAr: 'روبل روسي' },
];

export const findCurrencyByCode = (code: string): Currency | undefined => {
  console.log('💰 findCurrencyByCode called with:', code, 'Total currencies:', currencies.length);
  const found = currencies.find((c) => c.code === code);
  console.log('✅ Found currency:', found ? found.name : 'Not found');
  return found;
};
