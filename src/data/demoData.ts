import { DemoState, MedicineItem } from '../types';

// Generate a clean SVG portrait avatar as fallback/default pharmacist photo
export function createPharmacistAvatar(name: string, accent = '#0f766e'): string {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="380" viewBox="0 0 320 380">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0fdfa"/>
        <stop offset="100%" stop-color="#ccfbf1"/>
      </linearGradient>
    </defs>
    <rect width="320" height="380" fill="url(#bg)"/>
    <circle cx="160" cy="128" r="62" fill="#e2c3a4"/>
    <path d="M98 118c0-42 28-68 62-68s62 26 62 68c-8-22-28-36-62-36s-54 14-62 36z" fill="#1e293b"/>
    <circle cx="138" cy="130" r="5" fill="#1e293b"/>
    <circle cx="182" cy="130" r="5" fill="#1e293b"/>
    <path d="M144 156c8 8 24 8 32 0" stroke="#854d3e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="134" y="180" width="52" height="32" fill="#e2c3a4"/>
    <path d="M52 380c0-78 44-166 108-166s108 88 108 166z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M132 214l28 62 28-62" fill="${accent}"/>
    <path d="M146 214l14 48 14-48" fill="#ffffff"/>
    <rect x="192" y="274" width="44" height="58" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="214" cy="296" r="10" fill="${accent}"/>
    <text x="214" y="300" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#ffffff" text-anchor="middle">${initials}</text>
    <rect x="200" y="313" width="28" height="4" rx="2" fill="#94a3b8"/>
    <rect x="204" y="321" width="20" height="3" rx="1.5" fill="#cbd5e1"/>
    <path d="M104 238c-2 36 6 60 22 72" stroke="#334155" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="126" cy="312" r="8" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="16" y="16" width="84" height="24" rx="12" fill="${accent}"/>
    <text x="58" y="32" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">DEMO PHOTO</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
const nineDaysAgo = new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString();

export const INITIAL_MEDICINES: MedicineItem[] = [
  {
    id: 'med-1',
    medicineName: 'Dolo 650 Tablet',
    brandName: 'Dolo 650',
    genericName: 'Paracetamol IP 650 mg',
    manufacturer: 'Micro Labs Ltd.',
    category: 'Analgesic / Antipyretic',
    batchNumber: 'DL26A412',
    expiryDate: '08/2028',
    packSize: '15 Tabs Strip',
    quantity: 145,
    mrp: 34.0,
    ptr: 24.5,
    ptc: 30.0,
    status: 'available',
    schedule: 'Non-Scheduled',
  },
  {
    id: 'med-2',
    medicineName: 'Augmentin 625 Duo Tablet',
    brandName: 'Augmentin 625 Duo',
    genericName: 'Amoxycillin 500mg + Clavulanic Acid 125mg',
    manufacturer: 'GlaxoSmithKline Pharma',
    category: 'Antibiotic',
    batchNumber: 'AG26C091',
    expiryDate: '11/2027',
    packSize: '10 Tabs Strip',
    quantity: 62,
    mrp: 204.5,
    ptr: 146.0,
    ptc: 184.0,
    status: 'available',
    schedule: 'H',
  },
  {
    id: 'med-3',
    medicineName: 'Pan-D Capsule PR',
    brandName: 'Pan-D',
    genericName: 'Pantoprazole 40mg + Domperidone 30mg',
    manufacturer: 'Alkem Laboratories Ltd.',
    category: 'Gastrointestinal',
    batchNumber: 'PD26B228',
    expiryDate: '05/2028',
    packSize: '15 Caps Strip',
    quantity: 88,
    mrp: 218.0,
    ptr: 152.0,
    ptc: 196.0,
    status: 'available',
    schedule: 'H',
  },
  {
    id: 'med-4',
    medicineName: 'Azithral 500 Tablet',
    brandName: 'Azithral 500',
    genericName: 'Azithromycin IP 500 mg',
    manufacturer: 'Alembic Pharmaceuticals',
    category: 'Antibiotic',
    batchNumber: 'AZ26D711',
    expiryDate: '02/2028',
    packSize: '5 Tabs Strip',
    quantity: 9,
    mrp: 132.4,
    ptr: 92.0,
    ptc: 119.0,
    status: 'low',
    schedule: 'H',
  },
  {
    id: 'med-5',
    medicineName: 'Montair LC Tablet',
    brandName: 'Montair LC',
    genericName: 'Montelukast 10mg + Levocetirizine 5mg',
    manufacturer: 'Cipla Ltd.',
    category: 'Anti-Allergic',
    batchNumber: 'ML26E304',
    expiryDate: '09/2028',
    packSize: '15 Tabs Strip',
    quantity: 54,
    mrp: 325.0,
    ptr: 228.0,
    ptc: 292.0,
    status: 'available',
    schedule: 'H',
  },
  {
    id: 'med-6',
    medicineName: 'Glycomet-GP 2 Tablet',
    brandName: 'Glycomet-GP 2',
    genericName: 'Glimepiride 2mg + Metformin 500mg SR',
    manufacturer: 'USV Pvt. Ltd.',
    category: 'Antidiabetic',
    batchNumber: 'GG26F119',
    expiryDate: '07/2028',
    packSize: '15 Tabs Strip',
    quantity: 41,
    mrp: 158.0,
    ptr: 110.5,
    ptc: 142.0,
    status: 'available',
    schedule: 'G',
  },
  {
    id: 'med-7',
    medicineName: 'Telma 40 Tablet',
    brandName: 'Telma 40',
    genericName: 'Telmisartan IP 40 mg',
    manufacturer: 'Glenmark Pharmaceuticals',
    category: 'Cardiac / BP',
    batchNumber: 'TM26A887',
    expiryDate: '10/2028',
    packSize: '30 Tabs Strip',
    quantity: 33,
    mrp: 368.0,
    ptr: 256.0,
    ptc: 331.0,
    status: 'available',
    schedule: 'H',
  },
  {
    id: 'med-8',
    medicineName: 'Cetaphil Gentle Cleanser',
    brandName: 'Cetaphil',
    genericName: 'Gentle Skin Cleanser Lotion',
    manufacturer: 'Galderma India Pvt. Ltd.',
    category: 'Dermatology',
    batchNumber: 'CT26C514',
    expiryDate: '04/2028',
    packSize: '125 ml Bottle',
    quantity: 0,
    mrp: 429.0,
    ptr: 315.0,
    ptc: 399.0,
    status: 'out',
    schedule: 'OTC',
  },
  {
    id: 'med-9',
    medicineName: 'Shelcal 500 Tablet',
    brandName: 'Shelcal 500',
    genericName: 'Calcium 500mg + Vitamin D3 250 IU',
    manufacturer: 'Torrent Pharmaceuticals',
    category: 'Vitamins & Supplements',
    batchNumber: 'SC26H209',
    expiryDate: '01/2029',
    packSize: '15 Tabs Strip',
    quantity: 74,
    mrp: 144.0,
    ptr: 101.0,
    ptc: 130.0,
    status: 'available',
    schedule: 'OTC',
  },
  {
    id: 'med-10',
    medicineName: 'Becosules Capsules',
    brandName: 'Becosules',
    genericName: 'Vitamin B-Complex + Vitamin C',
    manufacturer: 'Pfizer Ltd.',
    category: 'Vitamins & Supplements',
    batchNumber: 'BC26B077',
    expiryDate: '06/2028',
    packSize: '20 Caps Strip',
    quantity: 112,
    mrp: 58.6,
    ptr: 41.2,
    ptc: 54.0,
    status: 'available',
    schedule: 'OTC',
  },
  {
    id: 'med-11',
    medicineName: 'Allegra 120 mg Tablet',
    brandName: 'Allegra 120',
    genericName: 'Fexofenadine Hydrochloride 120 mg',
    manufacturer: 'Sanofi India Ltd.',
    category: 'Anti-Allergic',
    batchNumber: 'AL26D319',
    expiryDate: '12/2027',
    packSize: '10 Tabs Strip',
    quantity: 6,
    mrp: 242.0,
    ptr: 169.5,
    ptc: 218.0,
    status: 'low',
    schedule: 'H',
  },
  {
    id: 'med-12',
    medicineName: 'Electral ORS Powder',
    brandName: 'Electral',
    genericName: 'WHO Formula Oral Rehydration Salts',
    manufacturer: 'FDC Ltd.',
    category: 'Fluid & Electrolyte',
    batchNumber: 'EL26E905',
    expiryDate: '03/2029',
    packSize: '21.8 gm Sachet',
    quantity: 230,
    mrp: 23.0,
    ptr: 15.8,
    ptc: 21.0,
    status: 'available',
    schedule: 'OTC',
  },
  {
    id: 'med-13',
    medicineName: 'Cefixime 200 DT (Taxim-O)',
    brandName: 'Taxim-O 200',
    genericName: 'Cefixime IP 200 mg',
    manufacturer: 'Alkem Laboratories Ltd.',
    category: 'Antibiotic',
    batchNumber: 'TX26G401',
    expiryDate: '09/2027',
    packSize: '10 Tabs Strip',
    quantity: 48,
    mrp: 118.0,
    ptr: 81.0,
    ptc: 106.0,
    status: 'available',
    schedule: 'H1',
  },
  {
    id: 'med-14',
    medicineName: 'Lantus SoloStar Pen',
    brandName: 'Lantus',
    genericName: 'Insulin Glargine 100 IU/ml',
    manufacturer: 'Sanofi Healthcare India',
    category: 'Cold Chain / Insulin',
    batchNumber: 'LN26J128',
    expiryDate: '08/2027',
    packSize: '3 ml Pre-filled Pen',
    quantity: 4,
    mrp: 685.0,
    ptr: 492.0,
    ptc: 625.0,
    status: 'low',
    schedule: 'H (Form 21)',
  },
  {
    id: 'med-15',
    medicineName: 'Ondem 4 Tablet',
    brandName: 'Ondem 4',
    genericName: 'Ondansetron IP 4 mg',
    manufacturer: 'Alkem Laboratories Ltd.',
    category: 'Gastrointestinal',
    batchNumber: 'ON26A611',
    expiryDate: '11/2028',
    packSize: '10 Tabs Strip',
    quantity: 0,
    mrp: 54.0,
    ptr: 36.5,
    ptc: 48.0,
    status: 'out',
    schedule: 'H',
  },
  {
    id: 'med-16',
    medicineName: 'Paracetamol IV Infusion',
    brandName: 'Kabimol IV',
    genericName: 'Paracetamol 1000mg / 100ml',
    manufacturer: 'Fresenius Kabi India',
    category: 'Hospital / Injectable',
    batchNumber: 'KM26C802',
    expiryDate: '05/2028',
    packSize: '100 ml Bottle',
    quantity: 38,
    mrp: 312.0,
    ptr: 48.0,
    ptc: 145.0,
    status: 'available',
    schedule: 'H (Hospital)',
  },
  {
    id: 'med-17',
    medicineName: 'Pantocid 40 IV Injection',
    brandName: 'Pantocid IV',
    genericName: 'Pantoprazole Sodium 40 mg Vial',
    manufacturer: 'Sun Pharma',
    category: 'Hospital / Injectable',
    batchNumber: 'PC26F090',
    expiryDate: '04/2028',
    packSize: '40 mg Vial',
    quantity: 27,
    mrp: 54.0,
    ptr: 18.5,
    ptc: 42.0,
    status: 'available',
    schedule: 'H (Hospital)',
  },
  {
    id: 'med-18',
    medicineName: 'Monocef 1g Injection',
    brandName: 'Monocef 1g',
    genericName: 'Ceftriaxone IP 1000 mg',
    manufacturer: 'Aristo Pharmaceuticals',
    category: 'Hospital / Injectable',
    batchNumber: 'MC26H712',
    expiryDate: '10/2028',
    packSize: '1 gm Vial + WFI',
    quantity: 45,
    mrp: 68.5,
    ptr: 29.0,
    ptc: 58.0,
    status: 'available',
    schedule: 'H1 (Hospital)',
  },
];

export const INITIAL_DEMO_STATE: DemoState = {
  store: {
    storeName: 'Shree Ganesh Medical Store',
    tagline: 'Trusted Retail & Hospital Compliance Demo Pharmacy',
    storeType: 'retail',
    licenceHolderName: 'Rajesh Kumar Verma',
    form20Number: 'UP/SN/20/2024/001482',
    form21Number: 'UP/SN/21/2024/001483',
    licenceValidTill: '31 Dec 2029',
    drugLicenceIssueAuthority: 'Assistant Commissioner (Drugs), UP FSDA',
    address: 'Shop No. 14, Near District Hospital Gate, Station Road, Naugarh',
    district: 'Siddharthnagar',
    state: 'Uttar Pradesh',
    pinCode: '272207',
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'shreeganesh.medical.demo@example.in',
    gstNumber: '09ABCDE1234F1Z5 (Demo)',
    openingHours: '8:00 AM – 10:30 PM (Open All Days)',
    websiteUrl: 'https://shree-ganesh-medical.medverify-up.in',
    mapLink: 'https://maps.google.com/?q=Siddharthnagar+Uttar+Pradesh',
    circularRef: 'FSDA/OC/2026-27/3208',
    lastStockUpdated: twoDaysAgo,
    servicePlan: 'self',
    ownerLoggedIn: false,
  },
  pharmacist: {
    fullName: 'Anil Kumar Mishra',
    registrationNumber: 'UPPC/2018/048921',
    councilName: 'Uttar Pradesh Pharmacy Council (UPPC)',
    qualification: 'B.Pharm (Registered Pharmacist)',
    validTill: '31 Mar 2028',
    dutyHours: '9:00 AM – 8:00 PM (Mon – Sat)',
    photoDataUrl: createPharmacistAvatar('Anil Mishra'),
    consentVerified: true,
    consentDate: '2026-10-28',
  },
  medicines: INITIAL_MEDICINES,
  updateLogs: [
    {
      id: 'log-1',
      timestamp: twoDaysAgo,
      source: 'excel',
      updatedBy: 'Store Owner (Self-Service)',
      mode: 'replace',
      itemsCount: INITIAL_MEDICINES.length,
      note: 'Weekly stock Excel exported from billing software (Marg ERP format) uploaded.',
    },
    {
      id: 'log-2',
      timestamp: nineDaysAgo,
      source: 'excel',
      updatedBy: 'MedVerify Support (Managed Add-on)',
      mode: 'replace',
      itemsCount: 16,
      note: 'Initial compliance setup & stock verification completed.',
    },
  ],
};

export const SAMPLE_HOSPITAL_EXTRA: MedicineItem[] = [
  {
    id: 'hmed-1',
    medicineName: 'Meropenem 1g IV Injection',
    brandName: 'Meronem 1g',
    genericName: 'Meropenem IP 1000 mg',
    manufacturer: 'Pfizer Products India',
    category: 'Hospital / Critical Care',
    batchNumber: 'MR26X201',
    expiryDate: '07/2028',
    packSize: '1 gm Vial',
    quantity: 22,
    mrp: 1920.0,
    ptr: 365.0,
    ptc: 890.0,
    status: 'available',
    schedule: 'H1 (Hospital)',
  },
  {
    id: 'hmed-2',
    medicineName: 'Piperacillin + Tazobactam 4.5g',
    brandName: 'Tazact 4.5g',
    genericName: 'Piperacillin 4g + Tazobactam 0.5g',
    manufacturer: 'Cipla Ltd.',
    category: 'Hospital / Critical Care',
    batchNumber: 'TZ26K514',
    expiryDate: '12/2027',
    packSize: '4.5 gm Vial',
    quantity: 18,
    mrp: 486.0,
    ptr: 118.0,
    ptc: 265.0,
    status: 'available',
    schedule: 'H1 (Hospital)',
  },
  {
    id: 'hmed-3',
    medicineName: 'Normal Saline 0.9% IV 500ml',
    brandName: 'NS 0.9%',
    genericName: 'Sodium Chloride 0.9% w/v',
    manufacturer: 'Baxter India Pvt. Ltd.',
    category: 'Fluid & Electrolyte',
    batchNumber: 'NS26M118',
    expiryDate: '05/2029',
    packSize: '500 ml Bottle',
    quantity: 160,
    mrp: 38.0,
    ptr: 16.5,
    ptc: 29.0,
    status: 'available',
    schedule: 'OTC / Hospital',
  },
];

// Generate realistic 250-item pharmacy inventory for stress-testing & live store demos
export function generateSampleBulkMedicines(count = 250): MedicineItem[] {
  const templates = [...INITIAL_MEDICINES, ...SAMPLE_HOSPITAL_EXTRA];
  const strengths = ['100 mg', '250 mg', '500 mg', '650 mg', '5 mg', '10 mg', '20 mg', '40 mg', 'SR', 'DS'];
  const forms = ['Tablet', 'Capsule', 'Syrup', 'Suspension', 'Drops', 'Ointment', 'Gel', 'Injection'];
  const extraBases: Array<[string, string, string, string]> = [
    ['Crocin', 'Paracetamol IP', 'Haleon India', 'Analgesic / Antipyretic'],
    ['Combiflam', 'Ibuprofen + Paracetamol', 'Sanofi India', 'Pain Relief'],
    ['Calpol', 'Paracetamol IP', 'GSK Pharma', 'Analgesic / Antipyretic'],
    ['Pan', 'Pantoprazole Sodium', 'Alkem Laboratories', 'Gastrointestinal'],
    ['Omez', 'Omeprazole IP', 'Dr. Reddys Labs', 'Gastrointestinal'],
    ['Aciloc', 'Ranitidine / Famotidine', 'Cadila Pharma', 'Gastrointestinal'],
    ['Ecosprin', 'Aspirin IP', 'USV Pvt. Ltd.', 'Cardiac / BP'],
    ['Atorva', 'Atorvastatin Calcium', 'Zydus Lifesciences', 'Cardiac / BP'],
    ['Amlokind', 'Amlodipine Besylate', 'Mankind Pharma', 'Cardiac / BP'],
    ['Metpure', 'Metoprolol Succinate', 'Emcure Pharma', 'Cardiac / BP'],
    ['Moxikind-CV', 'Amoxycillin + Clavulanate', 'Mankind Pharma', 'Antibiotic'],
    ['Gudcef', 'Cefpodoxime Proxetil', 'Mankind Pharma', 'Antibiotic'],
    ['Oflox', 'Ofloxacin IP', 'Cipla Ltd.', 'Antibiotic'],
    ['Zifi', 'Cefixime IP', 'FDC Ltd.', 'Antibiotic'],
    ['Cetrizet', 'Cetirizine Hydrochloride', 'Sun Pharma', 'Anti-Allergic'],
    ['Levocet', 'Levocetirizine IP', 'Hetero Healthcare', 'Anti-Allergic'],
    ['Ascoril', 'Ambroxol + Guaifenesin + Terbutaline', 'Glenmark Pharma', 'Respiratory / Cough'],
    ['Benadryl', 'Diphenhydramine HCl', 'J&J Consumer Health', 'Respiratory / Cough'],
    ['Neurobion Forte', 'Vitamin B-Complex + B12', 'P&G Health', 'Vitamins & Supplements'],
    ['Limcee', 'Vitamin C (Ascorbic Acid)', 'Abbott India', 'Vitamins & Supplements'],
    ['Evion', 'Vitamin E Acetate', 'P&G Health', 'Vitamins & Supplements'],
    ['Uprise-D3', 'Cholecalciferol', 'Alkem Laboratories', 'Vitamins & Supplements'],
    ['Betadine', 'Povidone-Iodine', 'Win-Medicare', 'Antiseptic / First Aid'],
    ['Soframycin', 'Framycetin Sulphate', 'Sanofi India', 'Dermatology'],
    ['Volini', 'Diclofenac Diethylamine', 'Sun Pharma', 'Pain Relief'],
    ['Zerodol', 'Aceclofenac + Paracetamol', 'Ipca Labs', 'Pain Relief'],
    ['Meftal-Spas', 'Mefenamic Acid + Dicyclomine', 'Blue Cross Labs', 'Gastrointestinal'],
    ['Asthalin', 'Salbutamol Sulphate', 'Cipla Ltd.', 'Respiratory / Cough'],
    ['Thyronorm', 'Levothyroxine Sodium', 'Abbott India', 'Thyroid'],
    ['Glizid', 'Gliclazide IP', 'Panacea Biotec', 'Antidiabetic'],
  ];

  const items: MedicineItem[] = [];
  for (let i = 0; i < count; i += 1) {
    if (i < templates.length) {
      items.push({ ...templates[i], id: `bulk-${i + 1}` });
      continue;
    }
    const base = extraBases[i % extraBases.length];
    const strength = strengths[(i * 3) % strengths.length];
    const form = forms[(i * 5) % forms.length];
    const batchNum = `UP26${String.fromCharCode(65 + (i % 26))}${String(100 + ((i * 37) % 899))}`;
    const expMonth = String(((i * 7) % 12) + 1).padStart(2, '0');
    const expYear = i % 3 === 0 ? '2029' : i % 2 === 0 ? '2028' : '2027';
    const qty = i % 17 === 0 ? 0 : i % 9 === 0 ? (i % 8) + 2 : 18 + ((i * 19) % 180);
    const mrp = +(22 + ((i * 43) % 580) + (i % 5) * 0.5).toFixed(2);
    const ptr = +(mrp * (0.55 + (i % 4) * 0.05)).toFixed(2);
    const ptc = +(mrp * (0.86 + (i % 3) * 0.04)).toFixed(2);

    items.push({
      id: `bulk-${i + 1}`,
      medicineName: `${base[0]} ${strength} ${form}`,
      brandName: `${base[0]} ${strength}`,
      genericName: `${base[1]} ${strength}`,
      manufacturer: base[2],
      category: base[3],
      batchNumber: batchNum,
      expiryDate: `${expMonth}/${expYear}`,
      packSize: form === 'Syrup' || form === 'Suspension' ? '100 ml Bottle' : form === 'Injection' ? '1 Vial' : '10 Tabs Strip',
      quantity: qty,
      mrp,
      ptr,
      ptc,
      status: qty === 0 ? 'out' : qty <= 10 ? 'low' : 'available',
      schedule: base[3] === 'Antibiotic' ? 'H' : 'Non-Scheduled',
    });
  }
  return items;
}
