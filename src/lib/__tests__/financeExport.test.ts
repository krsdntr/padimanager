import { describe, it, expect } from 'vitest';
import { buildTransactionsCsv, buildWhatsAppSummary } from '../financeExport';
import { PlantingCycle, Transaction } from '../../types';

describe('financeExport', () => {
  it('menghasilkan CSV dengan UTF-8 BOM, RFC 4180 quoting, dan proteksi formula injection', () => {
    const cycles: PlantingCycle[] = [
      {
        id: 'c1',
        variety_id: 'inpari-32',
        field_name: 'Petak Timur',
        start_date: '2026-06-01',
        field_area: 1,
        status: 'active',
      },
    ];
    const transactions: Transaction[] = [
      {
        id: 't1',
        cycle_id: 'c1',
        date: '2026-06-10T00:00:00.000Z',
        type: 'expense',
        category: 'pupuk',
        amount: 460000,
        quantity: 4,
        unit: 'sak',
        unit_price: 115000,
        description: '=SUM(A1), "Urea"',
      },
    ];

    const csv = buildTransactionsCsv(transactions, cycles, { 'inpari-32': 'Inpari 32' });
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Tanggal,Siklus,Jenis,Kategori,Keterangan,Qty,Satuan,Harga Satuan,Total');
    expect(csv).toContain('Petak Timur (Inpari 32)');
    expect(csv).toContain('"\'=SUM(A1), ""Urea"""');
    expect(csv).toContain(',4,sak,115000,460000');
  });

  it('menghasilkan ringkasan WhatsApp yang rapi dan lengkap', () => {
    const summary = buildWhatsAppSummary({
      title: 'Petak Timur (Inpari 32)',
      totalIncome: 37200000,
      totalExpense: 18000000,
      netProfit: 19200000,
      roi: 106.7,
      topExpenses: [{ name: 'Tenaga Kerja', value: 8000000 }],
      yieldKg: 6000,
      hppPerKg: 3000,
      fieldAreaHa: 1,
    });

    expect(summary).toContain('*Laporan Keuangan PadiManager*');
    expect(summary).toContain('Petak Timur (Inpari 32)');
    expect(summary).toContain('ROI: 106.7%');
    expect(summary).toContain('6.000 kg');
    expect(summary).toContain('Tenaga Kerja');
  });
});
