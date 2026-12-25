export interface BapanasProvince {
  id: number;
  nama: string;
}

export interface BapanasRawRow {
  id: number;
  name?: string;
  today?: number;
  yesterday?: number;
  today_date?: string | null;
  yesterday_date?: string | null;
}

export interface ParsedBapanasPriceItem {
  id: string;
  komoditas: string;
  subtitle: string;
  harga: number;
  perubahan?: number;
}

interface CommoditySpec {
  level: 1 | 3;
  bapanasId: number;
  id: string;
  komoditas: string;
  subtitle: string;
}

export const BAPANAS_TARGET_COMMODITIES: CommoditySpec[] = [
  {
    level: 1,
    bapanasId: 2,
    id: 'gkp',
    komoditas: 'Gabah Kering Panen (GKP)',
    subtitle: 'Tingkat Petani / kg',
  },
  {
    level: 1,
    bapanasId: 4,
    id: 'gkg',
    komoditas: 'Gabah Kering Giling (GKG)',
    subtitle: 'Tingkat Penggilingan / kg',
  },
  {
    level: 3,
    bapanasId: 28,
    id: 'beras_medium',
    komoditas: 'Beras Medium',
    subtitle: 'Tingkat Konsumen / kg',
  },
  {
    level: 3,
    bapanasId: 27,
    id: 'beras_premium',
    komoditas: 'Beras Premium',
    subtitle: 'Tingkat Konsumen / kg',
  },
];

export function normalizeProvinceName(name: string): string {
  return String(name || '')
    .toLowerCase()
    .replace(/\b(provinsi|daerah istimewa|daerah khusus ibukota|dki|di)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matchBapanasProvince(
  provinces: BapanasProvince[],
  query: string
): BapanasProvince | null {
  const normQuery = normalizeProvinceName(query);
  if (!normQuery) return null;

  return (
    provinces.find((p) => normalizeProvinceName(p.nama) === normQuery) ||
    provinces.find((p) => {
      const np = normalizeProvinceName(p.nama);
      return Boolean(np) && (np.includes(normQuery) || normQuery.includes(np));
    }) ||
    null
  );
}

function findValidCommodity(
  spec: CommoditySpec,
  rows: BapanasRawRow[]
): { item: ParsedBapanasPriceItem; dataDate: string | null } | null {
  const row = rows.find((r) => Number(r?.id) === spec.bapanasId);
  if (!row) return null;

  const today = Number(row.today || 0);
  const yesterday = Number(row.yesterday || 0);
  const harga = today > 0 ? today : yesterday;

  if (!Number.isFinite(harga) || harga <= 0) return null;

  const hasValidChange = today > 0 && yesterday > 0;
  const perubahan = hasValidChange
    ? Math.round(((today - yesterday) / yesterday) * 1000) / 10
    : undefined;

  const dataDate =
    today > 0
      ? row.today_date || row.yesterday_date || null
      : row.yesterday_date || null;

  return {
    item: {
      id: spec.id,
      komoditas: spec.komoditas,
      subtitle: spec.subtitle,
      harga: Math.round(harga),
      ...(perubahan !== undefined ? { perubahan } : {}),
    },
    dataDate,
  };
}

export function hasMissingLevelCommodity(
  level: 1 | 3,
  rows: BapanasRawRow[]
): boolean {
  return BAPANAS_TARGET_COMMODITIES.some(
    (spec) => spec.level === level && !findValidCommodity(spec, rows)
  );
}

export function resolveBapanasPrices(
  level1Primary: BapanasRawRow[],
  level3Primary: BapanasRawRow[],
  level1Fallback?: BapanasRawRow[] | null,
  level3Fallback?: BapanasRawRow[] | null
): { items: ParsedBapanasPriceItem[]; dataDate: string | null } {
  const items: ParsedBapanasPriceItem[] = [];
  let dataDate: string | null = null;

  for (const spec of BAPANAS_TARGET_COMMODITIES) {
    const primary = spec.level === 1 ? level1Primary : level3Primary;
    const fallback = spec.level === 1 ? level1Fallback : level3Fallback;
    const resolved =
      findValidCommodity(spec, primary) ||
      (fallback ? findValidCommodity(spec, fallback) : null);

    if (resolved) {
      items.push(resolved.item);
      if (!dataDate && resolved.dataDate) {
        dataDate = resolved.dataDate;
      }
    }
  }

  return { items, dataDate };
}
