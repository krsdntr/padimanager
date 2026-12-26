import { describe, it, expect } from 'vitest';
import { PESTICIDE_CATALOG, checkPesticideRotation } from '../pesticideUtils';
import { FieldLog } from '../../types';

function makeSprayLog(id: string, date: string, iracGroup: string): FieldLog {
  return {
    id,
    cycle_id: 'c1',
    date,
    type: 'pesticide',
    title: `Semprot ${iracGroup}`,
    notes: '',
    irac_group: iracGroup,
  };
}

describe('pesticideUtils', () => {
  it('aman pada aplikasi pertama atau saat menggunakan agen hayati/BIO', () => {
    expect(checkPesticideRotation([], 'IRAC 4A').status).toBe('safe');
    expect(
      checkPesticideRotation([makeSprayLog('1', '2026-06-01', 'IRAC 4A')], 'BIO').status
    ).toBe('safe');
  });

  it('memperingatkan 1x pengulangan dan bahaya >=2x berturut-turut', () => {
    const onePrev = [makeSprayLog('1', '2026-06-01', 'IRAC 4A')];
    const warn = checkPesticideRotation(onePrev, 'IRAC 4A');
    expect(warn.status).toBe('warning');
    expect(warn.consecutiveCount).toBe(1);
    expect(warn.suggestedAlternatives.length).toBeGreaterThan(0);

    const twoPrev = [
      makeSprayLog('1', '2026-06-01', 'IRAC 4A'),
      makeSprayLog('2', '2026-06-10', 'IRAC 4A'),
    ];
    const danger = checkPesticideRotation(twoPrev, 'IRAC 4A');
    expect(danger.status).toBe('danger');
    expect(danger.consecutiveCount).toBe(2);
  });

  it('menandai aman bila petani sudah merotasi ke golongan lain', () => {
    const rotated = [
      makeSprayLog('1', '2026-06-01', 'IRAC 4A'),
      makeSprayLog('2', '2026-06-10', 'IRAC 16'),
    ];
    const res = checkPesticideRotation(rotated, 'IRAC 4A');
    expect(res.status).toBe('safe');
  });

  it('menyediakan katalog pestisida lengkap beserta contoh merk dagang dan dosis', () => {
    expect(PESTICIDE_CATALOG.length).toBe(17);
    for (const item of PESTICIDE_CATALOG) {
      expect(item.exampleBrands.length).toBeGreaterThan(0);
      expect(item.dosageGuide.length).toBeGreaterThan(0);
      expect(item.applicationNote.length).toBeGreaterThan(0);
    }
    expect(checkPesticideRotation([makeSprayLog('1', '2026-06-01', 'MOLL')], 'MOLL').status).toBe('safe');
  });
});
