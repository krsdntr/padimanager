import { describe, it, expect } from 'vitest';
import {
  calculateInputs,
  convertAreaToHa,
  formatAreaDisplay,
  generateCycleTasks,
  getTransactionPresetForTask,
} from '../agronomyUtils';
import { PlantingCycle, Variety } from '../../types';

const sampleVariety: Variety = {
  id: 'inpari-32',
  name: 'Inpari 32',
  category: 'Inpari',
  description: 'desc',
  harvest_age: 120,
  yield_potential: '8.42 ton/Ha',
  elevation_suitability: '0-600 mdpl',
  resistance: [],
};

describe('agronomyUtils', () => {
  it('mengonversi semua 6 satuan luas lokal Indonesia ke Hektar secara akurat', () => {
    expect(convertAreaToHa(1, 'ha')).toBe(1);
    expect(convertAreaToHa(10000, 'm2')).toBe(1);
    expect(convertAreaToHa(100, 'are')).toBe(1);
    expect(convertAreaToHa(500, 'bata')).toBe(0.7);
    expect(convertAreaToHa(25, 'rantai')).toBe(1);
    expect(convertAreaToHa(1, 'bahu')).toBeCloseTo(0.7097, 4);
    expect(convertAreaToHa(-5, 'ha')).toBe(0);
    expect(convertAreaToHa(Number.NaN, 'bata')).toBe(0);
  });

  it('memformat tampilan luas lahan sesuai satuan input', () => {
    expect(formatAreaDisplay(0.7, 500, 'bata')).toContain('500 bata');
    expect(formatAreaDisplay(0.7, 500, 'bata')).toContain('Ha');
    expect(formatAreaDisplay(1.25, 1.25, 'ha')).toBe('1,25 Ha');
  });

  it('menghitung kebutuhan input sinkron antara kalkulator dan jadwal (Tapin & Tabela)', () => {
    const tapinInputs = calculateInputs(1, 'tapin');
    const tabelaInputs = calculateInputs(1, 'tabela');
    expect(tapinInputs.seedKg).toBe(25);
    expect(tabelaInputs.seedKg).toBe(40);
    expect(tapinInputs.ureaTotalKg).toBe(
      tapinInputs.ureaStage1Kg + tapinInputs.ureaStage2Kg + tapinInputs.ureaStage3Kg
    );
    expect(tapinInputs.npkTotalKg).toBe(
      tapinInputs.npkStage1Kg + tapinInputs.npkStage2Kg
    );

    const tapinCycle: PlantingCycle = {
      id: 'c-tapin',
      variety_id: 'inpari-32',
      start_date: '2026-06-01',
      field_area: 1,
      status: 'active',
      field_name: 'Petak Timur',
      planting_method: 'tapin',
    };
    const tapinTasks = generateCycleTasks(tapinCycle, sampleVariety);
    expect(tapinTasks.some((t) => t.day_offset === -14)).toBe(true);
    expect(tapinTasks.some((t) => t.description.includes(`SP-36 (${tapinInputs.sp36Kg} kg)`))).toBe(true);
    expect(tapinTasks.some((t) => t.description.includes(`Urea (${tapinInputs.ureaStage1Kg} kg)`))).toBe(true);
    expect(tapinTasks.some((t) => t.description.includes(`KCl (${tapinInputs.kclKg} kg)`))).toBe(true);
    expect(tapinTasks.some((t) => t.day_offset === 50)).toBe(true);

    const tabelaTasks = generateCycleTasks(
      { ...tapinCycle, planting_method: 'tabela' },
      sampleVariety
    );
    expect(tabelaTasks.some((t) => t.day_offset === -7)).toBe(true);
    expect(tabelaTasks.some((t) => t.description.includes(`(${tabelaInputs.seedKg} kg)`))).toBe(true);
  });

  it('membuat preset transaksi keuangan sesuai jenis tugas', () => {
    const baseTask = {
      id: 't1',
      cycle_id: 'c1',
      day_offset: 14,
      scheduled_date: '2026-06-15T00:00:00.000Z',
      title: 'Pemupukan Susulan 1',
      description: 'desc',
      is_completed: true,
    };

    expect(getTransactionPresetForTask({ ...baseTask, type: 'fertilizer' })).toMatchObject({
      type: 'expense',
      category: 'pupuk',
      cycle_id: 'c1',
      task_id: 't1',
    });
    expect(getTransactionPresetForTask({ ...baseTask, type: 'pest_control' }).category).toBe('pestisida');
    expect(getTransactionPresetForTask({ ...baseTask, type: 'weeding' }).category).toBe('tenaga_kerja');
    expect(getTransactionPresetForTask({ ...baseTask, type: 'water' }).category).toBe('operasional');
    expect(getTransactionPresetForTask({ ...baseTask, type: 'harvest' })).toMatchObject({
      type: 'income',
      category: 'panen',
    });
  });
});
