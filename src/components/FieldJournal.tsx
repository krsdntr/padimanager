import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  X,
  Trash2,
  Camera,
  Droplets,
  Bug,
  Eye,
  CloudRain,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { useStore } from '../store/useStore';
import { FieldLogType } from '../types';
import { PESTICIDE_CATALOG, checkPesticideRotation } from '../lib/pesticideUtils';
import { compressImageFile } from '../lib/imageUtils';
import { useScrollLock } from '../lib/useScrollLock';

const LOG_META: Record<
  FieldLogType,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  observation: {
    label: 'Pengamatan',
    badgeClass: 'bg-blue-100 text-blue-700',
    icon: <Eye size={13} />,
  },
  pesticide: {
    label: 'Semprot Pestisida',
    badgeClass: 'bg-orange-100 text-orange-700',
    icon: <Bug size={13} />,
  },
  water: {
    label: 'Pengairan',
    badgeClass: 'bg-cyan-100 text-cyan-700',
    icon: <Droplets size={13} />,
  },
  weather: {
    label: 'Cuaca / Kejadian',
    badgeClass: 'bg-indigo-100 text-indigo-700',
    icon: <CloudRain size={13} />,
  },
  other: {
    label: 'Lainnya',
    badgeClass: 'bg-stone-100 text-stone-700',
    icon: <FileText size={13} />,
  },
};

export default function FieldJournal() {
  const {
    activeCycle,
    fieldLogs,
    addFieldLog,
    deleteFieldLog,
    pendingJournalDraft,
    setPendingJournalDraft,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null);
  useScrollLock(Boolean(zoomPhoto), () => setZoomPhoto(null));
  const [isCompressing, setIsCompressing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [form, setForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    type: 'observation' as FieldLogType,
    title: '',
    notes: '',
    water_level_cm: '',
    catalogId: '',
    pesticide_name: '',
    active_ingredient: '',
    irac_group: '',
    dosage_per_tank: '',
    photo_data_url: '',
  });

  useEffect(() => {
    if (pendingJournalDraft) {
      setForm({
        date: format(new Date(), 'yyyy-MM-dd'),
        type: pendingJournalDraft.type || 'observation',
        title: pendingJournalDraft.title,
        notes: pendingJournalDraft.notes,
        water_level_cm: '',
        catalogId: '',
        pesticide_name: '',
        active_ingredient: '',
        irac_group: '',
        dosage_per_tank: '',
        photo_data_url: '',
      });
      setIsAdding(true);
      setPendingJournalDraft(null);
    }
  }, [pendingJournalDraft, setPendingJournalDraft]);

  const cycleLogs = useMemo(() => {
    if (!activeCycle) return [];
    return fieldLogs
      .filter((l) => l.cycle_id === activeCycle.id)
      .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  }, [fieldLogs, activeCycle]);

  const rotationCheck = useMemo(() => {
    if (form.type !== 'pesticide' || !form.irac_group.trim()) return null;
    return checkPesticideRotation(cycleLogs, form.irac_group);
  }, [form.type, form.irac_group, cycleLogs]);

  if (!activeCycle) {
    return (
      <div className="rounded-2xl border border-stone-100 bg-white p-8 text-center text-sm text-stone-500">
        Pilih atau buat siklus tanam terlebih dahulu untuk mencatat jurnal sawah.
      </div>
    );
  }

  const handleCatalogSelect = (catalogId: string) => {
    const item = PESTICIDE_CATALOG.find((p) => p.id === catalogId);
    if (!item) {
      setForm((prev) => ({ ...prev, catalogId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      catalogId,
      active_ingredient: item.activeIngredient,
      irac_group: item.iracGroup,
      title: prev.title || `Semprot ${item.activeIngredient}`,
    }));
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    setPhotoError(null);
    try {
      const dataUrl = await compressImageFile(file, 640, 0.68);
      setForm((prev) => ({ ...prev, photo_data_url: dataUrl }));
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const waterVal = parseFloat(form.water_level_cm);
    await addFieldLog({
      cycle_id: activeCycle.id,
      date: parseISO(form.date).toISOString(),
      type: form.type,
      title: form.title.trim(),
      notes: form.notes.trim(),
      water_level_cm:
        form.water_level_cm !== '' && Number.isFinite(waterVal) ? waterVal : undefined,
      pesticide_name:
        form.type === 'pesticide' && form.pesticide_name.trim()
          ? form.pesticide_name.trim()
          : undefined,
      active_ingredient:
        form.type === 'pesticide' && form.active_ingredient.trim()
          ? form.active_ingredient.trim()
          : undefined,
      irac_group:
        form.type === 'pesticide' && form.irac_group.trim()
          ? form.irac_group.trim().toUpperCase()
          : undefined,
      dosage_per_tank:
        form.type === 'pesticide' && form.dosage_per_tank.trim()
          ? form.dosage_per_tank.trim()
          : undefined,
      photo_data_url: form.photo_data_url || undefined,
    });

    setIsAdding(false);
    setForm({
      date: format(new Date(), 'yyyy-MM-dd'),
      type: 'observation',
      title: '',
      notes: '',
      water_level_cm: '',
      catalogId: '',
      pesticide_name: '',
      active_ingredient: '',
      irac_group: '',
      dosage_per_tank: '',
      photo_data_url: '',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Jurnal Sawah</h2>
          <p className="text-xs text-stone-500">
            Catatan pengamatan, foto kondisi tanaman, & pelacak rotasi bahan aktif pestisida.
          </p>
        </div>
        <button
          onClick={() => setIsAdding((v) => !v)}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
        >
          {isAdding ? <X size={16} /> : <Plus size={16} />}
          <span>{isAdding ? 'Tutup' : 'Catatan Baru'}</span>
        </button>
      </div>

      {/* Add Form */}
      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                Jenis Catatan
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as FieldLogType })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              >
                <option value="observation">Pengamatan Harian</option>
                <option value="pesticide">Penyemprotan Pestisida</option>
                <option value="water">Pengairan / Tinggi Air</option>
                <option value="weather">Cuaca / Kejadian</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              Judul Catatan
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Muncul bercak kuning di sudut timur"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
            />
          </div>

          {/* Pesticide tracking + live rotation warning */}
          {form.type === 'pesticide' && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-3.5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-orange-800">
                Detail Pestisida & Rotasi Bahan Aktif
              </p>
              <select
                value={form.catalogId}
                onChange={(e) => handleCatalogSelect(e.target.value)}
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="">-- Pilih Cepat dari Katalog Bahan Aktif --</option>
                {PESTICIDE_CATALOG.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.activeIngredient} ({item.iracGroup}) — {item.exampleBrands.slice(0, 2).join(', ')}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Nama merk dagang (opsional)"
                  value={form.pesticide_name}
                  onChange={(e) => setForm({ ...form, pesticide_name: e.target.value })}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Dosis/tangki (mis: 25 ml)"
                  value={form.dosage_per_tank}
                  onChange={(e) => setForm({ ...form, dosage_per_tank: e.target.value })}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Bahan aktif"
                  value={form.active_ingredient}
                  onChange={(e) => setForm({ ...form, active_ingredient: e.target.value })}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Golongan (mis: IRAC 4A)"
                  value={form.irac_group}
                  onChange={(e) => setForm({ ...form, irac_group: e.target.value })}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
                />
              </div>

              {rotationCheck && (
                <div
                  className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                    rotationCheck.status === 'danger'
                      ? 'bg-red-100 border-red-300 text-red-900'
                      : rotationCheck.status === 'warning'
                      ? 'bg-amber-100 border-amber-300 text-amber-900'
                      : 'bg-emerald-100 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <p className="flex items-start gap-1.5 font-semibold leading-snug">
                    {rotationCheck.status === 'safe' ? (
                      <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    )}
                    <span>{rotationCheck.message}</span>
                  </p>
                  {rotationCheck.suggestedAlternatives.length > 0 && (
                    <p className="text-[11px] opacity-90">
                      Saran rotasi:{' '}
                      <strong>
                        {rotationCheck.suggestedAlternatives
                          .map((a) => `${a.activeIngredient} (${a.iracGroup})`)
                          .join(', ')}
                      </strong>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {form.type === 'water' && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                Tinggi Air Lahan (cm, opsional — negatif jika di bawah tanah)
              </label>
              <input
                type="number"
                step="0.5"
                placeholder="Contoh: 3 atau -5"
                value={form.water_level_cm}
                onChange={(e) => setForm({ ...form, water_level_cm: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              Catatan Detail
            </label>
            <textarea
              rows={3}
              placeholder="Tulis pengamatan lapangan untuk ditunjukkan ke PPL atau arsip musim depan..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
            />
          </div>

          {/* Photo upload */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isCompressing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-50"
              >
                <Camera size={14} className="text-emerald-600" />
                {isCompressing
                  ? 'Mengompres foto...'
                  : form.photo_data_url
                  ? 'Ganti Foto'
                  : 'Tambah / Ambil Foto'}
              </button>
              {form.photo_data_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photo_data_url: '' })}
                  className="text-xs font-semibold text-red-500 hover:underline"
                >
                  Hapus Foto
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => void handlePhotoChange(e)}
                className="hidden"
              />
            </div>
            {photoError && <p className="text-xs text-red-600">{photoError}</p>}
            {form.photo_data_url && (
              <img
                src={form.photo_data_url}
                alt="Pratinjau foto"
                className="h-32 w-auto rounded-xl border border-stone-200 object-cover"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Simpan ke Jurnal
          </button>
        </form>
      )}

      {/* Logs List */}
      {cycleLogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-8 text-center">
          <ImageIcon size={36} className="mx-auto mb-2 text-stone-300" />
          <p className="text-sm font-semibold text-stone-600">Belum ada catatan jurnal</p>
          <p className="text-xs text-stone-400 mt-1">
            Dokumentasikan perkembangan padi, foto serangan hama, dan riwayat semprot pestisida Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {cycleLogs.map((log) => {
            const meta = LOG_META[log.type] || LOG_META.other;
            return (
              <div
                key={log.id}
                className="rounded-2xl border border-stone-100 bg-white p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                    >
                      {meta.icon}
                      {meta.label}
                    </span>
                    <span className="text-xs text-stone-400 font-medium">
                      {format(parseISO(log.date), 'd MMM yyyy', { locale: id })}
                    </span>
                    {log.irac_group && (
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                        {log.irac_group}
                      </span>
                    )}
                    {log.water_level_cm !== undefined && (
                      <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-700">
                        Air: {log.water_level_cm} cm
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm('Hapus catatan jurnal ini?')) {
                        void deleteFieldLog(log.id);
                      }
                    }}
                    className="p-1 text-stone-400 hover:text-red-500"
                    title="Hapus catatan"
                    aria-label="Hapus catatan"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-stone-900">{log.title}</h3>
                  {log.notes && (
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">{log.notes}</p>
                  )}
                </div>

                {(log.pesticide_name || log.active_ingredient || log.dosage_per_tank) && (
                  <div className="text-[11px] text-stone-500 bg-stone-50 rounded-xl px-3 py-2 border border-stone-100 flex flex-wrap gap-x-3 gap-y-1">
                    {log.pesticide_name && <span>Merk: <strong>{log.pesticide_name}</strong></span>}
                    {log.active_ingredient && <span>Bahan aktif: <strong>{log.active_ingredient}</strong></span>}
                    {log.dosage_per_tank && <span>Dosis: <strong>{log.dosage_per_tank}</strong></span>}
                  </div>
                )}

                {log.photo_data_url && (
                  <button
                    type="button"
                    onClick={() => setZoomPhoto(log.photo_data_url!)}
                    className="block rounded-xl overflow-hidden border border-stone-200 hover:opacity-90"
                  >
                    <img
                      src={log.photo_data_url}
                      alt={log.title}
                      className="h-36 w-auto max-w-full object-cover"
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Photo zoom modal */}
      {zoomPhoto && (
        <div
          onClick={() => setZoomPhoto(null)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 overscroll-contain"
        >
          <button
            onClick={() => setZoomPhoto(null)}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
            aria-label="Tutup foto"
          >
            <X size={20} />
          </button>
          <img
            src={zoomPhoto}
            alt="Foto pengamatan"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
