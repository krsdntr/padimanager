import { create } from 'zustand';
import { DEFAULT_REGION, RegionItem } from '../data/regions';

const STORAGE_KEY = 'padimanager_location_v1';

interface StoredLocation {
  mode: 'gps' | 'manual';
  lat: number;
  lon: number;
  name: string;
  province: string;
  isDefault: boolean;
}

interface LocationState extends StoredLocation {
  isDetecting: boolean;
  error: string | null;
  hasInitialized: boolean;

  initLocation: () => Promise<void>;
  detectGPS: () => Promise<void>;
  setManualRegion: (region: RegionItem) => void;
}

function loadStoredLocation(): StoredLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      (parsed.mode === 'gps' || parsed.mode === 'manual') &&
      typeof parsed.lat === 'number' &&
      typeof parsed.lon === 'number' &&
      typeof parsed.name === 'string' &&
      typeof parsed.province === 'string'
    ) {
      return {
        mode: parsed.mode,
        lat: parsed.lat,
        lon: parsed.lon,
        name: parsed.name,
        province: parsed.province,
        isDefault: Boolean(parsed.isDefault),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function persistLocation(loc: StoredLocation) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // Ignore storage errors
  }
}

const initialStored = typeof window !== 'undefined' ? loadStoredLocation() : null;

export const useLocationStore = create<LocationState>((set, get) => ({
  mode: initialStored?.mode ?? 'manual',
  lat: initialStored?.lat ?? DEFAULT_REGION.lat,
  lon: initialStored?.lon ?? DEFAULT_REGION.lon,
  name: initialStored?.name ?? DEFAULT_REGION.name,
  province: initialStored?.province ?? DEFAULT_REGION.province,
  isDefault: initialStored ? initialStored.isDefault : true,
  isDetecting: false,
  error: null,
  hasInitialized: false,

  initLocation: async () => {
    if (get().hasInitialized) return;
    set({ hasInitialized: true });

    const stored = loadStoredLocation();
    if (stored) {
      set({
        ...stored,
        error: null,
      });
      return;
    }

    await get().detectGPS();
  },

  detectGPS: async () => {
    if (get().isDetecting) return;
    set({ isDetecting: true, error: null });

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const current = loadStoredLocation();
      if (!current) {
        const fallback: StoredLocation = {
          mode: 'manual',
          lat: DEFAULT_REGION.lat,
          lon: DEFAULT_REGION.lon,
          name: DEFAULT_REGION.name,
          province: DEFAULT_REGION.province,
          isDefault: true,
        };
        set({
          ...fallback,
          isDetecting: false,
          error: 'Perangkat tidak mendukung GPS. Menggunakan wilayah default (Karawang).',
        });
      } else {
        set({
          isDetecting: false,
          error: 'Perangkat tidak mendukung GPS.',
        });
      }
      return;
    }

    await new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          let name = 'Lokasi GPS';
          let province = '';

          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 5000);
            const geoRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`,
              { signal: controller.signal }
            );
            clearTimeout(timer);
            if (geoRes.ok) {
              const geoData = await geoRes.json();
              name =
                geoData.city ||
                geoData.locality ||
                geoData.principalSubdivision ||
                'Lokasi GPS';
              province = geoData.principalSubdivision || '';
            }
          } catch {
            // Keep generic GPS label when offline or reverse-geocode fails
          }

          const next: StoredLocation = {
            mode: 'gps',
            lat,
            lon,
            name,
            province,
            isDefault: false,
          };
          persistLocation(next);
          set({ ...next, isDetecting: false, error: null });
          resolve();
        },
        () => {
          const stored = loadStoredLocation();
          if (!stored) {
            const fallback: StoredLocation = {
              mode: 'manual',
              lat: DEFAULT_REGION.lat,
              lon: DEFAULT_REGION.lon,
              name: DEFAULT_REGION.name,
              province: DEFAULT_REGION.province,
              isDefault: true,
            };
            set({
              ...fallback,
              isDetecting: false,
              error: 'Izin lokasi ditolak. Menggunakan default Karawang, Jawa Barat.',
            });
          } else {
            set({
              isDetecting: false,
              error: 'Tidak dapat mengambil lokasi GPS. Mempertahankan lokasi tersimpan.',
            });
          }
          resolve();
        },
        { timeout: 8000, maximumAge: 300000 }
      );
    });
  },

  setManualRegion: (region) => {
    const next: StoredLocation = {
      mode: 'manual',
      lat: region.lat,
      lon: region.lon,
      name: region.name,
      province: region.province,
      isDefault: false,
    };
    persistLocation(next);
    set({ ...next, error: null, isDetecting: false });
  },
}));
