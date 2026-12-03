import React, { useState } from 'react';
import { CURRENCIES } from '../utils/currency';
import {
  CurrencyCode,
  InvoiceRecord,
  RegisterMode,
  StoreSettings,
} from '../types/billing';

interface SettingsViewProps {
  settings: StoreSettings;
  invoices: InvoiceRecord[];
  onSaveSettings: (updated: StoreSettings) => void;
  onResetLedger: () => void;
  onToast: (message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  invoices,
  onSaveSettings,
  onResetLedger,
  onToast,
}) => {
  const [form, setForm] = useState<StoreSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    onToast('Register & store settings saved');
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify({ settings: form, invoices }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'billpulse-ledger-backup.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast('Exported JSON ledger backup');
  };

  return (
    <div className="px-4 md:px-10 py-6 flex flex-col gap-6 max-w-4xl">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-primary">
            Configuration
          </span>
          <span className="text-[11px] font-semibold text-on-surface-variant">
            /
          </span>
          <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            {settings.terminalId}
          </span>
        </div>
        <h1 className="text-[28px] leading-[36px] tracking-[-0.02em] font-semibold text-on-surface">
          Terminal &amp; Store Settings
        </h1>
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          Configure POS terminal identity, currency defaults, tax rules, and ledger backups.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Store Name
            </label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="px-3 py-2 rounded-lg bg-surface-container-low text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Branch / Counter Label
            </label>
            <input
              type="text"
              value={form.branchName}
              onChange={(e) => setForm({ ...form, branchName: e.target.value })}
              className="px-3 py-2 rounded-lg bg-surface-container-low text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Terminal ID
            </label>
            <input
              type="text"
              value={form.terminalId}
              onChange={(e) =>
                setForm({ ...form, terminalId: e.target.value.toUpperCase() })
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low font-numeric text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Tax / NTN Registration
            </label>
            <input
              type="text"
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              className="px-3 py-2 rounded-lg bg-surface-container-low font-numeric text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Default Currency
            </label>
            <select
              value={form.currency}
              onChange={(e) =>
                setForm({ ...form, currency: e.target.value as CurrencyCode })
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low font-numeric text-[14px] text-on-surface focus:outline-none cursor-pointer"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Default Register Mode
            </label>
            <select
              value={form.defaultMode}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultMode: e.target.value as RegisterMode,
                })
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low text-[14px] text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="Supermarket">Supermarket</option>
              <option value="Boutique">Boutique</option>
              <option value="Cafe">Cafe</option>
              <option value="Wholesale">Wholesale</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Default Tax Rate (%)
            </label>
            <input
              type="number"
              min="0"
              max="50"
              step="0.5"
              value={form.defaultTaxRate}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultTaxRate: Math.max(0, Number(e.target.value)),
                })
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low font-numeric text-[14px] text-on-surface focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col divide-y divide-surface-container-low border-t border-surface-container-low pt-2">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-[14px] font-medium text-on-surface">
                Auto-open Receipt Preview on Settle
              </p>
              <p className="text-[12px] text-on-surface-variant">
                Immediately display printable receipt modal after settling a bill
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.autoPrintOnSettle}
              onChange={(e) =>
                setForm({ ...form, autoPrintOnSettle: e.target.checked })
              }
              className="w-4 h-4 accent-primary cursor-pointer"
            />
          </label>
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-[14px] font-medium text-on-surface">
                Register Batch Sync Reminders
              </p>
              <p className="text-[12px] text-on-surface-variant">
                Show pending B2B and draft settlement alerts in header activity
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.lowStockAlerts}
              onChange={(e) =>
                setForm({ ...form, lowStockAlerts: e.target.checked })
              }
              className="w-4 h-4 accent-primary cursor-pointer"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-surface-container-low">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[13px] font-medium transition-colors cursor-pointer"
            >
              Export JSON Backup
            </button>
            <button
              type="button"
              onClick={onResetLedger}
              className="px-3.5 py-2 rounded-lg bg-error-container text-on-error-container hover:opacity-90 text-[13px] font-medium transition-opacity cursor-pointer"
            >
              Reset Sample Ledger
            </button>
          </div>

          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
