export interface SprayMixInput {
  areaHa: number;
  tankSizeLiters: number;
  sprayVolumePerHa: number;
  dosageMode: 'per_liter' | 'per_tank' | 'per_ha';
  dosageValue: number;
  dosageUnit: 'ml' | 'gram';
}

export interface SprayMixResult {
  totalWaterLiters: number;
  totalTanks: number;
  dosagePerTank: number;
  approxCapsPerTank: number; // asumsi 1 tutup standar ~10 ml / 10 gram
  totalProductNeeded: number;
  unit: 'ml' | 'gram';
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function calculateSprayMix(input: SprayMixInput): SprayMixResult {
  const area = Math.max(0, Number.isFinite(input.areaHa) ? input.areaHa : 0);
  const tankSize = Math.max(1, Number.isFinite(input.tankSizeLiters) ? input.tankSizeLiters : 16);
  const volPerHa = Math.max(0, Number.isFinite(input.sprayVolumePerHa) ? input.sprayVolumePerHa : 0);
  const dose = Math.max(0, Number.isFinite(input.dosageValue) ? input.dosageValue : 0);

  const totalWaterLiters = r1(area * volPerHa);
  const totalTanks = area > 0 && volPerHa > 0 ? Math.max(1, Math.ceil(totalWaterLiters / tankSize)) : 0;

  let dosagePerTank = 0;
  let totalProductNeeded = 0;

  if (input.dosageMode === 'per_liter') {
    dosagePerTank = r1(dose * tankSize);
    totalProductNeeded = r1(dose * totalWaterLiters);
  } else if (input.dosageMode === 'per_tank') {
    dosagePerTank = r1(dose);
    totalProductNeeded = r1(dose * totalTanks);
  } else {
    totalProductNeeded = r1(dose * area);
    dosagePerTank = totalTanks > 0 ? r1(totalProductNeeded / totalTanks) : 0;
  }

  return {
    totalWaterLiters,
    totalTanks,
    dosagePerTank,
    approxCapsPerTank: r1(dosagePerTank / 10),
    totalProductNeeded,
    unit: input.dosageUnit,
  };
}

export interface BwdScaleInfo {
  scale: 2 | 3 | 4 | 5;
  label: string;
  hex: string;
  description: string;
}

export const BWD_SCALES: BwdScaleInfo[] = [
  {
    scale: 2,
    label: 'Skala 2 (Kuning Pucat)',
    hex: '#92a82e',
    description: 'Daun sangat pucat kekuningan — tanaman kekurangan Nitrogen cukup berat.',
  },
  {
    scale: 3,
    label: 'Skala 3 (Hijau Muda)',
    hex: '#67942a',
    description: 'Hijau muda agak kekuningan — perlu tambahan Urea segera.',
  },
  {
    scale: 4,
    label: 'Skala 4 (Hijau Sedang)',
    hex: '#3f7622',
    description: 'Hijau segar ideal — cukup untuk target hasil standar.',
  },
  {
    scale: 5,
    label: 'Skala 5 (Hijau Tua)',
    hex: '#22521b',
    description: 'Hijau sangat gelap — Nitrogen sudah cukup/berlebih.',
  },
];

export interface BwdRecommendation {
  status: 'kurang' | 'cukup' | 'berlebih';
  ureaPerHaKg: number;
  ureaTotalKg: number;
  title: string;
  advice: string;
}

export function getBwdRecommendation(
  scale: 2 | 3 | 4 | 5,
  areaHa: number,
  targetYield: 'standard' | 'high' = 'standard'
): BwdRecommendation {
  const safeArea = Math.max(0, Number.isFinite(areaHa) ? areaHa : 0);

  let ureaPerHaKg = 0;
  let status: BwdRecommendation['status'] = 'cukup';
  let title = '';
  let advice = '';

  if (scale <= 3) {
    status = 'kurang';
    ureaPerHaKg = targetYield === 'high' ? (scale === 2 ? 100 : 75) : (scale === 2 ? 75 : 50);
    title = 'Tambahkan Pupuk Urea';
    advice = `Warna daun di bawah ambang ideal. Berikan Urea susulan dalam kondisi air macak-macak agar cepat terserap.`;
  } else if (scale === 4) {
    if (targetYield === 'high') {
      status = 'kurang';
      ureaPerHaKg = 50;
      title = 'Tambahan Ringan untuk Target Tinggi';
      advice = 'Untuk target panen tinggi (>7 ton/Ha), masih aman ditambah Urea tipis 50 kg/Ha bila belum masuk fase bunting akhir.';
    } else {
      status = 'cukup';
      ureaPerHaKg = 0;
      title = 'Nitrogen Sudah Optimal';
      advice = 'Tidak perlu tambahan Urea saat ini. Pantau ulang 7–10 hari lagi dan cukupi kebutuhan Kalium/pengairan.';
    }
  } else {
    status = 'berlebih';
    ureaPerHaKg = 0;
    title = 'Stop Pemberian Urea';
    advice = 'Nitrogen sudah berlebih. Penambahan Urea justru membuat batang lunak mudah rebah dan mengundang serangan wereng/kresek.';
  }

  return {
    status,
    ureaPerHaKg,
    ureaTotalKg: r1(ureaPerHaKg * safeArea),
    title,
    advice,
  };
}

export interface ProfitSharePreset {
  id: 'maro' | 'mertelu_penggarap' | 'mertelu_pemilik' | 'mrapat' | 'custom';
  label: string;
  ownerPercent: number;
  desc: string;
}

export const PROFIT_SHARE_PRESETS: ProfitSharePreset[] = [
  { id: 'maro', label: 'Maro (50 : 50)', ownerPercent: 50, desc: 'Bagi dua rata pemilik & penggarap' },
  { id: 'mertelu_penggarap', label: 'Mertelu (1/3 : 2/3)', ownerPercent: 33.3, desc: 'Pemilik 1/3, penggarap 2/3' },
  { id: 'mertelu_pemilik', label: 'Mertelu (2/3 : 1/3)', ownerPercent: 66.7, desc: 'Pemilik 2/3, penggarap 1/3' },
  { id: 'mrapat', label: 'Mrapat (3/4 : 1/4)', ownerPercent: 75, desc: 'Pemilik 3/4, penggarap 1/4' },
  { id: 'custom', label: 'Kustom', ownerPercent: 50, desc: 'Atur persentase sendiri' },
];

export interface ProfitShareInput {
  grossIncome: number;
  productionCost: number;
  ownerPercent: number; // 0-100
  deductCostFirst: boolean;
  grainPricePerKg?: number;
}

export interface ProfitShareResult {
  distributablePool: number;
  ownerShareRp: number;
  tenantGrossRp: number;
  tenantNetRp: number;
  ownerGrainKg: number | null;
  tenantGrainKg: number | null;
}

export function calculateProfitSharing(input: ProfitShareInput): ProfitShareResult {
  const gross = Math.max(0, Number.isFinite(input.grossIncome) ? input.grossIncome : 0);
  const cost = Math.max(0, Number.isFinite(input.productionCost) ? input.productionCost : 0);
  const ownerPct = Math.min(100, Math.max(0, Number.isFinite(input.ownerPercent) ? input.ownerPercent : 50));
  const ownerRatio = ownerPct / 100;

  const distributablePool = input.deductCostFirst ? gross - cost : gross;
  const ownerShareRp = Math.round(distributablePool * ownerRatio);
  const tenantGrossRp = Math.round(distributablePool - ownerShareRp);
  const tenantNetRp = input.deductCostFirst ? tenantGrossRp : Math.round(tenantGrossRp - cost);

  const price = input.grainPricePerKg && input.grainPricePerKg > 0 ? input.grainPricePerKg : 0;

  return {
    distributablePool: Math.round(distributablePool),
    ownerShareRp,
    tenantGrossRp,
    tenantNetRp,
    ownerGrainKg: price > 0 ? Math.round(ownerShareRp / price) : null,
    tenantGrainKg: price > 0 ? Math.round(tenantGrossRp / price) : null,
  };
}

export function buildProfitShareWhatsAppText(params: {
  schemeLabel: string;
  grossIncome: number;
  productionCost: number;
  deductCostFirst: boolean;
  result: ProfitShareResult;
}): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const lines = [
    '*Perhitungan Bagi Hasil Sawah (PadiManager)*',
    `Skema: ${params.schemeLabel}`,
    `Metode: ${params.deductCostFirst ? 'Potong biaya produksi dulu' : 'Bagi dari hasil kotor (biaya ditanggung penggarap)'}`,
    '',
    `Hasil Kotor: ${fmt(params.grossIncome)}`,
    `Biaya Produksi: ${fmt(params.productionCost)}`,
    `Bagian Pemilik Lahan: ${fmt(params.result.ownerShareRp)}${params.result.ownerGrainKg !== null ? ` (~${params.result.ownerGrainKg.toLocaleString('id-ID')} kg)` : ''}`,
    `Bagian Penggarap (Bersih): ${fmt(params.result.tenantNetRp)}${params.result.tenantGrainKg !== null ? ` (~${params.result.tenantGrainKg.toLocaleString('id-ID')} kg kotor)` : ''}`,
    '',
    '_Dibuat dengan PadiManager_',
  ];

  return lines.join('\n');
}
