import { CurrencyCode, InvoiceRecord } from '../types/billing';
import { formatMoney } from './currency';

export function exportInvoicesToCsv(
  invoices: InvoiceRecord[],
  currency: CurrencyCode,
  filename = 'billpulse-saved-invoices.csv'
): void {
  const headers = [
    'Invoice ID',
    'Date & Time',
    'Customer',
    'Tier',
    'Register Mode',
    'Payment Method',
    'Status',
    `Total (${currency})`,
    'Items',
  ];

  const escapeCell = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const rows = invoices.map((inv) => [
    inv.id,
    inv.dateLabel,
    inv.customerName,
    inv.customerTier ?? 'Standard',
    inv.registerMode,
    inv.paymentMethod,
    inv.status,
    formatMoney(inv.totalAmount, currency),
    inv.items.map((item) => `${item.qty}x ${item.name} (${item.sku})`).join('; '),
  ]);

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
