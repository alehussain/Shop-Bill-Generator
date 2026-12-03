import { useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { BillGeneratorView } from './components/BillGeneratorView';
import { InvoiceReceiptModal } from './components/InvoiceReceiptModal';
import { SavedInvoicesView } from './components/SavedInvoicesView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TemplatesView } from './components/TemplatesView';
import { TopHeader } from './components/TopHeader';
import {
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_TEMPLATES,
} from './data/seedData';
import {
  CurrencyCode,
  InvoiceRecord,
  InvoiceStatus,
  NavView,
  NotificationItem,
  ReceiptTemplate,
  RegisterMode,
  StoreSettings,
} from './types/billing';

const STORAGE_KEY_INVOICES = 'billpulse_invoices_v1';
const STORAGE_KEY_SETTINGS = 'billpulse_settings_v1';
const STORAGE_KEY_TEMPLATES = 'billpulse_templates_v1';

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('saved-invoices');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INVOICES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial seed data
    }
    return INITIAL_INVOICES;
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) return { ...INITIAL_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // Fallback
    }
    return INITIAL_SETTINGS;
  });

  const [templates, setTemplates] = useState<ReceiptTemplate[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TEMPLATES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_TEMPLATES;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const [modalState, setModalState] = useState<{
    invoice: InvoiceRecord | null;
    autoPrint: boolean;
  }>({ invoice: null, autoPrint: false });

  const [duplicateSeed, setDuplicateSeed] = useState<InvoiceRecord | null>(
    null
  );
  const [preferredMode, setPreferredMode] = useState<RegisterMode | undefined>(
    undefined
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(invoices));
    } catch {
      // Ignore storage quota errors
    }
  }, [invoices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
    } catch {
      // Ignore
    }
  }, [templates]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const nextInvoiceNumber = useMemo(() => {
    const nums = invoices.map((inv) => {
      const match = inv.id.match(/(\d+)$/);
      return match ? parseInt(match[1], 10) : 8800;
    });
    return Math.max(...nums, 8841) + 1;
  }, [invoices]);

  const activeInvoiceId = invoices[0]?.id ?? '#BP-2024-8841';

  const handleChangeCurrency = (code: CurrencyCode) => {
    setSettings((prev) => ({ ...prev, currency: code }));
    showToast(`Display currency switched to ${code}`);
  };

  const handleCreateInvoice = (
    invoice: InvoiceRecord,
    openReceipt?: boolean
  ) => {
    setInvoices((prev) => [invoice, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `New ${invoice.status.toUpperCase()} Bill ${invoice.id}`,
        detail: `${invoice.customerName} · ${invoice.registerMode}`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    setActiveView('saved-invoices');
    showToast(`Saved ${invoice.id} to Ledger Archive`);
    if (openReceipt) {
      setModalState({ invoice, autoPrint: true });
    }
  };

  const handleUpdateStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        const updatedAmount =
          status === 'refunded' && inv.totalAmount > 0
            ? -Math.abs(inv.totalAmount)
            : inv.totalAmount;
        return { ...inv, status, totalAmount: updatedAmount };
      })
    );
    setModalState((prev) =>
      prev.invoice && prev.invoice.id === id
        ? {
            ...prev,
            invoice: {
              ...prev.invoice,
              status,
              totalAmount:
                status === 'refunded' && prev.invoice.totalAmount > 0
                  ? -Math.abs(prev.invoice.totalAmount)
                  : prev.invoice.totalAmount,
            },
          }
        : prev
    );
    showToast(`Updated ${id} status to ${status}`);
  };

  const handleBulkUpdateStatus = (ids: string[], status: InvoiceStatus) => {
    const idSet = new Set(ids);
    setInvoices((prev) =>
      prev.map((inv) => (idSet.has(inv.id) ? { ...inv, status } : inv))
    );
    showToast(
      `Marked ${ids.length} invoice${ids.length === 1 ? '' : 's'} as ${status}`
    );
  };

  const handleDuplicateInvoice = (invoice: InvoiceRecord) => {
    setModalState({ invoice: null, autoPrint: false });
    setDuplicateSeed(invoice);
    setActiveView('bill-generator');
    showToast(`Loaded ${invoice.id} into Bill Generator`);
  };

  const handleUpdateTemplate = (updated: ReceiptTemplate) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
  };

  const handleResetLedger = () => {
    setInvoices(INITIAL_INVOICES);
    setSettings(INITIAL_SETTINGS);
    setTemplates(INITIAL_TEMPLATES);
    setNotifications(INITIAL_NOTIFICATIONS);
    showToast('Restored sample BillPulse ledger');
  };

  const activeModalTemplate = modalState.invoice
    ? templates.find((t) => t.mode === modalState.invoice?.registerMode)
    : undefined;

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        terminalId={settings.terminalId}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="md:pl-56 min-h-screen flex flex-col">
        <TopHeader
          activeInvoiceId={activeInvoiceId}
          currency={settings.currency}
          onChangeCurrency={handleChangeCurrency}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onNavigate={setActiveView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          terminalId={settings.terminalId}
          branchName={settings.branchName}
        />

        <main className="relative pt-14 flex-1 bg-surface no-print">
          {activeView === 'saved-invoices' && (
            <SavedInvoicesView
              invoices={invoices}
              currency={settings.currency}
              terminalId={settings.terminalId}
              onNewBill={() => {
                setPreferredMode(undefined);
                setActiveView('bill-generator');
              }}
              onViewInvoice={(inv, autoPrint = false) =>
                setModalState({ invoice: inv, autoPrint })
              }
              onDuplicateInvoice={handleDuplicateInvoice}
              onBulkUpdateStatus={handleBulkUpdateStatus}
              onToast={showToast}
            />
          )}

          {activeView === 'bill-generator' && (
            <BillGeneratorView
              currency={settings.currency}
              settings={settings}
              nextInvoiceNumber={nextInvoiceNumber}
              duplicateSeed={duplicateSeed}
              preferredMode={preferredMode}
              onClearDuplicateSeed={() => setDuplicateSeed(null)}
              onCreateInvoice={handleCreateInvoice}
              onCancelToArchive={() => setActiveView('saved-invoices')}
            />
          )}

          {activeView === 'templates' && (
            <TemplatesView
              templates={templates}
              currency={settings.currency}
              settings={settings}
              onUpdateTemplate={handleUpdateTemplate}
              onUseTemplateInGenerator={(mode) => {
                setPreferredMode(mode);
                setActiveView('bill-generator');
              }}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              invoices={invoices}
              currency={settings.currency}
              terminalId={settings.terminalId}
              onViewInvoice={(inv) =>
                setModalState({ invoice: inv, autoPrint: false })
              }
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={settings}
              invoices={invoices}
              onSaveSettings={setSettings}
              onResetLedger={handleResetLedger}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      <InvoiceReceiptModal
        invoice={modalState.invoice}
        currency={settings.currency}
        settings={settings}
        template={activeModalTemplate}
        autoPrint={modalState.autoPrint}
        onClose={() => setModalState({ invoice: null, autoPrint: false })}
        onUpdateStatus={handleUpdateStatus}
        onDuplicate={handleDuplicateInvoice}
        onToast={showToast}
      />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface shadow-lg text-[13px] font-medium flex items-center gap-2 no-print">
          <span className="material-symbols-outlined text-[18px] text-inverse-primary">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
