const formatters = new Map();

export function formatPrice(amount, currency = 'PKR') {
  if (currency === 'PKR') {
    if (!formatters.has(currency)) {
      formatters.set(currency, new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }));
    }
    return `PKR ${formatters.get(currency).format(Number(amount) || 0)}`;
  }

  if (!formatters.has(currency)) {
    formatters.set(currency, new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }));
  }

  return formatters.get(currency).format(Number(amount) || 0);
}
