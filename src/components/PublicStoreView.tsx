import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileBadge2,
  FileSpreadsheet,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Printer,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  UserCheck,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { DemoState, Language, StockStatus } from '../types';
import {
  formatCurrency,
  formatDateReadable,
  formatRelativeDays,
  getDaysSince,
  TEXT,
} from '../data/translations';
import { exportStockToCsv } from '../utils/excel';
import { QrCodeBox } from './QrCodeBox';

interface PublicStoreViewProps {
  data: DemoState;
  lang: Language;
  onOpenPoster: () => void;
  onOpenPortal: () => void;
  onToggleStoreType: (type: 'retail' | 'hospital') => void;
}

export const PublicStoreView: React.FC<PublicStoreViewProps> = ({
  data,
  lang,
  onOpenPoster,
  onOpenPortal,
  onToggleStoreType,
}) => {
  const t = TEXT[lang];
  const { store, pharmacist, medicines } = data;
  const isHospital = store.storeType === 'hospital';

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StockStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const daysSinceUpdate = getDaysSince(store.lastStockUpdated);
  const freshness =
    daysSinceUpdate <= 6 ? 'fresh' : daysSinceUpdate === 7 ? 'due' : 'overdue';

  const categories = useMemo(() => {
    const set = new Set(medicines.map((m) => m.category).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [medicines]);

  const counts = useMemo(() => {
    return {
      all: medicines.length,
      available: medicines.filter((m) => m.status === 'available').length,
      low: medicines.filter((m) => m.status === 'low').length,
      out: medicines.filter((m) => m.status === 'out').length,
    };
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.medicineName.toLowerCase().includes(q) ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.batchNumber.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [medicines, query, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMedicines.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMedicines = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredMedicines.slice(start, start + pageSize);
  }, [filteredMedicines, safePage, pageSize]);

  const copyText = (value: string, key: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* HERO / STORE HEADER */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 px-5 py-6 text-white sm:px-8 sm:py-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                {isHospital ? (
                  <Building2 className="h-8 w-8 text-white" />
                ) : (
                  <Store className="h-8 w-8 text-white" />
                )}
              </div>
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-50 ring-1 ring-white/25">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                    {t.verifiedBadge}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-100 ring-1 ring-amber-300/30">
                    {t.circularLabel}: {store.circularRef}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-emerald-300/30">
                    {isHospital ? t.hospitalMode : t.retailMode}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {store.storeName}
                </h1>
                <p className="mt-1 text-sm text-teal-100">{store.tagline}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-teal-50/95 sm:text-sm">
                  <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>
                    {store.address}, {store.district}, {store.state} – {store.pinCode}
                  </span>
                </p>
              </div>
            </div>

            {/* Freshness / Weekly Update Pill */}
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <div
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-sm ring-1 ${
                  freshness === 'fresh'
                    ? 'bg-emerald-500/20 text-emerald-50 ring-emerald-300/40'
                    : freshness === 'due'
                    ? 'bg-amber-500/20 text-amber-50 ring-amber-300/40'
                    : 'bg-rose-500/25 text-rose-50 ring-rose-300/40'
                }`}
              >
                <CalendarClock className="h-4 w-4" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider opacity-85">
                    {t.lastUpdated}
                  </div>
                  <div className="text-sm font-bold">
                    {formatDateReadable(store.lastStockUpdated, lang)} ({formatRelativeDays(store.lastStockUpdated, lang)})
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onToggleStoreType(isHospital ? 'retail' : 'hospital')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-teal-800 shadow-sm transition hover:bg-teal-50"
                >
                  {isHospital ? <Store className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
                  {isHospital ? 'Switch to Retail Mode' : 'Preview Hospital PTR/PTC Mode'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Action & Public Access Strip */}
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.noLoginNote}
            </span>
            <span className="hidden text-slate-300 sm:inline">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {store.openingHours}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`tel:${store.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Phone className="h-3.5 w-3.5 text-teal-600" />
              {t.callStore}
            </a>
            <a
              href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                `Hello ${store.storeName}, I checked your medicine stock online.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {t.whatsapp}
            </a>
            <a
              href={store.mapLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              {t.directions}
            </a>
          </div>
        </div>
      </section>

      {/* MANDATORY IDENTITY SECTION: LICENCE + PHARMACIST + QR */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Drug Licence Details */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <FileBadge2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{t.storeDetailsTitle}</h2>
                <p className="text-[11px] font-medium text-teal-700">Mandatory UP FSDA Disclosure</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
              Active
            </span>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{t.licenceHolder}</dt>
              <dd className="text-right font-semibold text-slate-900">{store.licenceHolderName}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{t.form20}</dt>
              <dd className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900 sm:text-sm">
                <span>{store.form20Number}</span>
                <button
                  type="button"
                  onClick={() => copyText(store.form20Number, 'f20')}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                  title="Copy Form 20"
                >
                  {copiedKey === 'f20' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{t.form21}</dt>
              <dd className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900 sm:text-sm">
                <span>{store.form21Number}</span>
                <button
                  type="button"
                  onClick={() => copyText(store.form21Number, 'f21')}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                  title="Copy Form 21"
                >
                  {copiedKey === 'f21' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{t.validTill}</dt>
              <dd className="font-semibold text-slate-800">{store.licenceValidTill}</dd>
            </div>
            <div className="flex flex-col gap-1 py-2.5">
              <dt className="text-slate-500">{t.premisesAddress}</dt>
              <dd className="font-medium text-slate-800">
                {store.address}, {store.district}, {store.state} – {store.pinCode}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 py-2.5">
              <dt className="text-xs text-slate-500">{t.issuingAuthority}</dt>
              <dd className="text-xs font-medium text-slate-700">{store.drugLicenceIssueAuthority}</dd>
            </div>
          </dl>
        </div>

        {/* Registered Pharmacist Card */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.pharmacistTitle}</h2>
              <p className="text-[11px] font-medium text-teal-700">{pharmacist.councilName}</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
            <div className="relative h-32 w-28 shrink-0 overflow-hidden rounded-xl border-2 border-teal-100 bg-teal-50 shadow-sm">
              {pharmacist.photoDataUrl ? (
                <img
                  src={pharmacist.photoDataUrl}
                  alt={pharmacist.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-teal-700">
                  <UserCheck className="h-10 w-10" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">{pharmacist.fullName}</h3>
                <p className="text-xs font-medium text-slate-600">{pharmacist.qualification}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {t.regNumber}
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-teal-800">
                  {pharmacist.registrationNumber}
                </div>
              </div>
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-700">{t.dutyHours}:</span> {pharmacist.dutyHours}
              </div>
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-700">{t.validTill}:</span> {pharmacist.validTill}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
              <BadgeCheck className="h-4 w-4 text-emerald-600" />
              {pharmacist.consentVerified ? t.consentBadge : 'Consent Pending'}
            </span>
            {pharmacist.consentVerified && (
              <span className="text-[11px] text-emerald-700">{pharmacist.consentDate}</span>
            )}
          </div>
        </div>

        {/* Counter QR Access Card */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm lg:col-span-3 sm:p-6">
          <div className="flex items-center gap-2 text-slate-900">
            <QrCode className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-bold">{t.scanQrTitle}</h2>
          </div>

          <div className="my-3">
            <QrCodeBox
              value={store.websiteUrl}
              size={146}
              showDownload
              fileName={`${store.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`}
            />
          </div>

          <div className="w-full space-y-2.5">
            <p className="text-[11px] leading-relaxed text-slate-500">{t.scanQrSub}</p>
            <div className="truncate rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-[10px] font-medium text-slate-700">
              {store.websiteUrl}
            </div>
            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Printer className="h-3.5 w-3.5" />
              {t.viewFullPoster}
            </button>
          </div>
        </div>
      </section>

      {/* HOSPITAL MODE NOTICE BANNER */}
      {isHospital && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-950 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="text-xs leading-relaxed sm:text-sm">
              <strong className="font-bold">Hospital / In-Patient Pharmacy Transparency Active:</strong>{' '}
              Displaying mandatory <strong>Manufacturer</strong>, <strong>Brand Name</strong>,{' '}
              <strong>Generic Salt</strong>, <strong>PTR (Price to Retailer / Buy Price)</strong>, and{' '}
              <strong>PTC (Price to Consumer / Sell Price)</strong> columns per UP FSDA Circular{' '}
              <span className="font-mono font-semibold">{store.circularRef}</span>.
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-amber-200/70 px-3 py-1 text-[11px] font-bold text-amber-900">
            PTR vs PTC Highlighted
          </span>
        </div>
      )}

      {/* MEDICINE STOCK LEDGER */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-teal-700" />
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  {t.stockSectionTitle}
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                {isHospital ? t.stockSectionSubHospital : t.stockSectionSubRetail}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportStockToCsv(filteredMedicines, store.storeName, isHospital)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-teal-700" />
                {t.exportCsv}
              </button>
              <button
                type="button"
                onClick={onOpenPortal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
                Owner: Upload Excel Stock
              </button>
            </div>
          </div>

          {/* Search + Filters */}
          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap rounded-xl bg-slate-100 p-1">
                {(
                  [
                    ['all', `${t.filterAll} (${counts.all})`],
                    ['available', `${t.filterAvailable} (${counts.available})`],
                    ['low', `${t.filterLow} (${counts.low})`],
                    ['out', `${t.filterOut} (${counts.out})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(key);
                      setCurrentPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      statusFilter === key
                        ? 'bg-white text-teal-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className={`w-full divide-y divide-slate-200 text-left text-sm ${isHospital ? 'min-w-[1040px]' : 'min-w-[820px]'}`}>
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5 sm:px-6">{t.colMedicine}</th>
                <th className="px-4 py-3.5">{t.colGeneric}</th>
                <th className="px-4 py-3.5">{t.colManufacturer}</th>
                <th className="px-4 py-3.5">{t.colBatchExp}</th>
                <th className="px-4 py-3.5 text-right">{t.colMrp}</th>
                {isHospital && (
                  <>
                    <th className="bg-amber-50/70 px-4 py-3.5 text-right text-amber-800">
                      {t.colPtr}
                    </th>
                    <th className="bg-teal-50/70 px-4 py-3.5 text-right text-teal-800">
                      {t.colPtc}
                    </th>
                    <th className="px-4 py-3.5 text-right">{t.colMargin}</th>
                  </>
                )}
                <th className="px-4 py-3.5 text-right">{t.colQty}</th>
                <th className="px-4 py-3.5 text-center sm:px-6">{t.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paginatedMedicines.length === 0 ? (
                <tr>
                  <td
                    colSpan={isHospital ? 10 : 7}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    No medicines found matching your search. Try clearing filters.
                  </td>
                </tr>
              ) : (
                paginatedMedicines.map((item) => {
                  const diff = item.ptc - item.ptr;
                  const pct = item.ptr > 0 ? Math.round((diff / item.ptr) * 100) : 0;
                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 sm:px-6">
                        <div className="font-bold text-slate-900">{item.medicineName}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="font-medium text-teal-700">{item.brandName}</span>
                          <span>•</span>
                          <span>{item.packSize}</span>
                          {item.schedule && item.schedule !== 'Non-Scheduled' && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              Sch {item.schedule}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="max-w-[220px] px-4 py-3.5 text-xs font-medium text-slate-700">
                        {item.genericName}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{item.manufacturer}</td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs font-semibold text-slate-800">
                          {item.batchNumber}
                        </div>
                        <div className="text-[11px] text-slate-500">Exp: {item.expiryDate}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-700">
                        {formatCurrency(item.mrp)}
                      </td>
                      {isHospital && (
                        <>
                          <td className="bg-amber-50/40 px-4 py-3.5 text-right font-mono text-xs font-bold text-amber-900">
                            {formatCurrency(item.ptr)}
                          </td>
                          <td className="bg-teal-50/40 px-4 py-3.5 text-right font-mono text-xs font-bold text-teal-900">
                            {formatCurrency(item.ptc)}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <span
                              className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                pct > 80
                                  ? 'bg-rose-50 text-rose-700'
                                  : pct > 35
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              +{formatCurrency(diff)} ({pct}%)
                            </span>
                          </td>
                        </>
                      )}
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-slate-900">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3.5 text-center sm:px-6">
                        {item.status === 'available' && (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            {t.statusAvailable}
                          </span>
                        )}
                        {item.status === 'low' && (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200/70">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            {t.statusLow}
                          </span>
                        )}
                        {item.status === 'out' && (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200/70">
                            <XCircle className="h-3 w-3 shrink-0" />
                            {t.statusOut}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {filteredMedicines.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 bg-white px-5 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-bold text-slate-800"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="ml-1 text-slate-500">
                Showing <strong>{(safePage - 1) * pageSize + 1}</strong>–
                <strong>{Math.min(safePage * pageSize, filteredMedicines.length)}</strong> of{' '}
                <strong>{filteredMedicines.length}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>
              <span className="font-semibold text-slate-700">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            Showing <strong>{filteredMedicines.length}</strong> of <strong>{medicines.length}</strong>{' '}
            listed medicines • {t.noSellingNote}
          </span>
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
          >
            <Info className="h-3.5 w-3.5" />
            {t.privacyTitle}
          </button>
        </div>
      </section>

      {/* Privacy & Compliance Disclaimer Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-6 w-6 text-teal-700" />
                <h3 className="text-lg font-bold text-slate-900">{t.privacyTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">{t.privacyBody}</p>
            <ul className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>Only licensed premises, Form 20/21, appointed pharmacist (with consent), and stock inventory are displayed.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>Official UP FSDA Portal: https://fsdaup.gov.in/</span>
              </li>
            </ul>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
