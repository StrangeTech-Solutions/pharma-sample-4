import React from 'react';
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  FileBadge2,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  Store,
} from 'lucide-react';
import { DemoState, Language } from '../types';
import { formatDateReadable } from '../data/translations';
import { QrCodeBox } from './QrCodeBox';

interface QrPosterViewProps {
  data: DemoState;
  lang: Language;
}

export const QrPosterView: React.FC<QrPosterViewProps> = ({ data, lang }) => {
  const { store, pharmacist, medicines } = data;
  const isHospital = store.storeType === 'hospital';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar (hidden when printing) */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Printable Counter QR Compliance Standee (A4)
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            Print & laminate this poster for the billing counter so customers and Drug Inspectors can scan immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF Poster
        </button>
      </div>

      {/* Actual A4 Poster Card */}
      <div className="print-only-poster mx-auto max-w-[740px] overflow-hidden rounded-3xl border-[3px] border-teal-700 bg-white shadow-lg">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-teal-900 via-teal-700 to-emerald-700 px-8 py-7 text-center text-white">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-bold uppercase tracking-wider ring-1 ring-white/30">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            UP FSDA Public Transparency Notice • {store.circularRef}
          </div>
          <div className="flex items-center justify-center gap-3">
            {isHospital ? (
              <Building2 className="h-8 w-8 text-emerald-200" />
            ) : (
              <Store className="h-8 w-8 text-emerald-200" />
            )}
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {store.storeName}
            </h1>
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-teal-50">
            <MapPin className="h-4 w-4 text-emerald-300" />
            {store.address}, {store.district}, {store.state} – {store.pinCode}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-amber-300 px-3 py-0.5 text-xs font-extrabold text-slate-900">
              {isHospital ? 'HOSPITAL / IN-PATIENT PHARMACY' : 'LICENSED RETAIL MEDICAL STORE'}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-6 px-8 py-8">
          {/* QR Centerpiece */}
          <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 p-6 text-center">
            <div className="mb-3 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-teal-900">
              <Smartphone className="h-4 w-4 text-teal-700" />
              Scan QR Code for Live Drug Licence, Pharmacist & Stock
            </div>
            <div className="mb-2 text-xs font-semibold text-teal-800">
              ड्रग लाइसेंस, फार्मासिस्ट और दवाओं का साप्ताहिक स्टॉक देखने के लिए QR स्कैन करें
            </div>
            <div className="my-3">
              <QrCodeBox
                value={store.websiteUrl}
                size={215}
                fileName={`${store.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-counter-qr.png`}
              />
            </div>
            <div className="mt-1 rounded-xl border border-teal-200 bg-white px-4 py-2 font-mono text-sm font-bold text-teal-900">
              {store.websiteUrl}
            </div>
            <p className="mt-2 text-xs font-medium text-slate-600">
              Public Access • No Login Required • {isHospital ? 'Includes PTR & PTC Price List' : 'Weekly Stock Availability Updated'}
            </p>
          </div>

          {/* Side-by-side Mandatory Info */}
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Licence Box */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                <FileBadge2 className="h-4 w-4" />
                Drug Licence Details
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Holder:</span>
                  <span className="text-right font-bold text-slate-900">{store.licenceHolderName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Form 20:</span>
                  <span className="font-mono text-xs font-bold text-slate-900">{store.form20Number}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Form 21:</span>
                  <span className="font-mono text-xs font-bold text-slate-900">{store.form21Number}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Valid Till:</span>
                  <span className="font-semibold text-slate-800">{store.licenceValidTill}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Contact:</span>
                  <span className="font-semibold text-slate-800">{store.phone}</span>
                </div>
              </div>
            </div>

            {/* Pharmacist Box */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-teal-200 bg-white">
                {pharmacist.photoDataUrl && (
                  <img
                    src={pharmacist.photoDataUrl}
                    alt={pharmacist.fullName}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Registered Pharmacist
                </div>
                <div className="text-base font-extrabold text-slate-900">{pharmacist.fullName}</div>
                <div className="text-xs font-medium text-slate-600">{pharmacist.qualification}</div>
                <div className="rounded bg-white px-2 py-1 font-mono text-xs font-bold text-teal-900 ring-1 ring-slate-200">
                  {pharmacist.registrationNumber}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Verification Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 px-5 py-3 text-xs text-slate-100">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CalendarClock className="h-4 w-4 text-emerald-400" />
              Last Stock Updated: {formatDateReadable(store.lastStockUpdated, lang)} ({medicines.length} items)
            </span>
            <span className="text-slate-300">
              {isHospital
                ? 'PTR & PTC Disclosed Online'
                : 'Weekly Updated Online • Display Prominently at Billing Counter'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
