import React, { useEffect, useMemo, useState } from 'react';
import { CATALOG_ITEMS, SAVED_CUSTOMERS } from '../data/seedData';
import {
  CatalogItem,
  CurrencyCode,
  CustomerTier,
  InvoiceRecord,
  InvoiceStatus,
  LineItem,
  PaymentMethod,
  RegisterMode,
  StoreSettings,
} from '../types/billing';
import { formatMoney } from '../utils/currency';

interface BillGeneratorViewProps {
  currency: CurrencyCode;
  settings: StoreSettings;
  nextInvoiceNumber: number;
  duplicateSeed: InvoiceRecord | null;
  preferredMode?: RegisterMode;
  onClearDuplicateSeed: () => void;
  onCreateInvoice: (invoice: InvoiceRecord, openReceipt?: boolean) => void;
  onCancelToArchive: () => void;
}

const MODES: RegisterMode[] = ['Supermarket', 'Boutique', 'Cafe', 'Wholesale'];
const PAYMENT_METHODS: PaymentMethod[] = [
  'Card / POS',
  'QR Instant',
  'Cash',
  'Loyalty Pts',
];

export const BillGeneratorView: React.FC<BillGeneratorViewProps> = ({
  currency,
  settings,
  nextInvoiceNumber,
  duplicateSeed,
  preferredMode,
  onClearDuplicateSeed,
  onCreateInvoice,
  onCancelToArchive,
}) => {
  const [mode, setMode] = useState<RegisterMode>(
    preferredMode ?? settings.defaultMode
  );
  const [catalogSearch, setCatalogSearch] = useState('');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerTier, setCustomerTier] = useState<CustomerTier>(undefined);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card / POS');
  const [taxRate, setTaxRate] = useState<number>(settings.defaultTaxRate);
  const [discount, setDiscount] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 'init-1',
      sku: 'SM-1042',
      name: 'Organic Arabica Roast 500g',
      qty: 1,
      unitPrice: 38.5,
    },
  ]);

  // Custom item entry
  const [customSku, setCustomSku] = useState('');
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');

  useEffect(() => {
    if (duplicateSeed) {
      setMode(duplicateSeed.registerMode);
      setCustomerName(duplicateSeed.customerName);
      setCustomerTier(duplicateSeed.customerTier);
      setPaymentMethod(duplicateSeed.paymentMethod);
      setTaxRate(duplicateSeed.taxRate);
      setDiscount(duplicateSeed.discount);
      setNotes(duplicateSeed.notes ?? '');
      setItems(
        duplicateSeed.items.map((item, idx) => ({
          ...item,
          id: `dup-${Date.now()}-${idx}`,
          unitPrice: Math.abs(item.unitPrice),
        }))
      );
      onClearDuplicateSeed();
    }
  }, [duplicateSeed, onClearDuplicateSeed]);

  useEffect(() => {
    if (preferredMode) {
      setMode(preferredMode);
    }
  }, [preferredMode]);

  const draftInvoiceId = `#BP-2024-${nextInvoiceNumber}`;

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const matchesMode = item.mode === mode;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesMode && matchesQuery;
    });
  }, [mode, catalogSearch]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
    [items]
  );

  const taxAmount = useMemo(
    () => Math.max(0, subtotal * (taxRate / 100)),
    [subtotal, taxRate]
  );

  const grandTotal = useMemo(
    () => Math.max(0, subtotal + taxAmount - discount),
    [subtotal, taxAmount, discount]
  );

  const addCatalogItem = (catalogItem: CatalogItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.sku === catalogItem.sku);
      if (existing) {
        return prev.map((i) =>
          i.sku === catalogItem.sku ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: `${catalogItem.sku}-${Date.now()}`,
          sku: catalogItem.sku,
          name: catalogItem.name,
          qty: 1,
          unitPrice: catalogItem.unitPrice,
        },
      ];
    });
  };

  const addCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(customPrice);
    if (!customName.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        sku: customSku.trim().toUpperCase() || `CUS-${prev.length + 101}`,
        name: customName.trim(),
        qty: 1,
        unitPrice: parsedPrice,
      },
    ]);
    setCustomSku('');
    setCustomName('');
    setCustomPrice('');
  };

  const updateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmitBill = (status: InvoiceStatus) => {
    if (items.length === 0) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const dateStr = now.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const newInvoice: InvoiceRecord = {
      id: draftInvoiceId,
      dateLabel: `${dateStr} · ${timeStr}`,
      daysAgo: 0,
      customerName: customerName.trim() || 'Walk-in Customer',
      customerTier,
      registerMode: mode,
      paymentMethod,
      status,
      items,
      taxRate,
      discount,
      totalAmount: Number(grandTotal.toFixed(2)),
      notes: notes.trim() || undefined,
    };

    onCreateInvoice(newInvoice, status === 'settled' && settings.autoPrintOnSettle);
  };

  return (
    <div className="px-4 md:px-10 py-6 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-primary">
              POS Register
            </span>
            <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant">
              /
            </span>
            <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              {settings.terminalId}
            </span>
          </div>
          <h1 className="text-[28px] leading-[36px] tracking-[-0.02em] font-semibold text-on-surface">
            Bill Generator
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Build itemized POS bills across Supermarket, Boutique, Cafe, and Wholesale registers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancelToArchive}
            className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low text-[14px] font-medium transition-colors cursor-pointer"
          >
            Back to Archive
          </button>
        </div>
      </div>

      {/* Main Two-Column POS Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Catalog + Customer + Payment (7 cols) */}
        <div className="xl:col-span-7 flex flex-col gap-6">
          {/* Register Mode Selector */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                Register Mode
              </span>
              <span className="font-numeric text-[12px] text-on-surface-variant">
                Draft ID: {draftInvoiceId}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MODES.map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick-Add SKU Catalog */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                {mode} Quick-Add SKUs
              </span>
              <div className="relative w-full sm:w-64">
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2">
                  search
                </span>
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Filter SKUs..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-surface-container-low text-[13px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredCatalog.map((item) => (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => addCatalogItem(item)}
                  className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-left transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-numeric text-[11px] text-primary font-semibold">
                        {item.sku}
                      </span>
                      <span className="text-[11px] text-on-surface-variant">
                        · {item.category}
                      </span>
                    </div>
                    <p className="text-[13px] font-medium text-on-surface truncate mt-0.5">
                      {item.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-numeric text-[13px] font-semibold text-on-surface">
                      {formatMoney(item.unitPrice, currency)}
                    </span>
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      add_circle
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Line Item Form */}
            <form
              onSubmit={addCustomItem}
              className="pt-3 border-t border-surface-container-low grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
            >
              <input
                type="text"
                value={customSku}
                onChange={(e) => setCustomSku(e.target.value)}
                placeholder="SKU (opt)"
                className="sm:col-span-3 px-3 py-2 rounded-lg bg-surface-container-low text-[13px] font-numeric text-on-surface placeholder:text-on-surface-variant focus:outline-none"
              />
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Custom item description..."
                className="sm:col-span-5 px-3 py-2 rounded-lg bg-surface-container-low text-[13px] text-on-surface placeholder:text-on-surface-variant focus:outline-none"
              />
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                placeholder="Price (Rs.)"
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-surface-container-low text-[13px] font-numeric text-on-surface placeholder:text-on-surface-variant focus:outline-none"
              />
              <button
                type="submit"
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-secondary text-on-secondary text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                Add Item
              </button>
            </form>
          </div>

          {/* Customer & Payment Metadata */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                Quick Customer Select
              </label>
              <select
                value={customerName}
                onChange={(e) => {
                  const found = SAVED_CUSTOMERS.find(
                    (c) => c.name === e.target.value
                  );
                  setCustomerName(e.target.value);
                  setCustomerTier(found?.tier);
                }}
                className="px-3 py-2 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none cursor-pointer"
              >
                {SAVED_CUSTOMERS.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} {c.tier ? `(${c.tier})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                Custom Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name..."
                className="px-3 py-2 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    className={`px-2.5 py-2 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                      paymentMethod === pm
                        ? 'bg-primary-container text-on-primary-container font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                  Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value)))}
                  className="px-3 py-2 rounded-lg bg-surface-container-low font-numeric text-[13px] text-on-surface focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                  Discount (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={discount}
                  onChange={(e) =>
                    setDiscount(Math.max(0, Number(e.target.value)))
                  }
                  className="px-3 py-2 rounded-lg bg-surface-container-low font-numeric text-[13px] text-on-surface focus:outline-none"
                />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
                  Receipt Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery note, Net terms, or barista instructions..."
                  className="px-3 py-2 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Receipt Cart & Checkout (5 cols) */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 bg-surface-container-low flex items-center justify-between">
            <div>
              <p className="text-[11px] tracking-[0.06em] font-semibold uppercase text-primary">
                Live Receipt Preview
              </p>
              <p className="font-numeric text-[15px] font-semibold text-on-surface mt-0.5">
                {draftInvoiceId} · {mode}
              </p>
            </div>
            <span className="px-2 py-1 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold uppercase">
              {paymentMethod}
            </span>
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between text-[13px] pb-3 border-b border-surface-container-low">
              <span className="text-on-surface-variant">Billed To</span>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-on-surface">
                  {customerName || 'Walk-in Customer'}
                </span>
                {customerTier && (
                  <span className="px-1.5 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-semibold uppercase">
                    {customerTier}
                  </span>
                )}
              </div>
            </div>

            {items.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-on-surface-variant">
                Cart is empty. Click any SKU on the left to add items.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-surface-container-low max-h-80 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="font-numeric text-[11px] text-on-surface-variant">
                        {item.sku} · {formatMoney(item.unitPrice, currency)} ea
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="w-6 h-6 rounded bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-on-surface cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="font-numeric text-[13px] w-6 text-center font-semibold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="w-6 h-6 rounded bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-on-surface cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-numeric text-[13px] font-semibold text-on-surface w-20 text-right">
                        {formatMoney(item.qty * item.unitPrice, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-on-surface-variant hover:text-error cursor-pointer"
                        aria-label="Remove item"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Totals Breakdown */}
            <div className="pt-3 border-t border-surface-container-low flex flex-col gap-1.5 text-[13px]">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-numeric">
                  {formatMoney(subtotal, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>Tax ({taxRate}%)</span>
                <span className="font-numeric">
                  {formatMoney(taxAmount, currency)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-primary">
                  <span>Discount</span>
                  <span className="font-numeric">
                    -{formatMoney(discount, currency)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 mt-1 border-t border-surface-container-low">
                <span className="text-[15px] font-semibold text-on-surface">
                  Total Due
                </span>
                <span className="font-numeric text-[20px] font-semibold text-on-surface">
                  {formatMoney(grandTotal, currency)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => handleSubmitBill('settled')}
                className="w-full py-2.5 px-4 rounded-lg bg-primary text-on-primary font-semibold text-[14px] hover:bg-primary-container disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  check_circle
                </span>
                <span>Settle &amp; Issue Bill</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={() => handleSubmitBill('pending')}
                  className="py-2 px-3 rounded-lg bg-secondary-container text-on-secondary-container font-semibold text-[13px] hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer"
                >
                  Save as Pending
                </button>
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={() => handleSubmitBill('draft')}
                  className="py-2 px-3 rounded-lg bg-surface-container-low text-on-surface font-medium text-[13px] hover:bg-surface-container-high disabled:opacity-40 transition-colors cursor-pointer"
                >
                  Save as Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
