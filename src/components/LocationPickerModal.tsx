import React, { useState, useMemo } from 'react';
import { X, MapPin, Navigation, Search, Loader2, Check, Globe } from 'lucide-react';
import { INDONESIA_REGIONS, RegionItem } from '../data/regions';
import { useLocationStore } from '../store/locationStore';
import { useWeatherStore } from '../store/weatherStore';
import { useScrollLock } from '../lib/useScrollLock';

interface LocationPickerModalProps {
  onClose: () => void;
}

export default function LocationPickerModal({ onClose }: LocationPickerModalProps) {
  const { name, province, mode, lat, lon, isDetecting, error, detectGPS, setManualRegion } =
    useLocationStore();
  const { fetchWeather } = useWeatherStore();

  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<RegionItem[]>([]);
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);

  useScrollLock(true, onClose);

  const filteredLocal = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDONESIA_REGIONS;
    return INDONESIA_REGIONS.filter(
      (r) => r.name.toLowerCase().includes(q) || r.province.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelectRegion = async (region: RegionItem) => {
    setManualRegion(region);
    onClose();
    await fetchWeather(true);
  };

  const handleDetectGPS = async () => {
    await detectGPS();
    await fetchWeather(true);
    const updated = useLocationStore.getState();
    if (updated.mode === 'gps' && !updated.error) {
      onClose();
    }
  };

  const handleRemoteSearch = async () => {
    const q = query.trim();
    if (q.length < 2) return;
    setIsSearchingRemote(true);
    setRemoteError(null);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          q
        )}&count=8&language=id&countryCode=ID`,
        { signal: controller.signal }
      );
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Gagal mencari wilayah');
      const data = await res.json();
      const results: RegionItem[] = Array.isArray(data?.results)
        ? data.results.map((item: any) => ({
            id: `remote-${item.id}`,
            name: item.name,
            province: [item.admin2, item.admin1].filter(Boolean).join(', ') || 'Indonesia',
            lat: item.latitude,
            lon: item.longitude,
          }))
        : [];
      setRemoteResults(results);
      if (results.length === 0) {
        setRemoteError('Wilayah tidak ditemukan. Coba kata kunci lain.');
      }
    } catch {
      setRemoteError('Tidak dapat mencari online. Pastikan perangkat terhubung internet.');
    } finally {
      setIsSearchingRemote(false);
    }
  };

  const isSelected = (region: RegionItem) =>
    Math.abs(region.lat - lat) < 0.01 && Math.abs(region.lon - lon) < 0.01;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4 overscroll-contain"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-white p-5 shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Pilih Lokasi Lahan</h2>
            <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
              <MapPin size={12} className="text-emerald-600" />
              Saat ini: <span className="font-semibold text-stone-700">{name}{province ? `, ${province}` : ''}</span>
              <span className="ml-1 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-stone-500">
                {mode === 'gps' ? 'GPS' : 'Manual'}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200 transition-colors"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* GPS button */}
        <button
          onClick={handleDetectGPS}
          disabled={isDetecting}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60 shrink-0"
        >
          {isDetecting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Mendeteksi lokasi GPS...
            </>
          ) : (
            <>
              <Navigation size={16} />
              Deteksi Lokasi GPS Otomatis
            </>
          )}
        </button>

        {error && (
          <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800 shrink-0">
            {error}
          </div>
        )}

        {/* Search input */}
        <div className="relative mb-3 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
          <input
            type="text"
            placeholder="Cari kabupaten / kecamatan sentra padi..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setRemoteResults([]);
              setRemoteError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim().length >= 2) {
                e.preventDefault();
                void handleRemoteSearch();
              }
            }}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto overscroll-contain pr-1 space-y-1.5 min-h-[180px]">
          <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
            Sentra Padi Indonesia (Tersedia Offline)
          </p>
          {filteredLocal.length > 0 ? (
            filteredLocal.map((region) => {
              const active = isSelected(region);
              return (
                <button
                  key={region.id}
                  onClick={() => void handleSelectRegion(region)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-stone-50/60 border border-transparent hover:bg-stone-100 text-stone-800'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold">{region.name}</p>
                    <p className="text-xs text-stone-500">{region.province}</p>
                  </div>
                  {active && <Check size={16} className="text-emerald-600 shrink-0" />}
                </button>
              );
            })
          ) : (
            <div className="rounded-xl bg-stone-50 px-3 py-4 text-center text-xs text-stone-500">
              Tidak ada di daftar offline.
            </div>
          )}

          {/* Online search option */}
          {query.trim().length >= 2 && (
            <div className="pt-2 border-t border-stone-100 mt-3">
              <button
                onClick={() => void handleRemoteSearch()}
                disabled={isSearchingRemote}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
              >
                {isSearchingRemote ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Globe size={14} className="text-emerald-600" />
                )}
                Cari "{query.trim()}" secara online
              </button>

              {remoteError && (
                <p className="mt-2 text-center text-xs text-amber-700">{remoteError}</p>
              )}

              {remoteResults.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Hasil Pencarian Online
                  </p>
                  {remoteResults.map((region) => (
                    <button
                      key={region.id}
                      onClick={() => void handleSelectRegion(region)}
                      className="flex w-full items-center justify-between rounded-xl border border-stone-100 bg-white px-3.5 py-2.5 text-left hover:bg-emerald-50 hover:border-emerald-200 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-bold text-stone-900">{region.name}</p>
                        <p className="text-xs text-stone-500">{region.province}</p>
                      </div>
                      <MapPin size={14} className="text-emerald-600 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
