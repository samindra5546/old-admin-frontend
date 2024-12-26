import { ToWords } from 'to-words';
const toWords = new ToWords({
  localeCode: 'en-BD',
  converterOptions: {
    currency: true,
    ignoreDecimal: false,
    ignoreZeroCurrency: false,
    doNotAddOnly: false,
    currencyOptions: {
      // can be used to override defaults for the selected locale
      name: 'Taka',
      plural: 'Taka',
      symbol: '৳',
      fractionalUnit: {
        name: 'Paisa',
        plural: 'Paisa',
        symbol: ''
      }
    }
  }
});

export default toWords;
