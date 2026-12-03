import React, { useState } from 'react';
import {
  CurrencyCode,
  ReceiptTemplate,
  RegisterMode,
  StoreSettings,
} from '../types/billing';
import { formatMoney } from '../utils/currency';

interface TemplatesViewProps {
  templates: ReceiptTemplate[];
  currency: CurrencyCode;
  settings: StoreSettings;
  onUpdateTemplate: (updated: ReceiptTemplate) => void;
  onUseTemplateInGenerator: (mode: RegisterMode) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  currency,
  settings,
  onUpdateTemplate,
  onUseTemplateInGenerator,
}) => {
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? '');

  const activeTemplate =
    templates.find((t) => t.id === selectedId) ?? templates[0];

  if (!activeTemplate) return null;

  const toggleField = (
    field:
      | 'showLogo'
      | 'showTaxBreakdown'
      | 'showQrPayment'
      | 'showLoyaltyBanner'
  ) => {
    onUpdateTemplate({
      ...activeTemplate,
      [field]: !activeTemplate[field],
    });
  };

  return (
    <div className="px-4 md:px-10 py-6 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-primary">
              Format Studio
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant">
              /
            </span>
            <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              {settings.terminalId}
            </span>
          </div>
          <h1 className="text-[28px] leading-[36px] tracking-[-0.02em] font-semibold text-on-surface">
            Receipt &amp; Invoice Templates
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Customize thermal and A4 print layouts for each register mode.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onUseTemplateInGenerator(activeTemplate.mode)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary shadow-sm hover:bg-primary-container text-[14px] font-semibold whitespace-nowrap cursor-pointer self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">
            point_of_sale
          </span>
          <span>Use in Bill Generator</span>
        </button>
      </div>

      {/* Template Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {templates.map((tpl) => {
          const isSelected = tpl.id === activeTemplate.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setSelectedId(tpl.id)}
              className={`p-4 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-surface-container-lowest ring-2 ring-primary shadow-sm'
                  : 'bg-surface-container-lowest hover:bg-surface-container-low shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] tracking-[0.06em] font-semibold uppercase text-primary">
                  {tpl.mode}
                </span>
                <span className="font-numeric text-[11px] text-on-surface-variant">
                  {tpl.paperFormat}
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-on-surface">
                  {tpl.name}
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-1 line-clamp-2">
                  {tpl.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Editor + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <h2 className="text-[16px] font-semibold text-on-surface">
            Layout Controls · {activeTemplate.name}
          </h2>

          <div className="flex flex-col divide-y divide-surface-container-low">
            {[
              {
                key: 'showLogo' as const,
                label: 'Store Header & Brand Mark',
                desc: 'Displays BillPulse store identity and branch address',
              },
              {
                key: 'showTaxBreakdown' as const,
                label: 'Itemized Tax Breakdown',
                desc: 'Includes subtotal, tax %, and NTN registration',
              },
              {
                key: 'showQrPayment' as const,
                label: 'Instant QR Verification Block',
                desc: 'Embeds scannable digital receipt reference',
              },
              {
                key: 'showLoyaltyBanner' as const,
                label: 'Customer Loyalty Summary',
                desc: 'Prints tier points earned on eligible bills',
              },
            ].map((opt) => (
              <label
                key={opt.key}
                className="py-3 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p className="text-[13px] font-medium text-on-surface">
                    {opt.label}
                  </p>
                  <p className="text-[12px] text-on-surface-variant">
                    {opt.desc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={activeTemplate[opt.key]}
                  onChange={() => toggleField(opt.key)}
                  className="w-4 h-4 accent-primary cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
              Receipt Footer Message
            </label>
            <textarea
              rows={3}
              value={activeTemplate.footerMessage}
              onChange={(e) =>
                onUpdateTemplate({
                  ...activeTemplate,
                  footerMessage: e.target.value,
                })
              }
              className="w-full p-3 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Live Paper Preview */}
        <div className="lg:col-span-7 bg-surface-container-low rounded-xl p-6 flex justify-center">
          <div
            className={`bg-surface-container-lowest rounded-xl shadow-sm p-6 flex flex-col gap-4 w-full ${
              activeTemplate.paperFormat.includes('mm')
                ? 'max-w-sm font-numeric'
                : 'max-w-xl'
            }`}
          >
            {activeTemplate.showLogo && (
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

            <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
              <span>Invoice #BP-2024-8841</span>
              <span>{activeTemplate.mode}</span>
            </div>

            <div className="border-y border-dashed border-outline-variant py-3 flex flex-col gap-2 text-[13px]">
              <div className="flex justify-between">
                <span>2x Organic Arabica Roast</span>
                <span className="font-numeric">
                  {formatMoney(77.0, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>3x Artisanal Sourdough Loaf</span>
                <span className="font-numeric">
                  {formatMoney(36.6, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>1x Cold-Pressed Olive Oil</span>
                <span className="font-numeric">
                  {formatMoney(31.08, currency)}
                </span>
              </div>
            </div>

            {activeTemplate.showTaxBreakdown && (
              <div className="flex flex-col gap-1 text-[12px] text-on-surface-variant">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-numeric">
                    {formatMoney(144.68, currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Sales Tax ({settings.defaultTaxRate}%)</span>
                  <span className="font-numeric">
                    {formatMoney(0, currency)}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-[16px] font-bold text-on-surface pt-1">
              <span>TOTAL</span>
              <span className="font-numeric">
                {formatMoney(144.68, currency)}
              </span>
            </div>

            {activeTemplate.showLoyaltyBanner && (
              <div className="rounded-lg bg-tertiary-fixed/50 px-3 py-2 text-center text-[11px] font-semibold text-on-tertiary-fixed">
                GOLD MEMBER · +145 PTS EARNED THIS VISIT
              </div>
            )}

            {activeTemplate.showQrPayment && (
              <div className="flex items-center justify-center py-2">
                <div className="w-16 h-16 rounded-lg bg-surface-container-low border border-outline-variant/50 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[36px] text-on-surface">
                    qr_code_2
                  </span>
                </div>
              </div>
            )}

            <p className="text-center text-[11px] text-on-surface-variant pt-2 border-t border-dashed border-outline-variant">
              {activeTemplate.footerMessage}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
