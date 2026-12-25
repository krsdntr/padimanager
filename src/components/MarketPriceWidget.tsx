import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  MapPin,
  Loader2,
  AlertCircle,
  RefreshCw,
  Pencil,
  RotateCcw,
  X,
  Check,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { useLocationStore } from '../store/locationStore';
import { useMarketStore, REFERENCE_PRICES, MarketPriceSource } from '../store/marketStore';
import LocationPickerModal from './LocationPickerModal';

const SOURCE_BADGE: Record<MarketPriceSource, { label: string; className: string }> = {
  live: {
    label: 'Live Bapanas',
    className: 'bg-emerald-100 text-emerald-700',
  },
  cached: {
    label: 'Cache Offline',
    className: 'bg-sky-100 text-sky-700',
  },
  reference: {
    label: 'Harga Referensi (Estimasi)',
    className: 'bg-amber-100 text-amber-800',
  },
  manual: {
    label: 'Harga Lokal Anda',
    className: 'bg-emerald-100 text-emerald-800',
  },
};

export default function MarketPriceWidget() {
  const { name: locName, province } = useLocationStore();
  const {
    prices,
    source,
    scope,
    dataDate,
    lastUpdated,
    manualPrices,
    manualUpdatedAt,
    isLoading,
    error,
    fetchPrices,
    saveManualPrices,
    resetManualPrices,
  } = useMarketStore();

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isEditingManual, setIsEditingManual] = useState(false);
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});

  useEffect(() => {
    void fetchPrices();
  }, [fetchPrices, province]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const openManualEditor = () => {
    const initial: Record<string, string> = {};
    REFERENCE_PRICES.forEach((ref) => {
      const currentItem = prices.find((p) => p.id === ref.id);
      const val = manualPrices[ref.id] ?? currentItem?.harga ?? ref.harga;
      initial[ref.id] = String(val);
    });
    setDraftPrices(initial);
    setIsEditingManual(true);
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric: Record<string, number> = {};
    Object.entries(draftPrices).forEach(([k, v]) => {
      const parsed = Number(v);
      if (Number.isFinite(parsed) && parsed > 0) {
        numeric[k] = parsed;
      }
    });
    saveManualPrices(numeric);
    setIsEditingManual(false);
  };

  const badge = SOURCE_BADGE[source];
  const updatedDisplay =
    source === 'manual' && manualUpdatedAt
      ? format(parseISO(manualUpdatedAt), 'd MMM, HH:mm', { locale: id })
      : lastUpdated
      ? format(parseISO(lastUpdated), 'd MMM, HH:mm', { locale: id })
      : null;

  return (
    <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-stone-100 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-900 flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-600 shrink-0" />
            Harga Gabah & Beras
          </h2>
          <div className="mt-1 flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsPickerOpen(true)}
              className="text-xs text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-semibold underline decoration-emerald-200 underline-offset-2"
              title="Ubah lokasi lahan"
            >
              <MapPin size={11} /> {locName || 'Nasional'}
              {province ? `, ${province}` : ''}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={openManualEditor}
            className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
            title="Catat harga lokal"
            aria-label="Catat harga lokal"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => void fetchPrices(true)}
            className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
            disabled={isLoading}
            title="Muat ulang harga"
            aria-label="Muat ulang harga"
          >
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Honest source badge */}
      <div className="mb-3 flex items-center justify-between gap-2 flex-wrap">
        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.className}`}>
          {badge.label}
        </span>
        {updatedDisplay && (
          <span className="text-[10px] text-stone-400">Diperbarui {updatedDisplay}</span>
        )}
      </div>

      {/* Manual edit form */}
      {isEditingManual ? (
        <form onSubmit={handleSaveManual} className="flex-1 flex flex-col justify-between bg-stone-50 rounded-2xl p-3 border border-stone-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-stone-800">Catat Harga Lokal (per kg)</p>
            <button
              type="button"
              onClick={() => setIsEditingManual(false)}
              className="text-stone-400 hover:text-stone-700"
              aria-label="Batal"
            >
              <X size={16} />
            </button>
          </div>
          <div className="space-y-2">
            {REFERENCE_PRICES.map((ref) => (
              <div key={ref.id} className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-semibold text-stone-600 truncate">
                  {ref.komoditas}
                </label>
                <div className="relative w-28 shrink-0">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-stone-400">
                    Rp
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={draftPrices[ref.id] ?? ''}
                    onChange={(e) =>
                      setDraftPrices((prev) => ({ ...prev, [ref.id]: e.target.value }))
                    }
                    className="w-full rounded-lg border border-stone-200 bg-white py-1.5 pl-7 pr-2 text-right text-xs font-bold text-stone-800 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            {Object.keys(manualPrices).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetManualPrices();
                  setIsEditingManual(false);
                }}
                className="flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100"
              >
                <RotateCcw size={13} /> Reset
              </button>
            )}
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Check size={14} /> Simpan Harga
            </button>
          </div>
        </form>
      ) : isLoading && prices.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-3">
          <Loader2 className="animate-spin text-emerald-600 mb-2" size={24} />
          <p className="text-xs text-stone-500 font-medium animate-pulse">
            Memuat data harga...
          </p>
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <AlertCircle className="text-red-400 mb-2" size={32} />
          <p className="text-sm text-stone-600 mb-2">{error}</p>
          <button
            onClick={() => void fetchPrices(true)}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg"
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <div className="flex-1 bg-stone-50 rounded-2xl p-1.5 border border-stone-100/50 flex flex-col">
          <div className="grid grid-cols-1 gap-1.5 flex-1">
            {prices.map((item) => (
              <div
                key={item.id}
                className="bg-white p-3 rounded-xl flex items-center justify-between shadow-sm"
              >
                <div className="min-w-0 pr-2">
                  <h3 className="text-sm font-bold text-stone-800 truncate">{item.komoditas}</h3>
                  <p className="text-[10px] text-stone-400 font-medium">{item.subtitle}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-emerald-700">
                    {formatCurrency(item.harga)}
                  </p>
                  {item.perubahan !== undefined && (
                    <p
                      className={`text-[10px] font-bold mt-0.5 ${
                        item.perubahan > 0
                          ? 'text-emerald-600'
                          : item.perubahan < 0
                          ? 'text-red-500'
                          : 'text-stone-400'
                      }`}
                    >
                      {item.perubahan > 0 ? '+' : ''}
                      {item.perubahan}%
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 px-1 flex items-center justify-between gap-2">
            <p className="text-[10px] text-stone-400">
              {source === 'live'
                ? `Sumber: Bapanas (${scope}${dataDate ? ` • ${dataDate}` : ''})`
                : source === 'reference'
                ? 'Estimasi referensi — klik pensil untuk isi harga lokal.'
                : source === 'manual'
                ? 'Dicatat manual oleh pengguna.'
                : `Menampilkan cache terakhir (${scope}${dataDate ? ` • ${dataDate}` : ''}).`}
            </p>
            {source !== 'manual' && (
              <button
                onClick={openManualEditor}
                className="text-[10px] font-bold text-emerald-600 hover:underline shrink-0"
              >
                Ubah
              </button>
            )}
          </div>
        </div>
      )}

      {isPickerOpen && <LocationPickerModal onClose={() => setIsPickerOpen(false)} />}
    </div>
  );
}
