import React, { useMemo } from 'react';
import {
  CurrencyCode,
  InvoiceRecord,
  PaymentMethod,
  RegisterMode,
} from '../types/billing';
import { formatMoney } from '../utils/currency';

interface AnalyticsViewProps {
  invoices: InvoiceRecord[];
  currency: CurrencyCode;
  terminalId: string;
  onViewInvoice: (invoice: InvoiceRecord) => void;
}

const MODES: RegisterMode[] = ['Supermarket', 'Boutique', 'Cafe', 'Wholesale'];
const PAYMENTS: PaymentMethod[] = [
  'Card / POS',
  'QR Instant',
  'Cash',
  'Loyalty Pts',
];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  invoices,
  currency,
  terminalId,
  onViewInvoice,
}) => {
  const analytics = useMemo(() => {
    const settled = invoices.filter((i) => i.status === 'settled');
    const refunded = invoices.filter((i) => i.status === 'refunded');
    const grossSettled = settled.reduce((acc, i) => acc + i.totalAmount, 0);
    const refundTotal = Math.abs(
      refunded.reduce((acc, i) => acc + i.totalAmount, 0)
    );

    const byMode = MODES.map((mode) => {
      const modeInvoices = settled.filter((i) => i.registerMode === mode);
      const sum = modeInvoices.reduce((acc, i) => acc + i.totalAmount, 0);
      return { mode, count: modeInvoices.length, sum };
    });

    const maxModeSum = Math.max(...byMode.map((m) => m.sum), 1);

    const byPayment = PAYMENTS.map((method) => {
      const methodInvoices = settled.filter((i) => i.paymentMethod === method);
      const sum = methodInvoices.reduce((acc, i) => acc + i.totalAmount, 0);
      return { method, count: methodInvoices.length, sum };
    });

    const topMode = [...byMode].sort((a, b) => b.sum - a.sum)[0];

    const topInvoices = [...settled]
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5);

    return {
      settledCount: settled.length,
      grossSettled,
      refundTotal,
      refundRate:
        invoices.length > 0
          ? ((refunded.length / invoices.length) * 100).toFixed(1)
          : '0.0',
      byMode,
      maxModeSum,
      byPayment,
      topMode,
      topInvoices,
    };
  }, [invoices]);

  return (
    <div className="px-4 md:px-10 py-6 flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-primary">
            Ledger Insights
          </span>
          <span className="text-[11px] font-semibold text-on-surface-variant">
            /
          </span>
          <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            {terminalId}
          </span>
        </div>
        <h1 className="text-[28px] leading-[36px] tracking-[-0.02em] font-semibold text-on-surface">
          POS Revenue Analytics
        </h1>
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          Live breakdown across register modes, tender types, and top settled bills.
        </p>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2">
          <span className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            Active Ledger Settled
          </span>
          <span className="font-numeric text-[20px] font-semibold text-on-surface">
            {formatMoney(analytics.grossSettled, currency)}
          </span>
          <span className="text-[12px] text-on-surface-variant">
            Across {analytics.settledCount} settled receipts
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2">
          <span className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            Top Register Mode
          </span>
          <span className="text-[20px] font-semibold text-on-surface">
            {analytics.topMode?.mode ?? 'Wholesale'}
          </span>
          <span className="font-numeric text-[12px] text-primary font-medium">
            {formatMoney(analytics.topMode?.sum ?? 0, currency)}
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2">
          <span className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            Refund Volume
          </span>
          <span className="font-numeric text-[20px] font-semibold text-error">
            {formatMoney(analytics.refundTotal, currency)}
          </span>
          <span className="text-[12px] text-on-surface-variant">
            {analytics.refundRate}% of active ledger
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2">
          <span className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            Avg Settled Ticket
          </span>
          <span className="font-numeric text-[20px] font-semibold text-on-surface">
            {formatMoney(
              analytics.settledCount > 0
                ? analytics.grossSettled / analytics.settledCount
                : 0,
              currency
            )}
          </span>
          <span className="text-[12px] text-on-surface-variant">
            Computed from live entries
          </span>
        </div>
      </div>

      {/* Mode Breakdown & Payment Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-on-surface">
              Settled Revenue by Register Mode
            </h2>
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">
              4 Channels
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {analytics.byMode.map((row) => {
              const pct = Math.round((row.sum / analytics.maxModeSum) * 100);
              return (
                <div key={row.mode} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-on-surface">
                      {row.mode}{' '}
                      <span className="text-on-surface-variant font-normal">
                        ({row.count} bills)
                      </span>
                    </span>
                    <span className="font-numeric font-semibold text-on-surface">
                      {formatMoney(row.sum, currency)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-on-surface">
              Tender Method Distribution
            </h2>
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">
              Settled Only
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analytics.byPayment.map((pm) => {
              const share =
                analytics.grossSettled > 0
                  ? Math.round((pm.sum / analytics.grossSettled) * 100)
                  : 0;
              return (
                <div
                  key={pm.method}
                  className="p-3.5 rounded-xl bg-surface-container-low flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-on-surface">
                      {pm.method}
                    </span>
                    <span className="font-numeric text-[12px] font-semibold text-primary">
                      {share}%
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-numeric text-[15px] font-semibold text-on-surface">
                      {formatMoney(pm.sum, currency)}
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      {pm.count} txns
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Settled Invoices */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-surface-container-low flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-on-surface">
            Highest-Value Settled Receipts
          </h2>
          <span className="text-[12px] text-on-surface-variant">
            Click any row to inspect receipt
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-container-low">
                <th className="py-3 px-5 text-[11px] uppercase tracking-[0.06em] font-semibold text-on-surface-variant">
                  Invoice ID
                </th>
                <th className="py-3 px-4 text-[11px] uppercase tracking-[0.06em] font-semibold text-on-surface-variant">
                  Customer
                </th>
                <th className="py-3 px-4 text-[11px] uppercase tracking-[0.06em] font-semibold text-on-surface-variant">
                  Mode
                </th>
                <th className="py-3 px-4 text-[11px] uppercase tracking-[0.06em] font-semibold text-on-surface-variant">
                  Payment
                </th>
                <th className="py-3 px-5 text-[11px] uppercase tracking-[0.06em] font-semibold text-on-surface-variant text-right">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {analytics.topInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  onClick={() => onViewInvoice(inv)}
                  className="hover:bg-surface-container-low/60 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-5 font-numeric text-[13px] font-medium text-on-surface">
                    {inv.id}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] font-medium text-on-surface">
                    {inv.customerName}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] text-on-surface-variant">
                    {inv.registerMode}
                  </td>
                  <td className="py-3.5 px-4 text-[12px] text-on-surface">
                    {inv.paymentMethod}
                  </td>
                  <td className="py-3.5 px-5 font-numeric text-[13px] font-semibold text-on-surface text-right">
                    {formatMoney(inv.totalAmount, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
