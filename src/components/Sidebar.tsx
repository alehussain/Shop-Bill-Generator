import React from 'react';
import { NavView } from '../types/billing';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  terminalId: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: string }[] = [
  { id: 'bill-generator', label: 'Bill Generator', icon: 'point_of_sale' },
  { id: 'templates', label: 'Templates', icon: 'description' },
  { id: 'saved-invoices', label: 'Saved Invoices', icon: 'folder_open' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  terminalId,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: NavView) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-on-surface/30 backdrop-blur-xs z-40 md:hidden no-print"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-56 bg-surface-container-low z-50 flex flex-col justify-between py-4 px-2 transition-transform duration-200 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="px-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleSelect('saved-invoices')}
              className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-primary text-[18px]">
                  receipt_long
                </span>
              </div>
              <span className="text-[18px] leading-[24px] font-semibold text-on-surface tracking-tight whitespace-nowrap">
                BillPulse
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden p-1 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
              aria-label="Close menu"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-2 px-2 py-2 rounded-lg text-[14px] leading-[20px] transition-colors w-full text-left whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container font-bold'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-normal'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-2">
          <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed">
            <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
            <span className="text-[11px] leading-[14px] tracking-[0.06em] font-semibold uppercase whitespace-nowrap">
              {terminalId} Online
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
