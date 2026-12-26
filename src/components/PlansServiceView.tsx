import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileSpreadsheet,
  HelpCircle,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserCog,
  XCircle,
} from 'lucide-react';
import { DemoState, ServicePlan } from '../types';

interface PlansServiceViewProps {
  data: DemoState;
  onSelectPlan: (plan: ServicePlan) => void;
  onOpenPortal: () => void;
}

const CHECKLIST_SECTIONS = [
  {
    title: 'Shop & Drug Licence Documents',
    items: [
      'Drug Licence Copy (PDF / Clear Photo)',
      'Form 20 Copy (where applicable)',
      'Form 21 Copy (where applicable)',
      'Licence Holder Full Name',
      'Full Licensed Premises Address',
      'Shop Contact & WhatsApp Number',
    ],
  },
  {
    title: 'Registered Pharmacist Details',
    items: [
      'Pharmacist Full Name',
      'UPPC Registration Certificate Copy',
      'Registration Number',
      'Passport-size Recent Photograph',
      'Written Publication Consent',
    ],
  },
  {
    title: 'Medicine Stock (Excel / CSV)',
    items: [
      'Latest Excel/CSV from Billing Software (Marg/Vyapar/MediFlux)',
      'Medicine Name & Brand Name',
      'Generic Name / Salt',
      'Manufacturer Name',
      'Available Quantity, Batch & Expiry',
      'PTR & PTC (Mandatory for Hospital Pharmacies)',
    ],
  },
  {
    title: 'Website Branding (Optional)',
    items: [
      'Shop Logo / Board Photo',
      'Domain Name Preference (.in / .com)',
      'Google Maps Location Link',
      'Opening & Closing Hours',
    ],
  },
];

export const PlansServiceView: React.FC<PlansServiceViewProps> = ({
  data,
  onSelectPlan,
  onOpenPortal,
}) => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  const toggleItem = (key: string) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalItems = CHECKLIST_SECTIONS.reduce((acc, s) => acc + s.items.length, 0);
  const doneItems = Object.values(checked).filter(Boolean).length;

  const whatsappPitch = `नमस्कार,
उत्तर प्रदेश में FSDA के नए निर्देश (FSDA/OC/2026-27/3208) के अनुसार मेडिकल स्टोरों को अपनी पब्लिक वेबसाइट और काउंटर पर QR Code प्रदर्शित करना आवश्यक है।

हम मेडिकल स्टोर के लिए Complete Compliance Website बना रहे हैं, जिसमें:
✅ Store Name & Form 20 / 21 Drug Licence Details
✅ Registered Pharmacist की जानकारी और फोटो
✅ Weekly Medicine Stock List (Excel से 1-Click Update)
✅ Hospital Pharmacy के लिए PTR / PTC Price List
✅ Printable Counter QR Code Standee
✅ Owner Login Dashboard (खुद स्टॉक अपडेट करने की सुविधा)

💡 विशेष सुविधा:
• अगर आप खुद Excel अपलोड करके स्टॉक अपडेट करते हैं — कोई अतिरिक्त चार्ज नहीं!
• अगर आप हमारी टीम से हर सप्ताह अपडेट करवाते हैं — अलग से Managed Monthly Plan उपलब्ध है।

डेमो देखने या वेबसाइट शुरू करने के लिए संपर्क करें। धन्यवाद!`;

  const copyWhatsApp = () => {
    navigator.clipboard?.writeText(whatsappPitch).catch(() => {});
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 1800);
  };

  const copyChecklist = () => {
    const lines: string[] = ['UP FSDA Medical Store Website — Client Checklist'];
    CHECKLIST_SECTIONS.forEach((sec) => {
      lines.push(`\n${sec.title}:`);
      sec.items.forEach((item) => {
        const mark = checked[`${sec.title}:${item}`] ? '[x]' : '[ ]';
        lines.push(`${mark} ${item}`);
      });
    });
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopiedChecklist(true);
    setTimeout(() => setCopiedChecklist(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-teal-950 to-teal-900 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-white/20">
          <Sparkles className="h-3.5 w-3.5" />
          Business Model Preview (Illustrative Demo Pricing)
        </span>
        <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          Self-Service Stock vs Paid Managed Update
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-teal-100/90">
          Clear business model to show any medical store owner: every customer gets their own login & Excel uploader to update stock themselves at zero extra cost. If they want <strong>you</strong> to handle their weekly Excel updates, they pay separately for the Managed Add-on.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Basic */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Starter Setup
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-slate-900">Basic Compliance Site</h3>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900">₹1,999</span>
            <span className="text-xs font-medium text-slate-500">/ one-time setup*</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Best for small retail chemists who want a quick website & printable counter QR.
          </p>
          <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
            {[
              'Public Store, Form 20/21 & Address Page',
              'Registered Pharmacist Name, Reg No & Photo',
              'Printable A4 Counter QR Code Poster',
              'Mobile-Friendly Hindi / English Layout',
              'Self-Login Panel (Owner updates stock)',
            ].map((f) => (
              <li key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              onSelectPlan('self');
              onOpenPortal();
            }}
            className="mt-6 w-full rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
          >
            Preview Self-Update Flow
          </button>
        </div>

        {/* Standard / Recommended */}
        <div className="relative flex flex-col rounded-2xl border-2 border-teal-600 bg-white p-6 shadow-md">
          <span className="absolute -top-3 right-5 rounded-full bg-teal-700 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            Most Popular
          </span>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Self-Managed Excel
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-slate-900">
            Website + QR + Excel Uploader
          </h3>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900">₹2,999</span>
            <span className="text-xs font-medium text-slate-500">/ setup + ₹0 self updates*</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Ideal for stores using Marg, Vyapar or MediFlux who can export & upload their own Excel weekly.
          </p>
          <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
            {[
              'Everything in Basic Compliance Site',
              '1-Click Excel / CSV Stock Uploader with Rates',
              'First-Time Initial Stock Upload Included',
              'Hospital Pharmacy Mode (PTR / PTC / Margin)',
              'Weekly Update Timestamp & Audit Log',
              'Unlimited Free Self-Updates by Owner',
            ].map((f) => (
              <li key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              onSelectPlan('self');
              onOpenPortal();
            }}
            className="mt-6 w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
          >
            Active in Demo — Try Excel Upload
          </button>
        </div>

        {/* Managed Weekly Add-on */}
        <div className="flex flex-col rounded-2xl border border-amber-300 bg-amber-50/40 p-6 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
            <UserCog className="h-3.5 w-3.5" />
            Paid Add-on Service
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-slate-900">
            Managed Weekly Stock Updates
          </h3>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900">₹499</span>
            <span className="text-xs font-medium text-slate-600">/ month (or ₹149/update)*</span>
          </div>
          <p className="mt-2 text-xs text-slate-700">
            Don’t want to upload Excel yourself? Send your billing file on WhatsApp and <strong>we update it for you</strong> every week!
          </p>
          <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-800">
            {[
              'Dedicated Weekly Excel Cleaning & Upload',
              'PTR / PTC & Expiry Rate Verification',
              '4 Weekly Updates / Month Guaranteed',
              'WhatsApp Confirmation After Each Update',
              'Weekly Reminder Before 7-Day Deadline',
              'Priority Technical & Inspection Support',
            ].map((f) => (
              <li key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              onSelectPlan('managed');
              onOpenPortal();
            }}
            className="mt-6 w-full rounded-xl bg-amber-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700"
          >
            {data.store.servicePlan === 'managed'
              ? 'Selected: Managed Weekly Plan'
              : 'Preview Managed Add-on Plan'}
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        *All prices above are illustrative planning examples for your business — edit them freely before showing real clients. Hosting/domain renewal is billed separately annually.
      </p>

      {/* Retail vs Hospital Comparison Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <ShieldCheck className="h-5 w-5 text-teal-700" />
          <h3 className="text-base font-extrabold text-slate-900">
            UP FSDA Requirement Matrix: Retail Store vs Hospital Pharmacy
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/60 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Disclosure Requirement</th>
                <th className="px-6 py-3 text-center">Ordinary Retail Store</th>
                <th className="px-6 py-3 text-center">Hospital / In-Patient Pharmacy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ['Exact Firm Name, Licensed Address & Form 20/21 No.', true, true],
                ['Licence Holder Name', true, true],
                ['Registered Pharmacist Name, UPPC Reg No & Photo', true, true],
                ['Weekly Medicine Stock Availability + Last Update Date', true, true],
                ['Public Website URL & Scannable QR Code at Counter', true, true],
                ['Manufacturer, Brand Name & Generic / Salt', false, true],
                ['PTR (Price to Retailer) & PTC (Price to Consumer)', false, true],
                ['Online Cart / Home Delivery / Payment Gateway', false, false],
              ].map(([req, retail, hospital]) => (
                <tr key={String(req)}>
                  <td className="px-6 py-3 font-medium text-slate-800">{String(req)}</td>
                  <td className="px-6 py-3 text-center">
                    {retail ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <Check className="h-3.5 w-3.5" /> Mandatory
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                        <XCircle className="h-3.5 w-3.5" /> Not required
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {hospital ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <Check className="h-3.5 w-3.5" /> Mandatory
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                        <XCircle className="h-3.5 w-3.5" /> Not required
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Checklist + WhatsApp Pitch */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Checklist */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Client Onboarding Document Checklist ({doneItems}/{totalItems})
              </h3>
              <p className="text-xs text-slate-500">
                Tick documents collected from a medical store owner before onboarding.
              </p>
            </div>
            <button
              type="button"
              onClick={copyChecklist}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ClipboardCopy className="h-3.5 w-3.5" />
              {copiedChecklist ? 'Copied!' : 'Copy Checklist'}
            </button>
          </div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all"
              style={{ width: `${Math.round((doneItems / totalItems) * 100)}%` }}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {CHECKLIST_SECTIONS.map((section) => (
              <div key={section.title} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                  {section.title}
                </div>
                <div className="space-y-1.5">
                  {section.items.map((item) => {
                    const key = `${section.title}:${item}`;
                    return (
                      <label
                        key={key}
                        className="flex cursor-pointer items-start gap-2 text-xs text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={!!checked[key]}
                          onChange={() => toggleItem(key)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                        />
                        <span className={checked[key] ? 'text-slate-400 line-through' : ''}>
                          {item}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp Pitch */}
        <div className="flex flex-col rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 shadow-sm lg:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-700" />
            <h3 className="text-base font-extrabold text-slate-900">
              Ready WhatsApp Sales Message
            </h3>
          </div>
          <p className="mb-3 text-xs text-slate-600">
            Copy & send directly to local medical stores in Hindi to pitch your service & demo.
          </p>
          <pre className="flex-1 whitespace-pre-wrap rounded-xl border border-emerald-200 bg-white p-4 font-sans text-xs leading-relaxed text-slate-700">
            {whatsappPitch}
          </pre>
          <button
            type="button"
            onClick={copyWhatsApp}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            {copiedMsg ? (
              <>
                <Check className="h-4 w-4" /> Copied Hindi Message!
              </>
            ) : (
              <>
                <ClipboardCopy className="h-4 w-4" /> Copy WhatsApp Pitch
              </>
            )}
          </button>
          <div className="mt-3 flex items-start gap-2 text-[11px] text-slate-600">
            <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              Tip: Before onboarding live clients, verify the latest district-level circular details with the local Drug Inspector.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
