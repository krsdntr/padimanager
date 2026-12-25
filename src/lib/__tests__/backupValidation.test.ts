import { describe, it, expect } from 'vitest';
import { validateBackupData } from '../backupValidation';

describe('backupValidation', () => {
  const validBackup = {
    cycles: [
      {
        id: 'c1',
        variety_id: 'inpari-32',
        start_date: '2026-06-01',
        field_area: 1.5,
        status: 'active',
      },
    ],
    tasks: [
      {
        id: 't1',
        cycle_id: 'c1',
        day_offset: 0,
        scheduled_date: '2026-06-01T00:00:00.000Z',
        type: 'water',
        title: 'Pengairan Awal',
        description: 'Cukup air',
        is_completed: false,
      },
    ],
    transactions: [
      {
        id: 'tx1',
        cycle_id: 'c1',
        date: '2026-06-01T00:00:00.000Z',
        type: 'expense',
        category: 'benih',
        amount: 250000,
        description: 'Beli benih',
      },
    ],
  };

  it('menerima backup valid lengkap', () => {
    const res = validateBackupData(validBackup);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.data.cycles).toHaveLength(1);
      expect(res.data.tasks).toHaveLength(1);
      expect(res.data.transactions).toHaveLength(1);
    }
  });

  it('menerima backup lama tanpa field transactions', () => {
    const res = validateBackupData({
      cycles: validBackup.cycles,
      tasks: validBackup.tasks,
    });
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.data.transactions).toEqual([]);
    }
  });

  it('menolak JSON non-objek atau field wajib hilang', () => {
    expect(validateBackupData(null).valid).toBe(false);
    expect(validateBackupData([]).valid).toBe(false);
    expect(validateBackupData({ cycles: [] }).valid).toBe(false);
    expect(validateBackupData({ tasks: [] }).valid).toBe(false);
  });

  it('menolak nilai field_area atau amount negatif / status tidak valid', () => {
    expect(
      validateBackupData({
        ...validBackup,
        cycles: [{ ...validBackup.cycles[0], field_area: -1 }],
      }).valid
    ).toBe(false);
    expect(
      validateBackupData({
        ...validBackup,
        cycles: [{ ...validBackup.cycles[0], status: 'unknown' }],
      }).valid
    ).toBe(false);
    expect(
      validateBackupData({
        ...validBackup,
        transactions: [{ ...validBackup.transactions[0], amount: -500 }],
      }).valid
    ).toBe(false);
    expect(
      validateBackupData({
        ...validBackup,
        tasks: [{ ...validBackup.tasks[0], is_completed: 'yes' }],
      }).valid
    ).toBe(false);
  });

  it('menerima field opsional Tahap 2 yang valid dan menolak nilai tidak valid', () => {
    const res = validateBackupData({
      ...validBackup,
      cycles: [
        {
          ...validBackup.cycles[0],
          field_name: 'Petak Timur',
          area_input_value: 500,
          area_input_unit: 'bata',
          planting_method: 'tapin',
          actual_yield_kg: 6200,
          grain_type: 'GKP',
          moisture_percent: 22,
          selling_price_per_kg: 6200,
        },
      ],
      transactions: [
        {
          ...validBackup.transactions[0],
          quantity: 4,
          unit: 'sak',
          unit_price: 115000,
        },
      ],
    });
    expect(res.valid).toBe(true);

    expect(
      validateBackupData({
        ...validBackup,
        cycles: [{ ...validBackup.cycles[0], moisture_percent: 150 }],
      }).valid
    ).toBe(false);

    expect(
      validateBackupData({
        ...validBackup,
        cycles: [{ ...validBackup.cycles[0], grain_type: 'INVALID' }],
      }).valid
    ).toBe(false);
  });

  it('menerima backup dengan field_logs valid dan menolak log tidak lengkap', () => {
    const res = validateBackupData({
      ...validBackup,
      field_logs: [
        {
          id: 'log-1',
          cycle_id: 'c1',
          date: '2026-06-15T00:00:00.000Z',
          type: 'pesticide',
          title: 'Semprot Imidakloprid',
          notes: 'Pangkal batang',
          irac_group: 'IRAC 4A',
        },
      ],
    });
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.data.field_logs).toHaveLength(1);
    }

    expect(
      validateBackupData({
        ...validBackup,
        field_logs: [{ id: 'log-1', cycle_id: 'c1', date: '2026-06-15', type: 'invalid', title: 'x', notes: '' }],
      }).valid
    ).toBe(false);
  });
});
