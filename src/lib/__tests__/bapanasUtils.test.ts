import { describe, it, expect } from 'vitest';
import {
  hasMissingLevelCommodity,
  matchBapanasProvince,
  normalizeProvinceName,
  resolveBapanasPrices,
} from '../bapanasUtils';

describe('bapanasUtils', () => {
  it('menormalisasi dan mencocokkan nama provinsi termasuk prefix DI/DKI', () => {
    expect(normalizeProvinceName('Provinsi Jawa Tengah')).toBe('jawa tengah');
    expect(normalizeProvinceName('Daerah Istimewa Yogyakarta')).toBe('yogyakarta');
    expect(normalizeProvinceName('DKI Jakarta')).toBe('jakarta');

    const provinces = [
      { id: 12, nama: 'Jawa Barat' },
      { id: 13, nama: 'Jawa Tengah' },
      { id: 14, nama: 'DI Yogyakarta' },
      { id: 11, nama: 'DKI Jakarta' },
    ];

    expect(matchBapanasProvince(provinces, 'Jawa Tengah')?.id).toBe(13);
    expect(matchBapanasProvince(provinces, 'Daerah Istimewa Yogyakarta')?.id).toBe(14);
    expect(matchBapanasProvince(provinces, 'Jakarta')?.id).toBe(11);
    expect(matchBapanasProvince(provinces, 'Tidak Ada')).toBeNull();
  });

  it('memakai harga yesterday tanpa -100% palsu saat today === 0 dan menghitung perubahan saat today > 0', () => {
    const level1 = [
      { id: 2, today: 0, yesterday: 7000, yesterday_date: '25-12-2026' },
      { id: 4, today: 8800, yesterday: 8000, today_date: '26-12-2026' },
    ];
    const level3 = [
      { id: 28, today: 13800, yesterday: 14000, today_date: '26-12-2026' },
      { id: 27, today: 0, yesterday: 16200, yesterday_date: '25-12-2026' },
    ];

    const res = resolveBapanasPrices(level1, level3);
    expect(res.items).toHaveLength(4);
    expect(res.items[0]).toMatchObject({ id: 'gkp', harga: 7000 });
    expect(res.items[0].perubahan).toBeUndefined();
    expect(res.items[1]).toMatchObject({ id: 'gkg', harga: 8800, perubahan: 10 });
    expect(res.items[2]).toMatchObject({ id: 'beras_medium', harga: 13800, perubahan: -1.4 });
    expect(res.items[3]).toMatchObject({ id: 'beras_premium', harga: 16200 });
    expect(res.dataDate).toBe('25-12-2026');
  });

  it('menggunakan fallback nasional jika komoditas bernilai 0 di provinsi tertentu', () => {
    const provinceL1 = [
      { id: 2, today: 0, yesterday: 0 },
      { id: 4, today: 0, yesterday: 8500 },
    ];
    const nationalL1 = [
      { id: 2, today: 0, yesterday: 7122, yesterday_date: '25-12-2026' },
    ];
    expect(hasMissingLevelCommodity(1, provinceL1)).toBe(true);

    const res = resolveBapanasPrices(provinceL1, [], nationalL1, []);
    expect(res.items.find((i) => i.id === 'gkp')?.harga).toBe(7122);
    expect(res.items.find((i) => i.id === 'gkg')?.harga).toBe(8500);
  });
});
