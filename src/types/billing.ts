export type NavView =
  | 'bill-generator'
  | 'templates'
  | 'saved-invoices'
  | 'analytics'
  | 'settings';

export type RegisterMode = 'Supermarket' | 'Boutique' | 'Cafe' | 'Wholesale';

export type InvoiceStatus = 'settled' | 'pending' | 'refunded' | 'draft';

export type PaymentMethod = 'Card / POS' | 'QR Instant' | 'Cash' | 'Loyalty Pts';

export type CustomerTier = 'GOLD' | 'SILVER' | 'B2B' | undefined;

export type CurrencyCode = 'PKR' | 'USD' | 'EUR' | 'GBP';

export type DateRangeFilter = 'today' | '7d' | '30d' | 'all';

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromPkr: number;
}

export interface LineItem {
  id: string;
  sku: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceRecord {
  id: string;
  dateLabel: string;
  daysAgo: number;
  customerName: string;
  customerTier?: CustomerTier;
  customerEmail?: string;
  registerMode: RegisterMode;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  items: LineItem[];
  taxRate: number;
  discount: number;
  totalAmount: number;
  notes?: string;
}

export interface CatalogItem {
  sku: string;
  name: string;
  mode: RegisterMode;
  unitPrice: number;
  category: string;
}

export interface ReceiptTemplate {
  id: string;
  name: string;
  mode: RegisterMode;
  paperFormat: '80mm Thermal' | 'A4 Editorial' | '72mm Kitchen Ticket' | 'A4 B2B Tax';
  description: string;
  showLogo: boolean;
  showTaxBreakdown: boolean;
  showQrPayment: boolean;
  showLoyaltyBanner: boolean;
  footerMessage: string;
  isDefault: boolean;
}

export interface StoreSettings {
  storeName: string;
  branchName: string;
  terminalId: string;
  taxId: string;
  defaultTaxRate: number;
  defaultMode: RegisterMode;
  currency: CurrencyCode;
  receiptFooter: string;
  autoPrintOnSettle: boolean;
  lowStockAlerts: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}
