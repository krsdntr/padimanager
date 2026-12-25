import { create } from 'zustand';
import { useLocationStore } from './locationStore';
import {
  BapanasProvince,
  BapanasRawRow,
  ParsedBapanasPriceItem,
  hasMissingLevelCommodity,
  matchBapanasProvince,
  normalizeProvinceName,
  resolveBapanasPrices,
} from '../lib/bapanasUtils';

const STORAGE_KEY = 'padimanager_market_v1';
const PROVINCES_CACHE_KEY = 'padimanager_bapanas_provinces_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 menit
const PROVINCES_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam
const BAPANAS_API_BASE = 'https://api-panelhargav2.badanpangan.go.id';

export type MarketPriceSource = 'live' | 'cached' | 'reference' | 'manual';

export type PriceItem = ParsedBapanasPriceItem;

export const REFERENCE_PRICES: PriceItem[] = [
  { id: 'gkp', komoditas: 'Gabah Kering Panen (GKP)', subtitle: 'Tingkat Petani / kg', harga: 6200 },
  { id: 'gkg', komoditas: 'Gabah Kering Giling (GKG)', subtitle: 'Tingkat Penggilingan / kg', harga: 7100 },
  { id: 'beras_medium', komoditas: 'Beras Medium', subtitle: 'Tingkat Konsumen / kg', harga: 12500 },
  { id: 'beras_premium', komoditas: 'Beras Premium', subtitle: 'Tingkat Konsumen / kg', harga: 14800 },
];

interface StoredMarketState {
  prices: PriceItem[];
  source: MarketPriceSource;
  scope: string;
  dataDate: string | null;
  lastUpdated: string | null;
  manualPrices: Record<string, number>;
  manualUpdatedAt: string | null;
}

interface MarketState {
  prices: PriceItem[];
  source: MarketPriceSource;
  scope: string;
  dataDate: string | null;
  lastUpdated: string | null;
  manualPrices: Record<string, number>;
  manualUpdatedAt: string | null;
  isLoading: boolean;
  error: string | null;

  fetchPrices: (force?: boolean) => Promise<void>;
  saveManualPrices: (manualMap: Record<string, number>) => void;
  resetManualPrices: () => void;
}

function loadMarketStorage(): StoredMarketState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.prices)) {
      return {
        prices: parsed.prices,
        source: parsed.source || 'reference',
        scope: typeof parsed.scope === 'string' ? parsed.scope : 'Nasional',
        dataDate: typeof parsed.dataDate === 'string' ? parsed.dataDate : null,
        lastUpdated: parsed.lastUpdated || null,
        manualPrices: parsed.manualPrices || {},
        manualUpdatedAt: parsed.manualUpdatedAt || null,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function persistMarketStorage(data: StoredMarketState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

function applyManualPrices(base: PriceItem[], manualPrices: Record<string, number>): PriceItem[] {
  return REFERENCE_PRICES.map((ref) => {
    const existing = base.find((b) => b.id === ref.id);
    const manualVal = manualPrices[ref.id];
    if (typeof manualVal === 'number' && manualVal > 0) {
      return {
        ...ref,
        harga: manualVal,
        perubahan: undefined,
      };
    }
    return existing || ref;
  });
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getBapanasProvinces(): Promise<BapanasProvince[]> {
  try {
    const raw = localStorage.getItem(PROVINCES_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.data) &&
        typeof parsed.savedAt === 'number' &&
        Date.now() - parsed.savedAt < PROVINCES_TTL_MS
      ) {
        return parsed.data;
      }
    }
  } catch {
    // Ignore cache read errors
  }

  const json = await fetchJsonWithTimeout(`${BAPANAS_API_BASE}/api/provinces`, 8000);
  const list: BapanasProvince[] = Array.isArray(json?.data)
    ? json.data
        .filter((p: any) => p && typeof p.id === 'number' && typeof p.nama === 'string')
        .map((p: any) => ({ id: p.id, nama: p.nama }))
    : [];

  if (list.length > 0) {
    try {
      localStorage.setItem(
        PROVINCES_CACHE_KEY,
        JSON.stringify({ savedAt: Date.now(), data: list })
      );
    } catch {
      // Ignore cache write errors
    }
  }

  return list;
}

async function fetchBapanasLevel(
  provinceId: number | string,
  levelId: 1 | 3
): Promise<BapanasRawRow[]> {
  const pid = provinceId ? String(provinceId) : '';
  const url = `${BAPANAS_API_BASE}/api/front/harga-pangan-informasi?province_id=${encodeURIComponent(
    pid
  )}&city_id=&level_harga_id=${levelId}`;
  const json = await fetchJsonWithTimeout(url, 8000);
  return Array.isArray(json?.data) ? json.data : [];
}

const stored = typeof window !== 'undefined' ? loadMarketStorage() : null;

export const useMarketStore = create<MarketState>((set, get) => ({
  prices: stored?.prices?.length ? stored.prices : REFERENCE_PRICES,
  source: stored?.source ?? 'reference',
  scope: stored?.scope ?? 'Nasional',
  dataDate: stored?.dataDate ?? null,
  lastUpdated: stored?.lastUpdated ?? null,
  manualPrices: stored?.manualPrices ?? {},
  manualUpdatedAt: stored?.manualUpdatedAt ?? null,
  isLoading: false,
  error: null,

  fetchPrices: async (force = false) => {
    const { isLoading, source, scope, lastUpdated, manualPrices, manualUpdatedAt } = get();
    if (isLoading) return;

    // Jika pengguna punya harga lokal manual dan tidak memaksa refresh live, tetap hormati manual
    if (!force && source === 'manual' && Object.keys(manualPrices).length > 0) {
      return;
    }

    const desiredProvince = (useLocationStore.getState().province || '').trim();
    const normDesired = normalizeProvinceName(desiredProvince);
    const normCurrent = normalizeProvinceName(scope);
    const provinceChanged = Boolean(normDesired) && normDesired !== normCurrent;

    // Cache live 30 menit selama provinsi sama
    if (
      !force &&
      !provinceChanged &&
      source === 'live' &&
      lastUpdated &&
      Date.now() - new Date(lastUpdated).getTime() < CACHE_TTL_MS
    ) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      let matchedProvince: BapanasProvince | null = null;
      if (desiredProvince) {
        try {
          const provinces = await getBapanasProvinces();
          matchedProvince = matchBapanasProvince(provinces, desiredProvince);
        } catch {
          // If provinces endpoint fails, fall back cleanly to national prices
        }
      }

      const provinceId = matchedProvince ? matchedProvince.id : '';
      const nextScope = matchedProvince ? matchedProvince.nama : 'Nasional';

      const [level1Primary, level3Primary] = await Promise.all([
        fetchBapanasLevel(provinceId, 1),
        fetchBapanasLevel(provinceId, 3),
      ]);

      const needsL1Fallback =
        Boolean(provinceId) && hasMissingLevelCommodity(1, level1Primary);
      const needsL3Fallback =
        Boolean(provinceId) && hasMissingLevelCommodity(3, level3Primary);

      let level1Fallback: BapanasRawRow[] | null = null;
      let level3Fallback: BapanasRawRow[] | null = null;

      if (needsL1Fallback || needsL3Fallback) {
        const [f1, f3] = await Promise.all([
          needsL1Fallback ? fetchBapanasLevel('', 1) : Promise.resolve(null),
          needsL3Fallback ? fetchBapanasLevel('', 3) : Promise.resolve(null),
        ]);
        level1Fallback = f1;
        level3Fallback = f3;
      }

      const { items, dataDate } = resolveBapanasPrices(
        level1Primary,
        level3Primary,
        level1Fallback,
        level3Fallback
      );

      if (items.length > 0) {
        const nowIso = new Date().toISOString();
        persistMarketStorage({
          prices: items,
          source: 'live',
          scope: nextScope,
          dataDate,
          lastUpdated: nowIso,
          manualPrices,
          manualUpdatedAt,
        });
        set({
          prices: items,
          source: 'live',
          scope: nextScope,
          dataDate,
          lastUpdated: nowIso,
          isLoading: false,
          error: null,
        });
        return;
      }
    } catch {
      // Request offline / timeout — fallback transparan di bawah
    }

    // Fallback jujur: pertahankan manual/cached jika ada, jika tidak tampilkan referensi
    const current = get();
    if (Object.keys(current.manualPrices).length > 0) {
      const merged = applyManualPrices(REFERENCE_PRICES, current.manualPrices);
      set({
        prices: merged,
        source: 'manual',
        isLoading: false,
        error: null,
      });
      return;
    }

    const storedNow = loadMarketStorage();
    if (
      storedNow &&
      (storedNow.source === 'live' || storedNow.source === 'cached') &&
      storedNow.prices.length > 0
    ) {
      persistMarketStorage({
        ...storedNow,
        source: 'cached',
      });
      set({
        prices: storedNow.prices,
        source: 'cached',
        scope: storedNow.scope,
        dataDate: storedNow.dataDate,
        lastUpdated: storedNow.lastUpdated,
        isLoading: false,
        error: null,
      });
      return;
    }

    set({
      prices: REFERENCE_PRICES,
      source: 'reference',
      scope: 'Nasional',
      dataDate: null,
      lastUpdated: null,
      isLoading: false,
      error: null,
    });
  },

  saveManualPrices: (manualMap) => {
    const cleaned: Record<string, number> = {};
    for (const [key, value] of Object.entries(manualMap)) {
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        cleaned[key] = Math.round(value);
      }
    }

    if (Object.keys(cleaned).length === 0) {
      get().resetManualPrices();
      return;
    }

    const nowIso = new Date().toISOString();
    const prices = applyManualPrices(REFERENCE_PRICES, cleaned);
    const loc = useLocationStore.getState();
    const data: StoredMarketState = {
      prices,
      source: 'manual',
      scope: loc.name || 'Lokal',
      dataDate: null,
      lastUpdated: nowIso,
      manualPrices: cleaned,
      manualUpdatedAt: nowIso,
    };
    persistMarketStorage(data);
    set({
      ...data,
      error: null,
    });
  },

  resetManualPrices: () => {
    const data: StoredMarketState = {
      prices: REFERENCE_PRICES,
      source: 'reference',
      scope: 'Nasional',
      dataDate: null,
      lastUpdated: null,
      manualPrices: {},
      manualUpdatedAt: null,
    };
    persistMarketStorage(data);
    set({ ...data, error: null });
    void get().fetchPrices(true);
  },
}));
