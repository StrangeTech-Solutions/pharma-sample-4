import * as XLSX from 'xlsx';
import { MedicineItem, StockStatus } from '../types';

export interface ParsedExcelResult {
  items: MedicineItem[];
  matchedColumns: string[];
  skippedRows: number;
  fileName: string;
}

function normalizeHeader(h: string): string {
  return String(h || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function parseNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const cleaned = String(val ?? '')
    .replace(/[₹$,\s]/g, '')
    .trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function deriveStatus(qty: number, explicit?: string): StockStatus {
  const e = (explicit || '').toLowerCase().trim();
  if (e.includes('out') || e === '0' || e.includes('no')) return 'out';
  if (e.includes('low')) return 'low';
  if (e.includes('avail') || e.includes('in stock')) return qty <= 0 ? 'out' : qty <= 10 ? 'low' : 'available';
  if (qty <= 0) return 'out';
  if (qty <= 10) return 'low';
  return 'available';
}

const COLUMN_ALIASES: Record<string, string[]> = {
  medicineName: ['medicinename', 'medicine', 'itemname', 'productname', 'product', 'drugname', 'item', 'name'],
  brandName: ['brandname', 'brand'],
  genericName: ['genericname', 'generic', 'salt', 'composition', 'saltname', 'molecule'],
  manufacturer: ['manufacturer', 'company', 'mfg', 'maker', 'pharma', 'mfr'],
  category: ['category', 'type', 'group', 'class'],
  batchNumber: ['batchnumber', 'batchno', 'batch', 'lot'],
  expiryDate: ['expirydate', 'expiry', 'expdate', 'exp'],
  packSize: ['packsize', 'pack', 'packing', 'unit'],
  quantity: ['quantity', 'qty', 'availablequantity', 'availablestock', 'stockqty', 'stock', 'closingstock', 'bal'],
  mrp: ['mrp', 'maxretailprice', 'maximumretailprice'],
  ptr: ['ptr', 'pricetoretailer', 'purchaserate', 'purchaseprice', 'cost', 'buyprice', 'netrate', 'rate'],
  ptc: ['ptc', 'pricetoconsumer', 'salerate', 'saleprice', 'sellingprice', 'sellprice', 'patientprice'],
  status: ['status', 'availability'],
  schedule: ['schedule', 'sched'],
};

function findFieldValue(row: Record<string, unknown>, field: keyof typeof COLUMN_ALIASES): { value: unknown; header?: string } {
  const aliases = COLUMN_ALIASES[field];
  for (const key of Object.keys(row)) {
    const norm = normalizeHeader(key);
    if (aliases.includes(norm)) {
      return { value: row[key], header: key };
    }
  }
  // Partial match fallback
  for (const key of Object.keys(row)) {
    const norm = normalizeHeader(key);
    if (aliases.some((alias) => norm.includes(alias) && alias.length >= 4)) {
      return { value: row[key], header: key };
    }
  }
  return { value: undefined };
}

export async function parseMedicineExcelFile(file: File): Promise<ParsedExcelResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('The uploaded file has no sheets.');
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  if (!rows.length) {
    throw new Error('No data rows found in the uploaded file.');
  }

  const matchedSet = new Set<string>();
  const items: MedicineItem[] = [];
  let skippedRows = 0;

  rows.forEach((row, idx) => {
    const medRes = findFieldValue(row, 'medicineName');
    const brandRes = findFieldValue(row, 'brandName');
    const genRes = findFieldValue(row, 'genericName');
    const mfgRes = findFieldValue(row, 'manufacturer');
    const catRes = findFieldValue(row, 'category');
    const batchRes = findFieldValue(row, 'batchNumber');
    const expRes = findFieldValue(row, 'expiryDate');
    const packRes = findFieldValue(row, 'packSize');
    const qtyRes = findFieldValue(row, 'quantity');
    const mrpRes = findFieldValue(row, 'mrp');
    const ptrRes = findFieldValue(row, 'ptr');
    const ptcRes = findFieldValue(row, 'ptc');
    const statusRes = findFieldValue(row, 'status');
    const schedRes = findFieldValue(row, 'schedule');

    [
      medRes,
      brandRes,
      genRes,
      mfgRes,
      catRes,
      batchRes,
      expRes,
      packRes,
      qtyRes,
      mrpRes,
      ptrRes,
      ptcRes,
      statusRes,
      schedRes,
    ].forEach((r) => {
      if (r.header) matchedSet.add(r.header);
    });

    const medicineName = String(medRes.value || brandRes.value || '').trim();
    if (!medicineName) {
      skippedRows += 1;
      return;
    }

    const quantity = Math.max(0, Math.round(parseNumber(qtyRes.value, 0)));
    const mrp = Math.max(0, parseNumber(mrpRes.value, 0));
    const ptr = Math.max(0, parseNumber(ptrRes.value, mrp > 0 ? +(mrp * 0.72).toFixed(2) : 0));
    const ptc = Math.max(0, parseNumber(ptcRes.value, mrp > 0 ? mrp : ptr));

    items.push({
      id: `xls-${Date.now()}-${idx}`,
      medicineName,
      brandName: String(brandRes.value || medicineName).trim(),
      genericName: String(genRes.value || '—').trim(),
      manufacturer: String(mfgRes.value || '—').trim(),
      category: String(catRes.value || 'General').trim(),
      batchNumber: String(batchRes.value || 'N/A').trim(),
      expiryDate: String(expRes.value || 'N/A').trim(),
      packSize: String(packRes.value || '1 Unit').trim(),
      quantity,
      mrp,
      ptr,
      ptc,
      status: deriveStatus(quantity, String(statusRes.value || '')),
      schedule: String(schedRes.value || 'Non-Scheduled').trim(),
    });
  });

  if (!items.length) {
    throw new Error('Could not find a "Medicine Name" or "Product Name" column. Please use the sample Excel template.');
  }

  return {
    items,
    matchedColumns: Array.from(matchedSet),
    skippedRows,
    fileName: file.name,
  };
}

export function downloadExcelTemplate(storeType: 'retail' | 'hospital') {
  const sampleRows = [
    {
      'Medicine Name': 'Dolo 650 Tablet',
      'Brand Name': 'Dolo 650',
      'Generic Name': 'Paracetamol IP 650 mg',
      Manufacturer: 'Micro Labs Ltd.',
      Category: 'Analgesic / Antipyretic',
      'Batch Number': 'DL26Z901',
      'Expiry Date': '09/2028',
      'Pack Size': '15 Tabs Strip',
      'Available Quantity': 120,
      MRP: 34.0,
      PTR: 24.5,
      PTC: 30.0,
      Schedule: 'Non-Scheduled',
    },
    {
      'Medicine Name': 'Augmentin 625 Duo Tablet',
      'Brand Name': 'Augmentin 625 Duo',
      'Generic Name': 'Amoxycillin 500mg + Clavulanic Acid 125mg',
      Manufacturer: 'GSK Pharma',
      Category: 'Antibiotic',
      'Batch Number': 'AG26M441',
      'Expiry Date': '12/2027',
      'Pack Size': '10 Tabs Strip',
      'Available Quantity': 45,
      MRP: 204.5,
      PTR: 146.0,
      PTC: 184.0,
      Schedule: 'H',
    },
    {
      'Medicine Name': 'Pan-D Capsule PR',
      'Brand Name': 'Pan-D',
      'Generic Name': 'Pantoprazole 40mg + Domperidone 30mg',
      Manufacturer: 'Alkem Laboratories',
      Category: 'Gastrointestinal',
      'Batch Number': 'PD26Q118',
      'Expiry Date': '06/2028',
      'Pack Size': '15 Caps Strip',
      'Available Quantity': 8,
      MRP: 218.0,
      PTR: 152.0,
      PTC: 196.0,
      Schedule: 'H',
    },
    {
      'Medicine Name': 'Paracetamol IV 100ml',
      'Brand Name': 'Kabimol IV',
      'Generic Name': 'Paracetamol 1000mg / 100ml',
      Manufacturer: 'Fresenius Kabi India',
      Category: 'Hospital / Injectable',
      'Batch Number': 'KM26V552',
      'Expiry Date': '08/2028',
      'Pack Size': '100 ml Bottle',
      'Available Quantity': 32,
      MRP: 312.0,
      PTR: 48.0,
      PTC: 145.0,
      Schedule: 'H (Hospital)',
    },
    {
      'Medicine Name': 'Ondem 4 Tablet',
      'Brand Name': 'Ondem 4',
      'Generic Name': 'Ondansetron IP 4 mg',
      Manufacturer: 'Alkem Laboratories',
      Category: 'Gastrointestinal',
      'Batch Number': 'ON26P210',
      'Expiry Date': '10/2028',
      'Pack Size': '10 Tabs Strip',
      'Available Quantity': 0,
      MRP: 54.0,
      PTR: 36.5,
      PTC: 48.0,
      Schedule: 'H',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleRows);
  ws['!cols'] = [
    { wch: 26 },
    { wch: 18 },
    { wch: 36 },
    { wch: 22 },
    { wch: 22 },
    { wch: 14 },
    { wch: 12 },
    { wch: 16 },
    { wch: 16 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 14 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Medicine_Stock');
  const fileName =
    storeType === 'hospital'
      ? 'UP_FSDA_Hospital_Pharmacy_Stock_Template.xlsx'
      : 'UP_FSDA_Medical_Store_Stock_Template.xlsx';
  XLSX.writeFile(wb, fileName);
}

export function exportStockToCsv(medicines: MedicineItem[], storeName: string, includeHospitalRates: boolean) {
  const rows = medicines.map((m) => {
    const base: Record<string, string | number> = {
      'Medicine Name': m.medicineName,
      'Brand Name': m.brandName,
      'Generic Name / Salt': m.genericName,
      Manufacturer: m.manufacturer,
      Category: m.category,
      Batch: m.batchNumber,
      Expiry: m.expiryDate,
      Pack: m.packSize,
      'Available Qty': m.quantity,
      MRP: m.mrp.toFixed(2),
    };
    if (includeHospitalRates) {
      base['PTR (Buy Price)'] = m.ptr.toFixed(2);
      base['PTC (Sell Price)'] = m.ptc.toFixed(2);
    }
    base['Status'] = m.status === 'available' ? 'Available' : m.status === 'low' ? 'Low Stock' : 'Out of Stock';
    return base;
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-stock.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
