import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Download,
  ExternalLink,
  FileBadge2,
  FileSpreadsheet,
  History,
  ImagePlus,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Save,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  UserCheck,
  UserCog,
  XCircle,
} from 'lucide-react';
import {
  DemoState,
  MedicineItem,
  PharmacistProfile,
  ServicePlan,
  StoreProfile,
  StoreType,
} from '../types';
import {
  formatCurrency,
  formatDateReadable,
  formatRelativeDays,
  getDaysSince,
} from '../data/translations';
import {
  downloadExcelTemplate,
  ParsedExcelResult,
  parseMedicineExcelFile,
} from '../utils/excel';
import { createPharmacistAvatar, generateSampleBulkMedicines, SAMPLE_HOSPITAL_EXTRA } from '../data/demoData';

interface OwnerPortalViewProps {
  data: DemoState;
  onUpdateStore: (patch: Partial<StoreProfile>) => void;
  onUpdatePharmacist: (patch: Partial<PharmacistProfile>) => void;
  onReplaceStock: (items: MedicineItem[], source: 'excel' | 'sample', note: string) => void;
  onMergeStock: (items: MedicineItem[], source: 'excel' | 'sample', note: string) => void;
  onAddMedicine: (item: MedicineItem) => void;
  onUpdateMedicine: (id: string, patch: Partial<MedicineItem>) => void;
  onDeleteMedicine: (id: string) => void;
  onRegisterNewStore: (store: StoreProfile, pharmacist: PharmacistProfile) => void;
  onOpenPublic: () => void;
  onOpenPoster: () => void;
}

type PortalTab = 'overview' | 'stock' | 'store' | 'pharmacist' | 'service';

export const OwnerPortalView: React.FC<OwnerPortalViewProps> = ({
  data,
  onUpdateStore,
  onUpdatePharmacist,
  onReplaceStock,
  onMergeStock,
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
  onRegisterNewStore,
  onOpenPublic,
  onOpenPoster,
}) => {
  const { store, pharmacist, medicines, updateLogs } = data;
  const isLoggedIn = !!store.ownerLoggedIn;

  // Auth / Register state
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState(store.email);
  const [loginPass, setLoginPass] = useState('demo1234');
  const [regForm, setRegForm] = useState({
    storeName: '',
    storeType: 'retail' as StoreType,
    licenceHolderName: '',
    form20Number: '',
    form21Number: '',
    district: 'Siddharthnagar',
    address: '',
    phone: '',
    pharmacistName: '',
    pharmacistRegNo: '',
  });

  // Dashboard tabs
  const [tab, setTab] = useState<PortalTab>('stock');
  const [toast, setToast] = useState<string | null>(null);

  // Store & Pharmacist drafts
  const [storeDraft, setStoreDraft] = useState<StoreProfile>(store);
  const [pharmDraft, setPharmDraft] = useState<PharmacistProfile>(pharmacist);

  // Excel upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<ParsedExcelResult | null>(null);
  const [uploadMode, setUploadMode] = useState<'replace' | 'merge'>('replace');

  // Manage Live Inventory search, filter & pagination (smooth for 200-5000+ medicines)
  const [invSearch, setInvSearch] = useState('');
  const [invStatus, setInvStatus] = useState<'all' | 'available' | 'low' | 'out'>('all');
  const [invPageSize, setInvPageSize] = useState(25);
  const [invPage, setInvPage] = useState(1);

  // Add Medicine Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMed, setNewMed] = useState({
    medicineName: '',
    brandName: '',
    genericName: '',
    manufacturer: '',
    category: 'General',
    batchNumber: '',
    expiryDate: '12/2028',
    packSize: '10 Tabs Strip',
    quantity: 50,
    mrp: 100,
    ptr: 72,
    ptc: 90,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Sync drafts when entering edit tabs or store changes
  const switchTab = (next: PortalTab) => {
    if (next === 'store') setStoreDraft(store);
    if (next === 'pharmacist') setPharmDraft(pharmacist);
    setTab(next);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStore({ ownerLoggedIn: true });
    notify('Logged into Demo Store Owner Dashboard!');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.storeName.trim() || !regForm.form20Number.trim()) return;
    const slug = regForm.storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const newStore: StoreProfile = {
      ...store,
      storeName: regForm.storeName.trim(),
      storeType: regForm.storeType,
      licenceHolderName: regForm.licenceHolderName.trim() || 'Proprietor',
      form20Number: regForm.form20Number.trim(),
      form21Number: regForm.form21Number.trim() || 'Not Applicable',
      district: regForm.district.trim() || 'Uttar Pradesh',
      address: regForm.address.trim() || 'Main Market Road',
      phone: regForm.phone.trim() || '+91 98765 00000',
      whatsapp: (regForm.phone || '919876500000').replace(/\D/g, ''),
      websiteUrl: `https://${slug || 'my-medical-store'}.medverify-up.in`,
      lastStockUpdated: new Date().toISOString(),
      ownerLoggedIn: true,
    };
    const newPharm: PharmacistProfile = {
      ...pharmacist,
      fullName: regForm.pharmacistName.trim() || 'Registered Pharmacist',
      registrationNumber: regForm.pharmacistRegNo.trim() || 'UPPC/2026/000001',
      photoDataUrl: createPharmacistAvatar(regForm.pharmacistName.trim() || 'RP'),
      consentVerified: true,
      consentDate: new Date().toISOString().slice(0, 10),
    };
    onRegisterNewStore(newStore, newPharm);
    setStoreDraft(newStore);
    setPharmDraft(newPharm);
    notify(`Registered "${newStore.storeName}"! Check Public Store View & QR Poster.`);
  };

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setUploadError(null);
    setParsedPreview(null);
    try {
      const result = await parseMedicineExcelFile(file);
      setParsedPreview(result);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to parse Excel/CSV file.');
    }
  };

  const confirmExcelImport = () => {
    if (!parsedPreview) return;
    const note = `Uploaded "${parsedPreview.fileName}" (${parsedPreview.items.length} medicines parsed via self-service Excel uploader).`;
    if (uploadMode === 'replace') {
      onReplaceStock(parsedPreview.items, 'excel', note);
      notify(`Replaced full stock with ${parsedPreview.items.length} medicines from Excel!`);
    } else {
      onMergeStock(parsedPreview.items, 'excel', note);
      notify(`Merged ${parsedPreview.items.length} medicines into existing stock!`);
    }
    setParsedPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLoadHospitalSamples = () => {
    onMergeStock(
      SAMPLE_HOSPITAL_EXTRA,
      'sample',
      'Loaded 3 sample Hospital / Critical Care injectables with PTR & PTC rates.'
    );
    onUpdateStore({ storeType: 'hospital' });
    notify('Added 3 hospital injectable medicines & enabled PTR/PTC mode!');
  };

  const handleLoad250Demo = () => {
    const bulk = generateSampleBulkMedicines(250);
    onReplaceStock(
      bulk,
      'sample',
      'Loaded 250 realistic medicines to demonstrate large-store inventory & pagination.'
    );
    setInvPage(1);
    setInvSearch('');
    setInvStatus('all');
    notify('Loaded 250 medicines! Search & paginate smoothly — no 10-item limit.');
  };

  const handlePhotoUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPharmDraft((prev) => ({ ...prev, photoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStore({ ...storeDraft, ownerLoggedIn: true });
    notify('Store & Drug Licence details saved and live on Public Page!');
  };

  const handleSavePharmacist = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePharmacist(pharmDraft);
    notify('Pharmacist profile & photo updated on Public Page & QR Poster!');
  };

  const handleAddSingleMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.medicineName.trim()) return;
    const qty = Math.max(0, Number(newMed.quantity) || 0);
    const item: MedicineItem = {
      id: `manual-${Date.now()}`,
      medicineName: newMed.medicineName.trim(),
      brandName: (newMed.brandName || newMed.medicineName).trim(),
      genericName: (newMed.genericName || '—').trim(),
      manufacturer: (newMed.manufacturer || '—').trim(),
      category: newMed.category || 'General',
      batchNumber: (newMed.batchNumber || 'BATCH-01').trim(),
      expiryDate: newMed.expiryDate || '12/2028',
      packSize: newMed.packSize || '1 Unit',
      quantity: qty,
      mrp: Number(newMed.mrp) || 0,
      ptr: Number(newMed.ptr) || 0,
      ptc: Number(newMed.ptc) || 0,
      status: qty <= 0 ? 'out' : qty <= 10 ? 'low' : 'available',
    };
    onAddMedicine(item);
    setShowAddModal(false);
    setNewMed({
      medicineName: '',
      brandName: '',
      genericName: '',
      manufacturer: '',
      category: 'General',
      batchNumber: '',
      expiryDate: '12/2028',
      packSize: '10 Tabs Strip',
      quantity: 50,
      mrp: 100,
      ptr: 72,
      ptc: 90,
    });
    notify(`Added "${item.medicineName}" to live stock!`);
  };

  // NOT LOGGED IN: LOGIN / REGISTER SCREEN
  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
          {/* Left info column */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-800 p-7 text-white lg:col-span-5 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                <Lock className="h-3.5 w-3.5" />
                Private Owner Portal (Demo)
              </span>
              <h2 className="mt-4 text-2xl font-extrabold leading-tight">
                Manage Your Medical Store & Weekly Stock Yourself
              </h2>
              <p className="mt-3 text-sm text-teal-100/90">
                Store owners register once, get their public compliance website + counter QR code, and upload Excel/CSV files anytime with updated medicine stock & rates.
              </p>
              <ul className="mt-6 space-y-3 text-xs text-teal-50">
                {[
                  '1-Click Excel / CSV Stock Upload (Marg, Vyapar, MediFlux)',
                  'Auto-update MRP, PTR & PTC rates across Public Page',
                  'Self-Manage Stock (₹0 extra) or Paid Managed Service',
                  'Edit Drug Licence, Form 20/21 & Pharmacist Photo anytime',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 rounded-xl bg-white/10 p-3.5 text-xs text-teal-100 ring-1 ring-white/15">
              <strong>Demo Note:</strong> This is a browser-based interactive demo. All changes are saved locally so you can test registering a new store & uploading real Excel files live!
            </div>
          </div>

          {/* Right form column */}
          <div className="p-6 lg:col-span-7 sm:p-8">
            <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                  authMode === 'login'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Owner Login (Demo)
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                  authMode === 'register'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Register New Store
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Registered Email / Mobile
                  </label>
                  <input
                    type="text"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Password (Pre-filled for Demo)
                  </label>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
                >
                  Enter Demo Store Dashboard →
                </button>
                <p className="text-center text-xs text-slate-500">
                  Demo credentials are pre-filled — simply click above to test Excel upload & settings.
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Medical Store Name *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Krishna Medical Hall"
                      value={regForm.storeName}
                      onChange={(e) => setRegForm({ ...regForm, storeName: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Pharmacy Type *
                    </label>
                    <select
                      value={regForm.storeType}
                      onChange={(e) =>
                        setRegForm({ ...regForm, storeType: e.target.value as StoreType })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      <option value="retail">Retail Medical Store</option>
                      <option value="hospital">Hospital Pharmacy (PTR/PTC)</option>
                    </select>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Form 20 Licence No. *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="UP/XX/20/2026/001234"
                      value={regForm.form20Number}
                      onChange={(e) => setRegForm({ ...regForm, form20Number: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Form 21 Licence No.
                    </label>
                    <input
                      type="text"
                      placeholder="UP/XX/21/2026/001235"
                      value={regForm.form21Number}
                      onChange={(e) => setRegForm({ ...regForm, form21Number: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Licence Holder Name
                    </label>
                    <input
                      type="text"
                      placeholder="Owner / Proprietor Name"
                      value={regForm.licenceHolderName}
                      onChange={(e) => setRegForm({ ...regForm, licenceHolderName: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Mobile / WhatsApp
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98XXXXXXXX"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Registered Pharmacist Name
                    </label>
                    <input
                      type="text"
                      placeholder="Pharmacist Full Name"
                      value={regForm.pharmacistName}
                      onChange={(e) => setRegForm({ ...regForm, pharmacistName: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      UPPC Registration No.
                    </label>
                    <input
                      type="text"
                      placeholder="UPPC/2021/054321"
                      value={regForm.pharmacistRegNo}
                      onChange={(e) => setRegForm({ ...regForm, pharmacistRegNo: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Licensed Address & District
                  </label>
                  <input
                    type="text"
                    placeholder="Shop address, market, district"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
                >
                  Create Store Website & Open Dashboard →
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const daysSince = getDaysSince(store.lastStockUpdated);
  const availCount = medicines.filter((m) => m.status === 'available').length;
  const lowCount = medicines.filter((m) => m.status === 'low').length;
  const outCount = medicines.filter((m) => m.status === 'out').length;

  const filteredInv = medicines.filter((m) => {
    if (invStatus !== 'all' && m.status !== invStatus) return false;
    const q = invSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.medicineName.toLowerCase().includes(q) ||
      m.brandName.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.manufacturer.toLowerCase().includes(q) ||
      m.batchNumber.toLowerCase().includes(q)
    );
  });
  const invTotalPages = Math.max(1, Math.ceil(filteredInv.length / invPageSize));
  const safeInvPage = Math.min(invPage, invTotalPages);
  const paginatedInv = filteredInv.slice(
    (safeInvPage - 1) * invPageSize,
    safeInvPage * invPageSize
  );

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Owner Top Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-teal-200">
              Owner Admin Active
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                store.servicePlan === 'managed'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-900'
              }`}
            >
              {store.servicePlan === 'managed'
                ? 'Managed Update Add-on (Paid)'
                : 'Self-Managed Stock (₹0 extra)'}
            </span>
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">{store.storeName}</h2>
          <p className="text-xs text-slate-500">
            Last stock update: <strong>{formatDateReadable(store.lastStockUpdated, 'en')}</strong> ({formatRelativeDays(store.lastStockUpdated, 'en')})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPublic}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Public Page
          </button>
          <button
            type="button"
            onClick={onOpenPoster}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
          >
            QR Poster
          </button>
          <button
            type="button"
            onClick={() => onUpdateStore({ ownerLoggedIn: false })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {(
          [
            ['stock', FileSpreadsheet, 'Excel Stock Upload & Manager'],
            ['overview', CalendarClock, 'Overview & Update Logs'],
            ['store', Store, 'Store & Drug Licence'],
            ['pharmacist', UserCheck, 'Pharmacist & Photo'],
            ['service', UserCog, 'Self vs Managed Service'],
          ] as const
        ).map(([id, Icon, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              tab === id
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: EXCEL STOCK UPLOAD & MANAGER */}
      {tab === 'stock' && (
        <div className="space-y-6">
          {/* Upload Dropzone Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Bulk Upload Medicine Stock from Excel / CSV
                </h3>
                <p className="text-xs text-slate-600 sm:text-sm">
                  Upload your billing software export (<strong>.xlsx, .xls, or .csv</strong>) — auto-maps Medicine, Brand, Salt, Company, Batch, Expiry, Qty, MRP, PTR & PTC!
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadExcelTemplate(store.storeType)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Excel Template
                </button>
                <button
                  type="button"
                  onClick={handleLoadHospitalSamples}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Demo: Load Hospital PTR/PTC
                </button>
                <button
                  type="button"
                  onClick={handleLoad250Demo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-teal-700" />
                  Test 250 Medicines
                </button>
              </div>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/40 px-6 py-10 text-center transition hover:border-teal-500 hover:bg-teal-50"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-sm ring-1 ring-teal-200">
                <Upload className="h-6 w-6" />
              </div>
              <div className="mt-3 text-sm font-extrabold text-slate-900">
                Click to upload Excel (.xlsx / .csv) or drag & drop here
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Compatible with Marg ERP, Vyapar, MediFlux, Busy & custom Excel sheets
              </p>
            </div>

            {uploadError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {uploadError}
              </div>
            )}

            {/* Parsed Preview */}
            {parsedPreview && (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Parsed {parsedPreview.items.length} medicines from "{parsedPreview.fileName}"
                    </div>
                    <p className="mt-0.5 text-xs text-emerald-800">
                      Matched columns: <strong>{parsedPreview.matchedColumns.join(', ')}</strong>
                      {parsedPreview.skippedRows > 0 && ` • Skipped ${parsedPreview.skippedRows} blank rows`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={uploadMode}
                      onChange={(e) => setUploadMode(e.target.value as 'replace' | 'merge')}
                      className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                    >
                      <option value="replace">Replace Full Stock List</option>
                      <option value="merge">Merge / Add to Existing</option>
                    </select>
                    <button
                      type="button"
                      onClick={confirmExcelImport}
                      className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
                    >
                      Publish Live Now →
                    </button>
                    <button
                      type="button"
                      onClick={() => setParsedPreview(null)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                <div className="mt-3 max-h-52 overflow-auto rounded-xl border border-emerald-200 bg-white">
                  <div className="border-b border-emerald-100 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-semibold text-emerald-900">
                    Previewing first {Math.min(10, parsedPreview.items.length)} of{' '}
                    <strong>{parsedPreview.items.length}</strong> parsed rows — clicking{' '}
                    <strong>"Publish Live Now"</strong> imports ALL {parsedPreview.items.length}{' '}
                    medicines at once (no 10-item limit).
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-emerald-50 font-bold text-emerald-900">
                      <tr>
                        <th className="px-3 py-2">Medicine</th>
                        <th className="px-3 py-2">Generic / Salt</th>
                        <th className="px-3 py-2">Qty</th>
                        <th className="px-3 py-2">MRP</th>
                        <th className="px-3 py-2">PTR</th>
                        <th className="px-3 py-2">PTC</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedPreview.items.slice(0, 10).map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-1.5 font-semibold text-slate-900">{item.medicineName}</td>
                          <td className="px-3 py-1.5 text-slate-600">{item.genericName}</td>
                          <td className="px-3 py-1.5 font-mono font-bold">{item.quantity}</td>
                          <td className="px-3 py-1.5 font-mono">{formatCurrency(item.mrp)}</td>
                          <td className="px-3 py-1.5 font-mono">{formatCurrency(item.ptr)}</td>
                          <td className="px-3 py-1.5 font-mono">{formatCurrency(item.ptc)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Live Stock Table Manager */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="space-y-3 border-b border-slate-200 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Manage Live Inventory ({medicines.length} Medicines)
                  </h3>
                  <p className="text-xs text-slate-500">
                    No 10-medicine limit — supports 200 to 5,000+ medicines via Excel upload with fast search & pagination.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Plus className="h-4 w-4" />
                  Add Single Medicine
                </button>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="text"
                  value={invSearch}
                  onChange={(e) => {
                    setInvSearch(e.target.value);
                    setInvPage(1);
                  }}
                  placeholder="Search inside inventory (name, brand, salt, batch)..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-teal-600 focus:bg-white focus:outline-none sm:max-w-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={invStatus}
                    onChange={(e) => {
                      setInvStatus(e.target.value as 'all' | 'available' | 'low' | 'out');
                      setInvPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                  >
                    <option value="all">All Status ({medicines.length})</option>
                    <option value="available">Available ({availCount})</option>
                    <option value="low">Low Stock ({lowCount})</option>
                    <option value="out">Out of Stock ({outCount})</option>
                  </select>
                  <select
                    value={invPageSize}
                    onChange={(e) => {
                      setInvPageSize(Number(e.target.value));
                      setInvPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                  >
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                    <option value={100}>100 / page</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-slate-50 font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Medicine / Brand</th>
                    <th className="px-4 py-3">Batch / Exp</th>
                    <th className="px-4 py-3 text-right">MRP</th>
                    <th className="px-4 py-3 text-right">PTR</th>
                    <th className="px-4 py-3 text-right">PTC</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedInv.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                        No matching medicines found.
                      </td>
                    </tr>
                  ) : (
                    paginatedInv.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <div className="font-bold text-slate-900">{item.medicineName}</div>
                        <div className="text-[11px] text-slate-500">{item.genericName}</div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-700">
                        {item.batchNumber} <span className="text-slate-400">| {item.expiryDate}</span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono">{formatCurrency(item.mrp)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-amber-800">{formatCurrency(item.ptr)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-teal-800">{formatCurrency(item.ptc)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <input
                          type="number"
                          min={0}
                          value={item.quantity}
                          onChange={(e) => {
                            const qty = Math.max(0, Number(e.target.value) || 0);
                            onUpdateMedicine(item.id, {
                              quantity: qty,
                              status: qty === 0 ? 'out' : qty <= 10 ? 'low' : 'available',
                            });
                          }}
                          className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-right font-mono font-bold focus:border-teal-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            onUpdateMedicine(item.id, {
                              status: e.target.value as MedicineItem['status'],
                            })
                          }
                          className="min-w-[112px] whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold"
                        >
                          <option value="available">Available</option>
                          <option value="low">Low Stock</option>
                          <option value="out">Out of Stock</option>
                        </select>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteMedicine(item.id);
                            notify(`Removed "${item.medicineName}"`);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {filteredInv.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  Showing <strong>{(safeInvPage - 1) * invPageSize + 1}</strong>–
                  <strong>{Math.min(safeInvPage * invPageSize, filteredInv.length)}</strong> of{' '}
                  <strong>{filteredInv.length}</strong> medicines
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeInvPage <= 1}
                    onClick={() => setInvPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="font-semibold">
                    Page {safeInvPage} / {invTotalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeInvPage >= invTotalPages}
                    onClick={() => setInvPage((p) => Math.min(invTotalPages, p + 1))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: OVERVIEW & LOGS */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Total Listed Medicines</div>
              <div className="mt-1 text-3xl font-extrabold text-slate-900">{medicines.length}</div>
              <div className="mt-1 text-xs text-teal-700">{availCount} in stock</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Low / Out of Stock</div>
              <div className="mt-1 text-3xl font-extrabold text-amber-600">
                {lowCount + outCount}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {lowCount} low • {outCount} out of stock
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Weekly Update Compliance</div>
              <div
                className={`mt-1 text-2xl font-extrabold ${
                  daysSince <= 6 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {daysSince <= 6 ? 'Compliant' : 'Due Now'}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Next due in {Math.max(0, 7 - daysSince)} days
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Stock Management Mode</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">
                {store.servicePlan === 'managed' ? 'Managed Add-on' : 'Self-Service'}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {store.servicePlan === 'managed' ? 'Paid weekly updates' : '₹0 extra self-uploads'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-5 w-5 text-teal-700" />
              <h3 className="text-base font-extrabold text-slate-900">Weekly Stock Update History</h3>
            </div>
            <div className="space-y-3">
              {updateLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">{log.note}</div>
                    <div className="text-xs text-slate-500">
                      By <strong>{log.updatedBy}</strong> • {log.itemsCount} medicines
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-teal-700">
                    {formatDateReadable(log.timestamp, 'en')} ({formatRelativeDays(log.timestamp, 'en')})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STORE & LICENCE EDITOR */}
      {tab === 'store' && (
        <form
          onSubmit={handleSaveStore}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center gap-2">
            <FileBadge2 className="h-5 w-5 text-teal-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Edit Store & Drug Licence Details
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Store / Firm Name</label>
              <input
                type="text"
                value={storeDraft.storeName}
                onChange={(e) => setStoreDraft({ ...storeDraft, storeName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Pharmacy Type</label>
              <select
                value={storeDraft.storeType}
                onChange={(e) =>
                  setStoreDraft({ ...storeDraft, storeType: e.target.value as StoreType })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="retail">Retail Medical Store</option>
                <option value="hospital">Hospital / In-Patient Pharmacy (Shows PTR/PTC)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Licence Holder Name</label>
              <input
                type="text"
                value={storeDraft.licenceHolderName}
                onChange={(e) =>
                  setStoreDraft({ ...storeDraft, licenceHolderName: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Public Website URL (QR Destination)</label>
              <input
                type="text"
                value={storeDraft.websiteUrl}
                onChange={(e) => setStoreDraft({ ...storeDraft, websiteUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Form 20 Licence No.</label>
              <input
                type="text"
                value={storeDraft.form20Number}
                onChange={(e) => setStoreDraft({ ...storeDraft, form20Number: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Form 21 Licence No.</label>
              <input
                type="text"
                value={storeDraft.form21Number}
                onChange={(e) => setStoreDraft({ ...storeDraft, form21Number: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Phone Number</label>
              <input
                type="text"
                value={storeDraft.phone}
                onChange={(e) => setStoreDraft({ ...storeDraft, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Opening Hours</label>
              <input
                type="text"
                value={storeDraft.openingHours}
                onChange={(e) => setStoreDraft({ ...storeDraft, openingHours: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">Licensed Address</label>
              <input
                type="text"
                value={storeDraft.address}
                onChange={(e) => setStoreDraft({ ...storeDraft, address: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">District</label>
              <input
                type="text"
                value={storeDraft.district}
                onChange={(e) => setStoreDraft({ ...storeDraft, district: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">PIN Code</label>
              <input
                type="text"
                value={storeDraft.pinCode}
                onChange={(e) => setStoreDraft({ ...storeDraft, pinCode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
            >
              <Save className="h-4 w-4" />
              Save Store Details
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: PHARMACIST PROFILE & PHOTO */}
      {tab === 'pharmacist' && (
        <form
          onSubmit={handleSavePharmacist}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-teal-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Registered Pharmacist Profile & Photo Upload
            </h3>
          </div>
          <div className="grid gap-6 md:grid-cols-12">
            <div className="flex flex-col items-center gap-3 md:col-span-4">
              <div className="h-44 w-36 overflow-hidden rounded-2xl border-2 border-teal-200 bg-teal-50 shadow-sm">
                {pharmDraft.photoDataUrl && (
                  <img
                    src={pharmDraft.photoDataUrl}
                    alt={pharmDraft.fullName}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100">
                <ImagePlus className="h-4 w-4" />
                Upload Real Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                />
              </label>
              <p className="text-center text-[11px] text-slate-500">
                Shows on Public Store Page & Printable A4 Counter QR Standee.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:col-span-8">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Full Name</label>
                <input
                  type="text"
                  value={pharmDraft.fullName}
                  onChange={(e) => setPharmDraft({ ...pharmDraft, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">UPPC Registration No.</label>
                <input
                  type="text"
                  value={pharmDraft.registrationNumber}
                  onChange={(e) =>
                    setPharmDraft({ ...pharmDraft, registrationNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Qualification</label>
                <input
                  type="text"
                  value={pharmDraft.qualification}
                  onChange={(e) => setPharmDraft({ ...pharmDraft, qualification: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Duty Hours</label>
                <input
                  type="text"
                  value={pharmDraft.dutyHours}
                  onChange={(e) => setPharmDraft({ ...pharmDraft, dutyHours: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs text-emerald-900">
                  <input
                    type="checkbox"
                    checked={pharmDraft.consentVerified}
                    onChange={(e) =>
                      setPharmDraft({ ...pharmDraft, consentVerified: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-700"
                  />
                  <span>
                    <strong>Publication Consent Confirmed:</strong> The appointed Registered Pharmacist has given written consent to display their name, UPPC registration number, and photograph publicly per UP FSDA rules.
                  </span>
                </label>
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
            >
              <Save className="h-4 w-4" />
              Save Pharmacist Profile
            </button>
          </div>
        </form>
      )}

      {/* TAB 5: SELF vs MANAGED SERVICE */}
      {tab === 'service' && (
        <div className="grid gap-6 md:grid-cols-2">
          {(
            [
              {
                id: 'self' as ServicePlan,
                title: 'Self-Manage Weekly Stock',
                price: '₹0 extra / update',
                desc: 'Export Excel from your Marg / Vyapar / MediFlux software and upload it yourself using the Excel Uploader tab.',
                accent: 'teal',
              },
              {
                id: 'managed' as ServicePlan,
                title: 'Managed Weekly Stock Update by Us',
                price: '₹499 / month (or ₹149 / update)*',
                desc: 'Send your Excel sheet on WhatsApp once a week. Our team cleans the rates, uploads it for you, and sends a compliance confirmation.',
                accent: 'amber',
              },
            ] as const
          ).map((plan) => {
            const active = store.servicePlan === plan.id;
            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-2xl border-2 p-6 shadow-sm transition ${
                  active
                    ? plan.accent === 'amber'
                      ? 'border-amber-500 bg-amber-50/40'
                      : 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {active ? 'Currently Active' : 'Available Mode'}
                  </span>
                  {active && <ShieldCheck className="h-5 w-5 text-teal-700" />}
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">{plan.title}</h3>
                <div className="mt-2 text-2xl font-extrabold text-teal-800">{plan.price}</div>
                <p className="mt-3 flex-1 text-sm text-slate-600">{plan.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStore({ servicePlan: plan.id });
                      notify(`Switched plan mode to: ${plan.title}`);
                    }}
                    className={`rounded-xl px-4 py-2 text-xs font-bold text-white transition ${
                      plan.accent === 'amber'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-teal-700 hover:bg-teal-800'
                    }`}
                  >
                    {active ? 'Active Plan' : 'Select This Plan'}
                  </button>
                  {plan.id === 'managed' && (
                    <a
                      href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Hello, I want to request a paid Managed Weekly Stock Update for ${store.storeName}. I am sending my Excel stock sheet here.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send Excel on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 md:col-span-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>*Clear Policy for Clients:</strong> Building the website gives full self-service access for uploading stock Excel sheets. Weekly managed updates performed by the service provider are billed separately.
            </span>
          </div>
        </div>
      )}

      {/* Add Single Medicine Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddSingleMedicine}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Add New Medicine</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">Medicine Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Crocin Advance 500"
                  value={newMed.medicineName}
                  onChange={(e) => setNewMed({ ...newMed, medicineName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Brand Name</label>
                <input
                  type="text"
                  value={newMed.brandName}
                  onChange={(e) => setNewMed({ ...newMed, brandName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Generic Name / Salt</label>
                <input
                  type="text"
                  value={newMed.genericName}
                  onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Manufacturer</label>
                <input
                  type="text"
                  value={newMed.manufacturer}
                  onChange={(e) => setNewMed({ ...newMed, manufacturer: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Batch & Expiry</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Batch"
                    value={newMed.batchNumber}
                    onChange={(e) => setNewMed({ ...newMed, batchNumber: e.target.value })}
                    className="w-1/2 rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-mono"
                  />
                  <input
                    type="text"
                    placeholder="MM/YYYY"
                    value={newMed.expiryDate}
                    onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })}
                    className="w-1/2 rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Available Qty</label>
                <input
                  type="number"
                  min={0}
                  value={newMed.quantity}
                  onChange={(e) => setNewMed({ ...newMed, quantity: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">MRP (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newMed.mrp}
                  onChange={(e) => setNewMed({ ...newMed, mrp: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">PTR Buy Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newMed.ptr}
                  onChange={(e) => setNewMed({ ...newMed, ptr: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">PTC Sell Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newMed.ptc}
                  onChange={(e) => setNewMed({ ...newMed, ptc: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                Add to Live Stock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
