import React, { useEffect } from 'react';
import {
  CurrencyCode,
  InvoiceRecord,
  InvoiceStatus,
  ReceiptTemplate,
  StoreSettings,
} from '../types/billing';
import { formatMoney } from '../utils/currency';

interface InvoiceReceiptModalProps {
  invoice: InvoiceRecord | null;
  currency: CurrencyCode;
  settings: StoreSettings;
  template?: ReceiptTemplate;
  autoPrint?: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: InvoiceStatus) => void;
  onDuplicate: (invoice: InvoiceRecord) => void;
  onToast: (message: string) => void;
}

export const InvoiceReceiptModal: React.FC<InvoiceReceiptModalProps> = ({
  invoice,
  currency,
  settings,
  template,
  autoPrint,
  onClose,
  onUpdateStatus,
  onDuplicate,
  onToast,
}) => {
  useEffect(() => {
    if (invoice && autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [invoice, autoPrint]);

  if (!invoice) return null;

  const subtotal = invoice.items.reduce(
    (sum, item) => sum + item.qty * item.unitPrice,
    0
  );

  const handleDownloadHtmlReceipt = () => {
    const rowsHtml = invoice.items
      .map(
        (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #e5eeff;">${item.name}<br><small style="color:#5c647a;font-family:monospace;">${item.sku}</small></td>
        <td style="padding:8px 0;border-bottom:1px solid #e5eeff;text-align:center;">${item.qty}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e5eeff;text-align:right;font-family:monospace;">${formatMoney(item.qty * item.unitPrice, currency)}</td>
      </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Receipt ${invoice.id}</title></head>
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:40px auto;color:#0b1c30;padding:24px;border:1px solid #dce9ff;border-radius:12px;">
  <div style="text-align:center;border-bottom:1px dashed #bdcaba;padding-bottom:16px;margin-bottom:16px;">
    <h2 style="margin:0;color:#006b2c;">${settings.storeName}</h2>
    <p style="margin:4px 0 0;font-size:12px;color:#3e4a3d;">${settings.branchName} · ${settings.taxId}</p>
  </div>
  <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:16px;">
    <div><strong>Invoice:</strong> ${invoice.id}<br><strong>Customer:</strong> ${invoice.customerName}</div>
    <div style="text-align:right;"><strong>Date:</strong> ${invoice.dateLabel}<br><strong>Mode:</strong> ${invoice.registerMode}</div>
  </div>
  <table style="width:100%;border-collapse:collapse;font-size:13px;">
    <thead>
      <tr style="text-align:left;color:#5c647a;font-size:11px;text-transform:uppercase;">
        <th style="padding-bottom:6px;border-bottom:1px solid #bdcaba;">Item</th>
        <th style="padding-bottom:6px;border-bottom:1px solid #bdcaba;text-align:center;">Qty</th>
        <th style="padding-bottom:6px;border-bottom:1px solid #bdcaba;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;margin-top:16px;padding-top:12px;border-top:2px solid #0b1c30;">
    <span>TOTAL (${invoice.status.toUpperCase()})</span>
    <span style="font-family:monospace;">${formatMoney(invoice.totalAmount, currency)}</span>
  </div>
  <p style="margin-top:20px;font-size:11px;text-align:center;color:#5c647a;">${template?.footerMessage ?? settings.receiptFooter}</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoice.id.replace('#', '')}-receipt.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast(`Downloaded printable receipt for ${invoice.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-surface-container-low flex items-center justify-between no-print">
          <div>
            <span className="text-[11px] tracking-[0.06em] font-semibold uppercase text-primary">
              Receipt Preview · {invoice.registerMode}
            </span>
            <h3 className="font-numeric text-[16px] font-semibold text-on-surface">
              {invoice.id}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-4">
          {(template?.showLogo ?? true) && (
            <div className="text-center pb-4 border-b border-dashed border-outline-variant">
              <div className="inline-flex items-center gap-2 justify-center">
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[16px]">
                    receipt_long
                  </span>
                </div>
                <span className="text-[18px] font-semibold text-on-surface">
                  {settings.storeName}
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant mt-1">
                {settings.branchName} · {settings.taxId}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-[12px]">
            <div>
              <p className="text-on-surface-variant">Customer</p>
              <p className="font-semibold text-on-surface">
                {invoice.customerName}{' '}
                {invoice.customerTier ? `(${invoice.customerTier})` : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-on-surface-variant">Issued</p>
              <p className="font-medium text-on-surface">{invoice.dateLabel}</p>
            </div>
            <div>
              <p className="text-on-surface-variant">Payment Method</p>
              <p className="font-medium text-on-surface">
                {invoice.paymentMethod}
              </p>
            </div>
            <div className="text-right">
              <p className="text-on-surface-variant">Status</p>
              <p className="font-semibold uppercase text-primary">
                {invoice.status}
              </p>
            </div>
          </div>

          <div className="border-y border-dashed border-outline-variant py-3 flex flex-col gap-2.5">
            {invoice.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 text-[13px]"
              >
                <div>
                  <p className="font-medium text-on-surface">
                    {item.qty}x {item.name}
                  </p>
                  <p className="font-numeric text-[11px] text-on-surface-variant">
                    SKU {item.sku} · {formatMoney(item.unitPrice, currency)} ea
                  </p>
                </div>
                <span className="font-numeric font-semibold text-on-surface shrink-0">
                  {formatMoney(item.qty * item.unitPrice, currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1 text-[13px]">
            <div className="flex justify-between text-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-numeric">
                {formatMoney(subtotal, currency)}
              </span>
            </div>
            {invoice.taxRate > 0 && (
              <div className="flex justify-between text-on-surface-variant">
                <span>Tax ({invoice.taxRate}%)</span>
                <span className="font-numeric">
                  {formatMoney(subtotal * (invoice.taxRate / 100), currency)}
                </span>
              </div>
            )}
            {invoice.discount > 0 && (
              <div className="flex justify-between text-primary">
                <span>Discount</span>
                <span className="font-numeric">
                  -{formatMoney(invoice.discount, currency)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 mt-1 border-t border-surface-container-low text-[16px] font-bold">
              <span>Total</span>
              <span
                className={`font-numeric ${
                  invoice.totalAmount < 0 ? 'text-error' : 'text-on-surface'
                }`}
              >
                {formatMoney(invoice.totalAmount, currency)}
              </span>
            </div>
          </div>

          {invoice.notes && (
            <div className="rounded-lg bg-surface-container-low px-3 py-2 text-[12px] text-on-surface-variant">
              Note: {invoice.notes}
            </div>
          )}

          <p className="text-center text-[11px] text-on-surface-variant pt-1">
            {template?.footerMessage ?? settings.receiptFooter}
          </p>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-3.5 bg-surface-container-low flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2">
            {(invoice.status === 'pending' || invoice.status === 'draft') && (
              <button
                type="button"
                onClick={() => onUpdateStatus(invoice.id, 'settled')}
                className="px-3 py-1.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[12px] font-semibold hover:opacity-90 cursor-pointer"
              >
                Mark Settled
              </button>
            )}
            {invoice.status === 'settled' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(invoice.id, 'refunded')}
                className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container text-[12px] font-semibold hover:opacity-90 cursor-pointer"
              >
                Issue Refund
              </button>
            )}
            <button
              type="button"
              onClick={() => onDuplicate(invoice)}
              className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface text-[12px] font-medium hover:bg-surface-container-high cursor-pointer"
            >
              Duplicate
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadHtmlReceipt}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface text-[12px] font-medium hover:bg-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                download
              </span>
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                print
              </span>
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
