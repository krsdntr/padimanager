import { describe, it, expect } from 'vitest';
import {
  diagnoseSymptoms,
  searchFertilizers,
  searchPestsDiseases,
  searchVarieties,
} from '../diagnosisUtils';
import { FERTILIZERS, PESTS_DISEASES, VARIETIES } from '../../data/knowledgeBase';

describe('diagnosisUtils', () => {
  it('mendiagnosis penggerek batang (sundep/beluk) dari tag gejala yang cocok', () => {
    const res = diagnoseSymptoms('malai', ['malai_putih_beluk', 'pucuk_kering_sundep']);
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].id).toBe('penggerek-batang');
    expect(res[0].score).toBeGreaterThanOrEqual(80);
  });

  it('mendiagnosis penyakit blas dan defisiensi urea', () => {
    const blas = diagnoseSymptoms('daun', ['bercak_belah_ketupat', 'leher_malai_patah']);
    expect(blas[0].id).toBe('penyakit-blas');

    const urea = diagnoseSymptoms('daun', ['daun_bawah_kuning']);
    expect(urea.some((r) => r.kind === 'deficiency' && r.id === 'def-urea')).toBe(true);
  });

  it('mengembalikan array kosong bila belum ada gejala dipilih', () => {
    expect(diagnoseSymptoms('daun', [])).toEqual([]);
  });

  it('mencari lintas nama lokal, gejala, ketahanan, dan solusi', () => {
    expect(searchPestsDiseases(PESTS_DISEASES, 'sundep').some((p) => p.id === 'penggerek-batang')).toBe(true);
    expect(searchPestsDiseases(PESTS_DISEASES, 'belah ketupat').some((p) => p.id === 'penyakit-blas')).toBe(true);
    expect(searchPestsDiseases(PESTS_DISEASES, 'kresek').some((p) => p.id === 'hawar-daun-bakteri')).toBe(true);
    expect(searchFertilizers(FERTILIZERS, 'daun bawah').some((f) => f.id === 'urea')).toBe(true);
    expect(searchVarieties(VARIETIES, 'tungro').some((v) => v.id === 'tukad-petanu')).toBe(true);
  });
});
