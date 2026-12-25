import { format, parseISO } from 'date-fns';
import { PlantingCycle, Transaction } from '../types';

function escapeCsvCell(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  let str = String(value);
  // Protect against CSV formula injection in spreadsheet apps
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  cycles: PlantingCycle[],
  varietiesMap: Record<string, string>
): string {
  const header = [
    'Tanggal',
    'Siklus',
    'Jenis',
    'Kategori',
    'Keterangan',
    'Qty',
    'Satuan',
    'Harga Satuan',
    'Total',
  ].join(',');

  const rows = transactions
    .slice()
    .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime())
    .map((tx) => {
      const cycle = cycles.find((c) => c.id === tx.cycle_id);
      const cycleLabel = cycle
        ? cycle.field_name
          ? `${cycle.field_name} (${varietiesMap[cycle.variety_id] || cycle.variety_id})`
          : varietiesMap[cycle.variety_id] || cycle.variety_id
        : 'Umum';

      return [
        escapeCsvCell(format(parseISO(tx.date), 'yyyy-MM-dd')),
        escapeCsvCell(cycleLabel),
        escapeCsvCell(tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'),
        escapeCsvCell(tx.category.replace('_', ' ')),
        escapeCsvCell(tx.description),
        escapeCsvCell(tx.quantity),
        escapeCsvCell(tx.unit),
        escapeCsvCell(tx.unit_price),
        escapeCsvCell(tx.amount),
      ].join(',');
    });

  return `\uFEFF${[header, ...rows].join('\r\n')}`;
}

export function buildWhatsAppSummary(params: {
  title: string;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  roi: number;
  topExpenses: Array<{ name: string; value: number }>;
  yieldKg?: number;
  hppPerKg?: number;
  fieldAreaHa?: number;
}): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const lines: string[] = [
    `*Laporan Keuangan PadiManager*`,
    `Siklus: ${params.title}`,
  ];

  if (params.fieldAreaHa && params.fieldAreaHa > 0) {
    lines.push(`Luas Lahan: ${params.fieldAreaHa.toFixed(2)} Ha`);
  }

  lines.push(
    '',
    `Pemasukan: ${fmt(params.totalIncome)}`,
    `Pengeluaran: ${fmt(params.totalExpense)}`,
    `Laba Bersih: ${fmt(params.netProfit)}`,
    `ROI: ${params.roi.toFixed(1)}%`
  );

  if (params.yieldKg && params.yieldKg > 0) {
    lines.push(`Hasil Panen: ${params.yieldKg.toLocaleString('id-ID')} kg`);
  }
  if (params.hppPerKg && params.hppPerKg > 0) {
    lines.push(`HPP / kg (BEP): ${fmt(params.hppPerKg)}/kg`);
  }

  if (params.topExpenses.length > 0) {
    lines.push('', '*Pengeluaran Terbesar:*');
    for (const item of params.topExpenses.slice(0, 3)) {
      lines.push(`- ${item.name}: ${fmt(item.value)}`);
    }
  }

  lines.push('', '_Dibuat dengan PadiManager_');
  return lines.join('\n');
}
