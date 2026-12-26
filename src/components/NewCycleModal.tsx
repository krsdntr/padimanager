import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { VARIETIES } from '../data/knowledgeBase';
import {
  X,
  Sprout,
  Calendar,
  Ruler,
  CheckCircle2,
  Calculator,
  Map as MapIcon,
  Layers,
} from 'lucide-react';
import { addDays, format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { AreaUnit, PlantingCycle, PlantingMethod } from '../types';
import {
  AREA_UNIT_OPTIONS,
  calculateInputs,
  convertAreaToHa,
  convertHaToSqm,
} from '../lib/agronomyUtils';
import { useScrollLock } from '../lib/useScrollLock';

interface NewCycleModalProps {
  onClose: () => void;
  editingCycle?: PlantingCycle;
}

export default function NewCycleModal({ onClose, editingCycle }: NewCycleModalProps) {
  const { addCycle, updateCycle, activeCycles } = useStore();

  const [fieldName, setFieldName] = useState(
    editingCycle?.field_name || `Petak ${activeCycles.length + 1}`
  );
  const [varietyId, setVarietyId] = useState(editingCycle?.variety_id || VARIETIES[0].id);
  const [startDate, setStartDate] = useState(
    editingCycle?.start_date
      ? editingCycle.start_date.slice(0, 10)
      : format(new Date(), 'yyyy-MM-dd')
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(editingCycle?.area_input_unit || 'ha');
  const [areaValue, setAreaValue] = useState<string>(
    editingCycle
      ? String(editingCycle.area_input_value ?? editingCycle.field_area)
      : '1'
  );
  const [plantingMethod, setPlantingMethod] = useState<PlantingMethod>(
    editingCycle?.planting_method || 'tapin'
  );
  const [notes, setNotes] = useState(editingCycle?.notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useScrollLock(true, onClose);

  const selectedVariety = useMemo(
    () => VARIETIES.find((v) => v.id === varietyId) || VARIETIES[0],
    [varietyId]
  );

  const areaHa = useMemo(() => {
    const num = parseFloat(areaValue);
    return convertAreaToHa(num, areaUnit);
  }, [areaValue, areaUnit]);

  const areaSqm = useMemo(() => convertHaToSqm(areaHa), [areaHa]);

  const calculations = useMemo(() => {
    const inputs = calculateInputs(areaHa, plantingMethod);
    let harvestDate: Date | null = null;
    if (startDate) {
      harvestDate = addDays(parseISO(startDate), selectedVariety.harvest_age);
    }
    return { ...inputs, harvestDate };
  }, [areaHa, plantingMethod, selectedVariety, startDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (areaHa <= 0) return;
    setIsSubmitting(true);
    try {
      const parsedInput = parseFloat(areaValue);
      if (editingCycle) {
        await updateCycle(editingCycle.id, {
          field_name: fieldName.trim() || undefined,
          variety_id: varietyId,
          start_date: startDate,
          field_area: areaHa,
          area_input_value: Number.isFinite(parsedInput) ? parsedInput : areaHa,
          area_input_unit: areaUnit,
          planting_method: plantingMethod,
          notes: notes.trim() || undefined,
        });
      } else {
        await addCycle({
          fieldName,
          varietyId,
          startDate,
          fieldArea: areaHa,
          areaInputValue: Number.isFinite(parsedInput) ? parsedInput : areaHa,
          areaInputUnit: areaUnit,
          plantingMethod,
          notes,
        });
      }
      onClose();
    } catch (error) {
      console.error('Failed to save cycle', error);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4 overscroll-contain"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-white shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3.5 bg-white border-b border-stone-100 shrink-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
              {editingCycle ? 'Edit Siklus Tanam' : 'Tambah Petak / Siklus'}
            </h2>
            {!editingCycle && activeCycles.length > 0 && (
              <p className="text-xs text-emerald-600 font-medium mt-0.5">
                Siklus aktif sebelumnya tetap berjalan (multi-petak).
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 transition-colors hover:bg-stone-200 shrink-0"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 px-5 py-4 overflow-y-auto overscroll-contain scrollbar-hide flex-1"
        >
          {/* Field Name */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400">
              <MapIcon size={14} /> Nama Petak / Lahan
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Petak Timur / Sawah Blok B"
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 p-3 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Variety Selection */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400">
              <Sprout size={14} /> Pilih Varietas Padi
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
              {VARIETIES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVarietyId(v.id)}
                  className={`flex items-center justify-between rounded-2xl border-2 p-3 text-left transition-all ${
                    varietyId === v.id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-stone-100 bg-white hover:border-stone-200'
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        varietyId === v.id ? 'text-emerald-900' : 'text-stone-900'
                      }`}
                    >
                      {v.name}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {v.category} • Umur {v.harvest_age} hari • Potensi {v.yield_potential}
                    </p>
                  </div>
                  {varietyId === v.id && (
                    <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Planting Method */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400">
              <Layers size={14} /> Metode Tanam
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlantingMethod('tapin')}
                className={`rounded-xl border-2 p-2.5 text-left transition-all ${
                  plantingMethod === 'tapin'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-100 bg-stone-50 text-stone-600'
                }`}
              >
                <p className="text-xs font-bold">Tapin (Tanam Pindah)</p>
                <p className="text-[10px] opacity-75">Benih ~25 kg/Ha • Semai H-14</p>
              </button>
              <button
                type="button"
                onClick={() => setPlantingMethod('tabela')}
                className={`rounded-xl border-2 p-2.5 text-left transition-all ${
                  plantingMethod === 'tabela'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-100 bg-stone-50 text-stone-600'
                }`}
              >
                <p className="text-xs font-bold">Tabela (Tabur Benih)</p>
                <p className="text-[10px] opacity-75">Benih ~40 kg/Ha • Olah H-7</p>
              </button>
            </div>
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400">
              <Calendar size={14} /> Tanggal Tanam
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 p-3 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Field Area with Local Unit Converter */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400">
              <Ruler size={14} /> Luas Lahan & Satuan Lokal
            </label>
            <div className="grid grid-cols-5 gap-2">
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={areaValue}
                onChange={(e) => setAreaValue(e.target.value)}
                required
                className="col-span-2 rounded-2xl border border-stone-200 bg-stone-50 p-3 text-sm font-bold text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                className="col-span-3 rounded-2xl border border-stone-200 bg-stone-50 p-3 text-sm font-medium text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {Object.entries(AREA_UNIT_OPTIONS).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] font-medium text-emerald-700 px-1">
              Konversi otomatis: <strong>{areaHa} Ha</strong> ({areaSqm.toLocaleString('id-ID')} m²)
            </p>
          </div>

          {/* Calculator Results (single source of truth with schedule) */}
          <div className="rounded-2xl bg-emerald-50 p-4 border border-emerald-100">
            <div className="flex items-center gap-2 mb-3 text-emerald-800">
              <Calculator size={16} />
              <h3 className="font-bold text-xs uppercase tracking-wider">
                Estimasi Kebutuhan (Sinkron Jadwal)
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100/60">
                <p className="text-[9px] font-bold uppercase tracking-wider text-stone-400">
                  Benih
                </p>
                <p className="font-bold text-stone-800 text-sm">
                  {calculations.seedKg} <span className="text-[10px] font-normal">kg</span>
                </p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100/60">
                <p className="text-[9px] font-bold uppercase tracking-wider text-stone-400">
                  Urea Total
                </p>
                <p className="font-bold text-stone-800 text-sm">
                  {calculations.ureaTotalKg} <span className="text-[10px] font-normal">kg</span>
                </p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100/60">
                <p className="text-[9px] font-bold uppercase tracking-wider text-stone-400">
                  NPK Total
                </p>
                <p className="font-bold text-stone-800 text-sm">
                  {calculations.npkTotalKg} <span className="text-[10px] font-normal">kg</span>
                </p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100/60">
                <p className="text-[9px] font-bold uppercase tracking-wider text-stone-400">
                  SP-36 Dasar
                </p>
                <p className="font-bold text-stone-800 text-sm">
                  {calculations.sp36Kg} <span className="text-[10px] font-normal">kg</span>
                </p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100/60">
                <p className="text-[9px] font-bold uppercase tracking-wider text-stone-400">
                  KCl
                </p>
                <p className="font-bold text-stone-800 text-sm">
                  {calculations.kclKg} <span className="text-[10px] font-normal">kg</span>
                </p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100/60">
                <p className="text-[9px] font-bold uppercase tracking-wider text-stone-400">
                  Est. Panen
                </p>
                <p className="font-bold text-emerald-700 text-xs mt-0.5 leading-tight">
                  {calculations.harvestDate
                    ? format(calculations.harvestDate, 'd MMM yy', { locale: id })
                    : '-'}
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || areaHa <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 font-bold text-white shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting
              ? 'Memproses...'
              : editingCycle
              ? 'Simpan Perubahan'
              : 'Buat Siklus Tanam'}
          </button>
        </form>
      </div>
    </div>
  );
}
