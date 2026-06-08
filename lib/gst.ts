export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface GSTCalculation {
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
}

export function calculateGST(items: InvoiceItem[], gstRate: number): GSTCalculation {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const gstAmount = (subtotal * gstRate) / 100;
  const totalAmount = subtotal + gstAmount;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    gstAmount: parseFloat(gstAmount.toFixed(2)),
    totalAmount: parseFloat(totalAmount.toFixed(2)),
  };
}

export function calculateItemAmount(quantity: number, rate: number): number {
  return parseFloat((quantity * rate).toFixed(2));
}

export const GST_RATES = [0, 5, 12, 18, 28] as const;

export type GSTRate = typeof GST_RATES[number];

export function isValidGSTRate(rate: number): rate is GSTRate {
  return GST_RATES.includes(rate as GSTRate);
}
