const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatCurrency = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return currencyFormatter.format(0);
  return currencyFormatter.format(num);
};
