import React, { useEffect, useState } from 'react';
import {
  BadgeIndianRupee,
  Globe,
  LayoutDashboard,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Store,
} from 'lucide-react';
import {
  AppView,
  DemoState,
  Language,
  MedicineItem,
  PharmacistProfile,
  ServicePlan,
  StoreProfile,
} from './types';
import { INITIAL_DEMO_STATE } from './data/demoData';
import { TEXT } from './data/translations';
import { PublicStoreView } from './components/PublicStoreView';
import { OwnerPortalView } from './components/OwnerPortalView';
import { QrPosterView } from './components/QrPosterView';
import { PlansServiceView } from './components/PlansServiceView';

const STORAGE_KEY = 'medverify_up_demo_v1';

function loadInitialState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed?.store && parsed?.pharmacist && Array.isArray(parsed?.medicines)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_DEMO_STATE;
}

export function App() {
  const [data, setData] = useState<DemoState>(loadInitialState);
  const [view, setView] = useState<AppView>('public');
  const [lang, setLang] = useState<Language>('en');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const t = TEXT[lang];

  const updateStore = (patch: Partial<StoreProfile>) => {
    setData((prev) => ({
      ...prev,
      store: { ...prev.store, ...patch },
    }));
  };

  const updatePharmacist = (patch: Partial<PharmacistProfile>) => {
    setData((prev) => ({
      ...prev,
      pharmacist: { ...prev.pharmacist, ...patch },
    }));
  };

  const replaceStock = (items: MedicineItem[], source: 'excel' | 'sample', note: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      store: { ...prev.store, lastStockUpdated: now },
      medicines: items,
      updateLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          source,
          updatedBy:
            prev.store.servicePlan === 'managed'
              ? 'Service Team (Managed Add-on)'
              : 'Store Owner (Self-Service)',
          mode: 'replace' as const,
          itemsCount: items.length,
          note,
        },
        ...prev.updateLogs,
      ].slice(0, 20),
    }));
  };

  const mergeStock = (items: MedicineItem[], source: 'excel' | 'sample', note: string) => {
    const now = new Date().toISOString();
    setData((prev) => {
      const map = new Map<string, MedicineItem>();
      prev.medicines.forEach((m) => map.set(m.medicineName.toLowerCase().trim(), m));
      items.forEach((m) => map.set(m.medicineName.toLowerCase().trim(), m));
      const merged = Array.from(map.values());
      return {
        ...prev,
        store: { ...prev.store, lastStockUpdated: now },
        medicines: merged,
        updateLogs: [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            source,
            updatedBy:
              prev.store.servicePlan === 'managed'
                ? 'Service Team (Managed Add-on)'
                : 'Store Owner (Self-Service)',
            mode: 'merge' as const,
            itemsCount: items.length,
            note,
          },
          ...prev.updateLogs,
        ].slice(0, 20),
      };
    });
  };

  const addMedicine = (item: MedicineItem) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      store: { ...prev.store, lastStockUpdated: now },
      medicines: [item, ...prev.medicines],
      updateLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          source: 'manual' as const,
          updatedBy: 'Store Owner (Self-Service)',
          itemsCount: 1,
          note: `Manually added "${item.medicineName}".`,
        },
        ...prev.updateLogs,
      ].slice(0, 20),
    }));
  };

  const updateMedicine = (id: string, patch: Partial<MedicineItem>) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      store: { ...prev.store, lastStockUpdated: now },
      medicines: prev.medicines.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteMedicine = (id: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      store: { ...prev.store, lastStockUpdated: now },
      medicines: prev.medicines.filter((m) => m.id !== id),
    }));
  };

  const registerNewStore = (store: StoreProfile, pharmacist: PharmacistProfile) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      store,
      pharmacist,
      updateLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          source: 'profile' as const,
          updatedBy: 'New Store Registration',
          itemsCount: prev.medicines.length,
          note: `Registered new store "${store.storeName}" (${store.storeType === 'hospital' ? 'Hospital Pharmacy' : 'Retail Medical Store'}).`,
        },
        ...prev.updateLogs,
      ],
    }));
  };

  const handleSelectPlan = (plan: ServicePlan) => {
    updateStore({ servicePlan: plan });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData(INITIAL_DEMO_STATE);
    setView('public');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Top Header (hidden during print) */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Brand */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setView('public')}
                className="flex items-center gap-2.5 text-left"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="shrink-0">
                  <div className="flex items-center gap-1.5 whitespace-nowrap">
                    <span className="text-base font-extrabold tracking-tight text-slate-900">
                      MedVerify UP
                    </span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                      {t.demoBadge}
                    </span>
                  </div>
                  <div className="whitespace-nowrap text-[11px] font-medium text-slate-500">
                    {t.brandSub}
                  </div>
                </div>
              </button>

              {/* Mobile utility buttons */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700"
                >
                  <Globe className="h-3.5 w-3.5 text-teal-700" />
                  {lang === 'en' ? 'हिंदी' : 'EN'}
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                  title={t.resetDemo}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Primary Navigation */}
            <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 lg:flex-nowrap">
              {(
                [
                  ['public', Store, t.navPublic],
                  ['portal', LayoutDashboard, t.navPortal],
                  ['poster', QrCode, t.navPoster],
                  ['plans', BadgeIndianRupee, t.navPlans],
                ] as const
              ).map(([id, Icon, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold transition xl:px-3 xl:text-[13px] ${
                    view === id
                      ? 'bg-white text-teal-800 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 xl:h-4 xl:w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            {/* Desktop utility buttons */}
            <div className="hidden items-center gap-2 lg:flex">
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <Globe className="h-3.5 w-3.5 text-teal-700" />
                {lang === 'en' ? 'हिंदी' : 'English'}
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                title="Reset all demo changes back to default"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetDemo}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {view === 'public' && (
          <PublicStoreView
            data={data}
            lang={lang}
            onOpenPoster={() => setView('poster')}
            onOpenPortal={() => setView('portal')}
            onToggleStoreType={(storeType) => updateStore({ storeType })}
          />
        )}
        {view === 'portal' && (
          <OwnerPortalView
            data={data}
            onUpdateStore={updateStore}
            onUpdatePharmacist={updatePharmacist}
            onReplaceStock={replaceStock}
            onMergeStock={mergeStock}
            onAddMedicine={addMedicine}
            onUpdateMedicine={updateMedicine}
            onDeleteMedicine={deleteMedicine}
            onRegisterNewStore={registerNewStore}
            onOpenPublic={() => setView('public')}
            onOpenPoster={() => setView('poster')}
          />
        )}
        {view === 'poster' && <QrPosterView data={data} lang={lang} />}
        {view === 'plans' && (
          <PlansServiceView
            data={data}
            onSelectPlan={handleSelectPlan}
            onOpenPortal={() => setView('portal')}
          />
        )}
      </main>

      {/* Footer (hidden during print) */}
      <footer className="no-print mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <strong className="text-slate-700">MedVerify UP — Interactive Demo Template</strong>{' '}
            • Aligned with published reports of UP FSDA Circular{' '}
            <span className="font-mono font-semibold text-slate-700">
              {data.store.circularRef}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://fsdaup.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-teal-700 hover:underline"
            >
              Official UP FSDA Portal ↗
            </a>
            <span>Demo data only — verify with your District Drug Inspector.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
