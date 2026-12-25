import { describe, it, expect } from 'vitest';
import { computeCycleAnalytics, generateDynamicInsights } from '../analyticsUtils';
import { PlantingCycle, Task, Transaction, Variety } from '../../types';

const variety: Variety = {
  id: 'inpari-32',
  name: 'Inpari 32',
  category: 'Inpari',
  description: '',
  harvest_age: 120,
  yield_potential: '8.42 ton/Ha',
  elevation_suitability: '0-600 mdpl',
  resistance: [],
};

describe('analyticsUtils', () => {
  it('menghitung produktivitas ton/Ha, HPP/kg, dan kategori biaya dominan dengan tepat', () => {
    const cycle: PlantingCycle = {
      id: 'c1',
      variety_id: 'inpari-32',
      field_name: 'Petak 1',
      start_date: '2026-01-01',
      field_area: 2,
      status: 'harvested',
      actual_yield_kg: 12000,
      grain_type: 'GKP',
      selling_price_per_kg: 6200,
    };

    const transactions: Transaction[] = [
      {
        id: 'tx1',
        cycle_id: 'c1',
        date: '2026-01-10',
        type: 'expense',
        category: 'tenaga_kerja',
        amount: 20000000,
        description: 'Upah tanam & panen',
      },
      {
        id: 'tx2',
        cycle_id: 'c1',
        date: '2026-01-20',
        type: 'expense',
        category: 'pupuk',
        amount: 16000000,
        description: 'Pupuk',
      },
      {
        id: 'tx3',
        cycle_id: 'c1',
        date: '2026-05-01',
        type: 'income',
        category: 'panen',
        amount: 74400000,
        description: 'Jual GKP',
      },
    ];

    const res = computeCycleAnalytics(cycle, transactions, [], variety);
    expect(res.expense).toBe(36000000);
    expect(res.income).toBe(74400000);
    expect(res.profit).toBe(38400000);
    expect(res.yieldTonPerHa).toBe(6);
    expect(res.hppPerKg).toBe(3000);
    expect(res.dominantExpenseCategory?.category).toBe('tenaga_kerja');
    expect(res.dominantExpenseCategory?.percent).toBeCloseTo(55.56, 1);

    const insights = generateDynamicInsights([res]);
    expect(insights.some((i) => i.id === 'bep-actual' && i.severity === 'success')).toBe(true);
    expect(insights.some((i) => i.id === 'dominant-expense')).toBe(true);
  });

  it('menghitung proyeksi HPP sementara dan peringatan tugas terlambat pada siklus aktif', () => {
    const cycle: PlantingCycle = {
      id: 'c2',
      variety_id: 'inpari-32',
      field_name: 'Petak 2',
      start_date: '2026-06-01',
      field_area: 1,
      status: 'active',
    };
    const tx: Transaction[] = [
      {
        id: 'tx1',
        cycle_id: 'c2',
        date: '2026-06-01',
        type: 'expense',
        category: 'benih',
        amount: 12000000,
        description: 'Modal awal',
      },
    ];
    const tasks: Task[] = [
      {
        id: 't1',
        cycle_id: 'c2',
        day_offset: 14,
        scheduled_date: '2026-06-05T00:00:00.000Z',
        type: 'fertilizer',
        title: 'Pemupukan 1',
        description: '',
        is_completed: false,
      },
    ];

    const res = computeCycleAnalytics(cycle, tx, tasks, variety, new Date('2026-06-10T10:00:00'));
    expect(res.estimatedHppPerKg).toBe(2000);
    expect(res.overdueTasksCount).toBe(1);

    const insights = generateDynamicInsights([res]);
    expect(insights.some((i) => i.id === 'bep-projection')).toBe(true);
    expect(insights.some((i) => i.id === 'overdue-tasks')).toBe(true);
  });
});
