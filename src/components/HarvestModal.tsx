import React, { useMemo, useState } from 'react';
import { X, Sprout, AlertTriangle, TrendingUp, Scale } from 'lucide-react';
import { format } from 'date-fns';
import { GrainType, PlantingCycle } from '../types';
import { useStore } from '../store/useStore';
import { useMarketStore } from '../store/marketStore';
import { VARIETIES } from '../data/knowledgeBase';
import { useScrollLock } from '../lib/useScrollLock';

interface HarvestModalProps {
  cycle: PlantingCycle;
  onClose: () => void;
}

type YieldUnit = 'kg' | 'kuintal' | 'ton';

export default function HarvestModal({ cycle, onClose }: HarvestModalProps) {
  const { transactions, completeCycleHarvest, abortCycle } = useStore();
  const { prices } = useMarketStore();

  const [mode, setMode] = useState<'harvest' | 'abort'>('harvest');
  const [harvestDate, setHarvestDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [grainType, setGrainType] = useState<GrainType>('GKP');
  const [yieldInput, setYieldInput] = useState('');
  const [yieldUnit, setYieldUnit] = useState<YieldUnit>('ton');
  const [moisture, setMoisture] = useState('');
  const [sellingPrice, setSellingPrice] = useState(() => {
    const gkp = prices.find((p) => p.id === 'gkp');
    return gkp ? String(gkp.harga) : '6200';
  });
  const [notes, setNotes] = useState(cycle.notes || '');
  const [recordIncome, setRecordIncome] = useState(true);
  const [abortReason, setAbortReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useScrollLock(true, onClose);

  // Update default selling price when grain type changes
  const handleGrainTypeChange = (next: GrainType) => {
    setGrainType(next);
    const id = next === 'GKP' ? 'gkp' : 'gkg';
    const match = prices.find((p) => p.id === id);
    if (match) {
      setSellingPrice(String(match.harga));
    }
  };

  const totalExpense = useMemo(() => {
    return transactions
      .filter((t) => t.cycle_id === cycle.id && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, cycle.id]);

  const preview = useMemo(() => {
    const val = parseFloat(yieldInput);
    const multiplier = yieldUnit === 'ton' ? 1000 : yieldUnit === 'kuintal' ? 100 : 1;
    const yieldKg = Number.isFinite(val) && val > 0 ? Math.round(val * multiplier) : 0;
    const tonPerHa = cycle.field_area > 0 ? yieldKg / 1000 / cycle.field_area : 0;
    const price = parseFloat(sellingPrice);
    const validPrice = Number.isFinite(price) && price > 0 ? price : 0;
    const estimatedIncome = Math.round(yieldKg * validPrice);
    const hppPerKg = yieldKg > 0 && totalExpense > 0 ? totalExpense / yieldKg : 0;
    const marginPerKg = validPrice > 0 && hppPerKg > 0 ? validPrice - hppPerKg : null;

    return { yieldKg, tonPerHa, estimatedIncome, hppPerKg, marginPerKg, validPrice };
  }, [yieldInput, yieldUnit, sellingPrice, totalExpense, cycle.field_area]);

  const varietyName = VARIETIES.find((v) => v.id === cycle.variety_id)?.name || 'Padi';
  const formatRp = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const handleHarvestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview.yieldKg <= 0) return;
    setIsSubmitting(true);
    try {
      const mVal = parseFloat(moisture);
      await completeCycleHarvest(cycle.id, {
        harvestDate,
        actualYieldKg: preview.yieldKg,
        grainType,
        moisturePercent:
          Number.isFinite(mVal) && mVal >= 0 && mVal <= 100 ? mVal : undefined,
        sellingPricePerKg: preview.validPrice > 0 ? preview.validPrice : undefined,
        notes,
        recordIncomeTransaction: recordIncome,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAbortSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.confirm('Yakin menandai siklus ini sebagai gagal panen?')) return;
    setIsSubmitting(true);
    try {
      await abortCycle(cycle.id, abortReason || 'Gagal panen');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4 overscroll-contain"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-white shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-5 pb-3 border-b border-stone-100 shrink-0 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Tutup Siklus Tanam</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {cycle.field_name ? `${cycle.field_name} • ` : ''}
              {varietyName} • {cycle.field_area} Ha
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4 overflow-y-auto overscroll-contain scrollbar-hide flex-1">

        {/* Mode Switcher */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setMode('harvest')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all ${
              mode === 'harvest'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Sprout size={14} /> Catat Panen
          </button>
          <button
            type="button"
            onClick={() => setMode('abort')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all ${
              mode === 'abort'
                ? 'bg-white text-red-600 shadow-sm'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <AlertTriangle size={14} /> Gagal Panen
          </button>
        </div>

        {mode === 'harvest' ? (
          <form onSubmit={handleHarvestSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Tanggal Panen
                </label>
                <input
                  type="date"
                  required
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Jenis Gabah
                </label>
                <select
                  value={grainType}
                  onChange={(e) => handleGrainTypeChange(e.target.value as GrainType)}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                >
                  <option value="GKP">GKP (Kering Panen)</option>
                  <option value="GKG">GKG (Kering Giling)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Total Hasil Panen
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder={yieldUnit === 'ton' ? 'Contoh: 6.5' : 'Contoh: 6500'}
                  value={yieldInput}
                  onChange={(e) => setYieldInput(e.target.value)}
                  className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <select
                  value={yieldUnit}
                  onChange={(e) => setYieldUnit(e.target.value as YieldUnit)}
                  className="w-28 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
                >
                  <option value="ton">Ton</option>
                  <option value="kuintal">Kuintal</option>
                  <option value="kg">kg</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Harga Jual / kg (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  placeholder="6200"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Kadar Air (%) <span className="font-normal text-stone-400">opsional</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="Contoh: 22"
                  value={moisture}
                  onChange={(e) => setMoisture(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Live Productivity & BEP preview */}
            {preview.yieldKg > 0 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-800">
                    <Scale size={14} /> Produktivitas
                  </span>
                  <span className="font-black text-emerald-900">
                    {preview.tonPerHa.toFixed(2)} ton/Ha ({preview.yieldKg.toLocaleString('id-ID')} kg)
                  </span>
                </div>
                {preview.validPrice > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-800">
                      <TrendingUp size={14} /> Est. Pendapatan
                    </span>
                    <span className="font-black text-emerald-900">
                      {formatRp(preview.estimatedIncome)}
                    </span>
                  </div>
                )}
                {preview.hppPerKg > 0 && (
                  <div className="border-t border-emerald-200/70 pt-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-700">HPP / kg (BEP)</span>
                    <span
                      className={`font-black ${
                        preview.marginPerKg !== null && preview.marginPerKg < 0
                          ? 'text-red-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      {formatRp(preview.hppPerKg)}/kg
                      {preview.marginPerKg !== null &&
                        ` (${preview.marginPerKg >= 0 ? '+' : ''}${formatRp(preview.marginPerKg)})`}
                    </span>
                  </div>
                )}
              </div>
            )}

            <label className="flex items-center gap-2.5 rounded-xl bg-stone-50 p-3 text-xs font-medium text-stone-700 cursor-pointer border border-stone-200">
              <input
                type="checkbox"
                checked={recordIncome}
                onChange={(e) => setRecordIncome(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-600"
              />
              <span>Catat otomatis hasil penjualan sebagai pemasukan di Keuangan</span>
            </label>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Catatan <span className="font-normal text-stone-400">opsional</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Kualitas gabah bersih, susut 2%"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || preview.yieldKg <= 0}
              className="w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-100 hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Hasil Panen'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAbortSubmit} className="space-y-4">
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 leading-relaxed">
              Siklus ini akan dipindahkan ke riwayat dengan status <strong>Gagal Panen</strong>. Catatan pengeluaran tetap tersimpan di Laporan Keuangan & Analisis.
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Alasan / Penyebab
              </label>
              <textarea
                rows={3}
                required
                placeholder="Contoh: Serangan wereng berat / banjir merendam lahan 5 hari"
                value={abortReason}
                onChange={(e) => setAbortReason(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-red-600 py-3.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Memproses...' : 'Tandai Gagal Panen'}
            </button>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
