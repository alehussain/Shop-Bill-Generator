import React, { useEffect, useRef, useState } from 'react';
import { CURRENCIES } from '../utils/currency';
import { CurrencyCode, NavView, NotificationItem } from '../types/billing';

interface TopHeaderProps {
  activeInvoiceId: string;
  currency: CurrencyCode;
  onChangeCurrency: (code: CurrencyCode) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (view: NavView) => void;
  onOpenMobileMenu: () => void;
  terminalId: string;
  branchName: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeInvoiceId,
  currency,
  onChangeCurrency,
  notifications,
  onMarkAllRead,
  onNavigate,
  onOpenMobileMenu,
  terminalId,
  branchName,
}) => {
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 md:left-56 right-0 h-14 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 px-4 md:px-10 flex items-center justify-between no-print"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="md:hidden p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('saved-invoices')}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer"
          title="Active Invoice Reference"
        >
          <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase text-on-surface-variant">
            Invoice
          </span>
          <span className="font-numeric text-[12px] leading-[16px] font-medium text-on-surface">
            {activeInvoiceId}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {/* Currency Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setCurrencyOpen((v) => !v);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface transition-colors cursor-pointer"
          >
            <span className="font-numeric text-[12px] leading-[16px] font-medium whitespace-nowrap">
              {CURRENCIES[currency].label}
            </span>
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
              expand_more
            </span>
          </button>

          {currencyOpen && (
            <div className="absolute right-0 mt-2 w-36 rounded-xl bg-surface-container-lowest shadow-lg border border-outline-variant/40 py-1 z-50">
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onChangeCurrency(code);
                    setCurrencyOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-[13px] flex items-center justify-between hover:bg-surface-container-low transition-colors cursor-pointer ${
                    currency === code ? 'font-semibold text-primary' : 'text-on-surface'
                  }`}
                >
                  <span className="font-numeric">{CURRENCIES[code].label}</span>
                  {currency === code && (
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      check
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setCurrencyOpen(false);
              setProfileOpen(false);
            }}
            className="relative p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-surface-container-lowest shadow-lg border border-outline-variant/40 overflow-hidden z-50">
              <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-on-surface">
                  Register Activity
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[12px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-surface-container-low max-h-72 overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`px-4 py-3 text-left ${
                      item.unread ? 'bg-surface/60' : 'bg-surface-container-lowest'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-on-surface">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-on-surface-variant shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setCurrencyOpen(false);
              setNotifOpen(false);
            }}
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer"
            aria-label="Operator profile"
          >
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-surface-container-lowest shadow-lg border border-outline-variant/40 overflow-hidden z-50">
              <div className="px-4 py-3 bg-surface-container-low">
                <p className="text-[13px] font-semibold text-on-surface">Shift Operator</p>
                <p className="text-[12px] text-on-surface-variant truncate">
                  {terminalId} · {branchName}
                </p>
              </div>
              <div className="p-1.5 flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('bill-generator');
                    setProfileOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-[13px] rounded-lg hover:bg-surface-container-low flex items-center gap-2 text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    point_of_sale
                  </span>
                  <span>Open POS Register</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-[13px] rounded-lg hover:bg-surface-container-low flex items-center gap-2 text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                    settings
                  </span>
                  <span>Terminal Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
