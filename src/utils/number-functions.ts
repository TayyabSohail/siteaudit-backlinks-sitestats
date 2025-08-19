export const formatCurrency = (
  amount: number | undefined | null,
  dp?: number,
) => {
  if (!amount) return '';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: dp ?? 0,
    maximumFractionDigits: dp ?? 0,
  }).format(amount);
};

export const formatNumber = (
  num?: number | null,
  decimalPlaces?: number,
): string => {
  if (!num) return '';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimalPlaces ?? 0,
    maximumFractionDigits: decimalPlaces ?? 0,
  });
};

export const getRandomInt = (min?: number, max?: number) => {
  min = Math.ceil(min ?? 0);
  max = Math.floor(max ?? 100);
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const formatCompactNumber = (
  num: number | null,
  dp?: number,
): string => {
  if (num === null) return '0';

  const scales = [
    { value: 1e9, symbol: 'B' },
    { value: 1e6, symbol: 'M' },
    { value: 1e3, symbol: 'K' },
    { value: 1, symbol: '' },
  ];

  const scale =
    scales.find((scale) => num >= scale.value) || scales[scales.length - 1];
  const scaledValue = num / scale.value;

  return `${scaledValue.toFixed(dp ?? 1)}${scale.symbol}`;
};
