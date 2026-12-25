import { parseISO, startOfDay } from 'date-fns';
import { PlantingCycle, Task, Transaction, TransactionCategory, Variety } from '../types';

const CATEGORY_LABELS: Record<TransactionCategory, string> = {
  benih: 'Benih',
  pupuk: 'Pupuk',
  pestisida: 'Pestisida',
  tenaga_kerja: 'Tenaga Kerja',
  sewa_lahan: 'Sewa Lahan',
  panen: 'Hasil Panen',
  operasional: 'Operasional',
  lainnya: 'Lainnya',
};

export interface CycleAnalyticsItem {
  cycle: PlantingCycle;
  varietyName: string;
  yieldPotential: string;
  displayName: string;
  income: number;
  expense: number;
  profit: number;
  roi: number;
  costPerHa: number;
  yieldKg: number | null;
  yieldTonPerHa: number | null;
  hppPerKg: number | null;
  estimatedHppPerKg: number | null;
  dominantExpenseCategory: {
    category: TransactionCategory;
    label: string;
    amount: number;
    percent: number;
  } | null;
  overdueTasksCount: number;
  completedTasksCount: number;
  totalTasksCount: number;
  transactionCount: number;
}

export interface DynamicInsight {
  id: string;
  severity: 'success' | 'info' | 'warning' | 'danger';
  title: string;
  message: string;
}

const formatRp = (val: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);

export function computeCycleAnalytics(
  cycle: PlantingCycle,
  transactions: Transaction[],
  tasks: Task[],
  variety?: Variety,
  now: Date = new Date()
): CycleAnalyticsItem {
  const cycleTx = transactions.filter((t) => t.cycle_id === cycle.id);
  const cycleTasks = tasks.filter((t) => t.cycle_id === cycle.id);

  let income = 0;
  let expense = 0;
  const catTotals: Record<string, number> = {};

  for (const tx of cycleTx) {
    if (tx.type === 'income') {
      income += tx.amount;
    } else {
      expense += tx.amount;
      catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
    }
  }

  const profit = income - expense;
  const roi = expense > 0 ? (profit / expense) * 100 : 0;
  const costPerHa = cycle.field_area > 0 ? expense / cycle.field_area : 0;

  const hasYield =
    typeof cycle.actual_yield_kg === 'number' && cycle.actual_yield_kg > 0;
  const yieldKg = hasYield ? cycle.actual_yield_kg! : null;
  const yieldTonPerHa =
    hasYield && cycle.field_area > 0
      ? yieldKg! / 1000 / cycle.field_area
      : null;
  const hppPerKg = hasYield && expense > 0 ? expense / yieldKg! : null;
  const estimatedHppPerKg =
    !hasYield && cycle.status === 'active' && expense > 0 && cycle.field_area > 0
      ? expense / (cycle.field_area * 6000)
      : null;

  let dominantExpenseCategory: CycleAnalyticsItem['dominantExpenseCategory'] = null;
  if (expense > 0) {
    const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    if (sorted.length > 0) {
      const [cat, amt] = sorted[0];
      const typedCat = cat as TransactionCategory;
      dominantExpenseCategory = {
        category: typedCat,
        label: CATEGORY_LABELS[typedCat] || cat,
        amount: amt,
        percent: (amt / expense) * 100,
      };
    }
  }

  const todayStart = startOfDay(now).getTime();
  const overdueTasksCount =
    cycle.status === 'active'
      ? cycleTasks.filter(
          (t) =>
            !t.is_completed &&
            startOfDay(parseISO(t.scheduled_date)).getTime() < todayStart
        ).length
      : 0;
  const completedTasksCount = cycleTasks.filter((t) => t.is_completed).length;

  const varietyName = variety?.name || 'Varietas Tidak Dikenal';
  const displayName = cycle.field_name
    ? `${cycle.field_name} (${varietyName})`
    : varietyName;

  return {
    cycle,
    varietyName,
    yieldPotential: variety?.yield_potential || '-',
    displayName,
    income,
    expense,
    profit,
    roi,
    costPerHa,
    yieldKg,
    yieldTonPerHa,
    hppPerKg,
    estimatedHppPerKg,
    dominantExpenseCategory,
    overdueTasksCount,
    completedTasksCount,
    totalTasksCount: cycleTasks.length,
    transactionCount: cycleTx.length,
  };
}

export function generateDynamicInsights(items: CycleAnalyticsItem[]): DynamicInsight[] {
  const insights: DynamicInsight[] = [];
  if (items.length === 0) return insights;

  const activeItems = items.filter((i) => i.cycle.status === 'active');
  const harvestedWithYield = items.filter(
    (i) => i.cycle.status === 'harvested' && i.hppPerKg !== null
  );

  // 1. BEP / HPP Analysis
  if (harvestedWithYield.length > 0) {
    const latest = harvestedWithYield[0];
    const sellPrice = latest.cycle.selling_price_per_kg;
    if (sellPrice && sellPrice > 0 && latest.hppPerKg !== null) {
      const margin = sellPrice - latest.hppPerKg;
      insights.push({
        id: 'bep-actual',
        severity: margin >= 0 ? 'success' : 'danger',
        title:
          margin >= 0
            ? `Margin Positif di ${latest.displayName}`
            : `Harga Jual di Bawah HPP (${latest.displayName})`,
        message:
          margin >= 0
            ? `HPP produksi ${formatRp(latest.hppPerKg)}/kg vs harga jual ${formatRp(sellPrice)}/kg (margin +${formatRp(margin)}/kg).`
            : `HPP produksi ${formatRp(latest.hppPerKg)}/kg lebih tinggi dari harga jual ${formatRp(sellPrice)}/kg (${formatRp(margin)}/kg). Evaluasi biaya produksi musim berikutnya.`,
      });
    } else if (latest.hppPerKg !== null) {
      insights.push({
        id: 'bep-actual-no-price',
        severity: 'info',
        title: `HPP Aktual ${latest.displayName}`,
        message: `Biaya produksi Anda setara ${formatRp(latest.hppPerKg)}/kg gabah (${latest.yieldTonPerHa?.toFixed(2) ?? '-'} ton/Ha). Pastikan menjual di atas angka ini.`,
      });
    }
  } else {
    const activeWithEst = activeItems.find((i) => i.estimatedHppPerKg !== null);
    if (activeWithEst && activeWithEst.estimatedHppPerKg !== null) {
      insights.push({
        id: 'bep-projection',
        severity: 'info',
        title: `Proyeksi Titik Impas (${activeWithEst.displayName})`,
        message: `Dengan total biaya ${formatRp(activeWithEst.expense)} dan asumsi panen 6 ton/Ha, perkiraan HPP sementara adalah ${formatRp(activeWithEst.estimatedHppPerKg)}/kg.`,
      });
    }
  }

  // 2. Dominant expense warning (>40%)
  const highDom = items.find(
    (i) => i.dominantExpenseCategory && i.dominantExpenseCategory.percent > 40
  );
  if (highDom && highDom.dominantExpenseCategory) {
    const dom = highDom.dominantExpenseCategory;
    insights.push({
      id: 'dominant-expense',
      severity: 'warning',
      title: `Biaya ${dom.label} Mendominasi (${dom.percent.toFixed(0)}%)`,
      message: `Pada ${highDom.displayName}, pengeluaran ${dom.label.toLowerCase()} mencapai ${formatRp(dom.amount)} dari total ${formatRp(highDom.expense)}. Pertimbangkan efisiensi pada pos ini.`,
    });
  }

  // 3. Overdue tasks warning on active cycles
  const overdueTotal = activeItems.reduce((sum, i) => sum + i.overdueTasksCount, 0);
  if (overdueTotal > 0) {
    const affected = activeItems
      .filter((i) => i.overdueTasksCount > 0)
      .map((i) => i.displayName)
      .slice(0, 2)
      .join(', ');
    insights.push({
      id: 'overdue-tasks',
      severity: 'danger',
      title: `${overdueTotal} Tugas Perawatan Terlewat`,
      message: `Segera periksa jadwal pada ${affected}. Keterlambatan pemupukan atau pengendalian hama dapat menurunkan potensi hasil panen.`,
    });
  }

  // 4. Compare harvested cycles when >= 2
  const harvestedItems = items.filter((i) => i.cycle.status === 'harvested');
  if (harvestedItems.length >= 2) {
    const best = [...harvestedItems].sort((a, b) => {
      if (a.yieldTonPerHa !== null && b.yieldTonPerHa !== null) {
        return b.yieldTonPerHa - a.yieldTonPerHa;
      }
      return b.roi - a.roi;
    })[0];
    insights.push({
      id: 'best-cycle',
      severity: 'success',
      title: `Performa Terbaik: ${best.displayName}`,
      message:
        best.yieldTonPerHa !== null
          ? `Mencapai produktivitas ${best.yieldTonPerHa.toFixed(2)} ton/Ha dengan ROI ${best.roi.toFixed(1)}%.`
          : `Mencapai ROI tertinggi sebesar ${best.roi.toFixed(1)}% (profit ${formatRp(best.profit)}).`,
    });
  }

  // 5. Reminder if active cycle has no transactions
  const unrecordedActive = activeItems.filter((i) => i.transactionCount === 0);
  if (unrecordedActive.length > 0) {
    insights.push({
      id: 'missing-finance',
      severity: 'info',
      title: 'Catat Pengeluaran Musim Berjalan',
      message: `${unrecordedActive[0].displayName} belum memiliki catatan transaksi keuangan. Catat benih, pupuk, dan upah agar perhitungan HPP/kg akurat.`,
    });
  }

  return insights.slice(0, 5);
}
