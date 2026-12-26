import React, { useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import { useLocationStore } from '../store/locationStore';
import {
  Download,
  Upload,
  Trash2,
  ShieldCheck,
  LayoutTemplate,
  MonitorSmartphone,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import LocationPickerModal from './LocationPickerModal';

const LAST_BACKUP_KEY = 'padimanager_last_backup_at';

interface SettingsProps {
  onNavigateToLanding: () => void;
}

export default function Settings({ onNavigateToLanding }: SettingsProps) {
  const {
    cycles,
    allTasks,
    transactions,
    fieldLogs,
    exportData,
    importData,
    clearData,
    deferredPrompt,
    setDeferredPrompt,
  } = useStore();
  const { name: locName, province, mode: locMode } = useLocationStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LAST_BACKUP_KEY);
    } catch {
      return null;
    }
  });
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const hasData = cycles.length > 0 || transactions.length > 0 || fieldLogs.length > 0;
  const photoCount = fieldLogs.filter((l) => Boolean(l.photo_data_url)).length;
  const daysSinceBackup = lastBackupAt
    ? differenceInCalendarDays(new Date(), parseISO(lastBackupAt))
    : null;
  const needsBackupReminder =
    hasData && (daysSinceBackup === null || daysSinceBackup > 14);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `padi_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      const nowIso = new Date().toISOString();
      try {
        localStorage.setItem(LAST_BACKUP_KEY, nowIso);
      } catch {
        // Ignore storage error
      }
      setLastBackupAt(nowIso);
      setStatusMessage({
        type: 'success',
        text: 'Cadangan data berhasil diunduh.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Gagal mengekspor data cadangan.',
      });
    }
  };

  const handleShareBackup = async () => {
    try {
      const data = await exportData();
      const fileName = `padi_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
      const file = new File([data], fileName, { type: 'application/json' });

      const nav = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean;
      };
      if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          title: 'Cadangan PadiManager',
          text: 'File cadangan data pertanian PadiManager.',
          files: [file],
        });
        const nowIso = new Date().toISOString();
        try {
          localStorage.setItem(LAST_BACKUP_KEY, nowIso);
        } catch {
          // Ignore storage error
        }
        setLastBackupAt(nowIso);
        setStatusMessage({
          type: 'success',
          text: 'Cadangan berhasil dibagikan.',
        });
      } else {
        await handleExport();
        setStatusMessage({
          type: 'success',
          text: 'Perangkat belum mendukung berbagi file langsung; cadangan diunduh sebagai file JSON.',
        });
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setStatusMessage({
        type: 'error',
        text: 'Gagal membagikan file cadangan.',
      });
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result;
        if (typeof content !== 'string') {
          throw new Error('Isi file tidak dapat dibaca.');
        }

        if (
          window.confirm(
            'Impor cadangan akan mengganti seluruh data saat ini dengan isi file tersebut. Lanjutkan?'
          )
        ) {
          await importData(content, 'replace');
          setStatusMessage({
            type: 'success',
            text: 'Data berhasil dipulihkan dari file cadangan!',
          });
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Gagal mengimpor file cadangan. Pastikan file valid.';
        setStatusMessage({ type: 'error', text: message });
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.onerror = () => {
      setStatusMessage({
        type: 'error',
        text: 'Gagal membaca file dari perangkat.',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleClear = async () => {
    if (window.confirm('Hapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
      await clearData();
      setStatusMessage({
        type: 'success',
        text: 'Semua data telah dihapus dari perangkat.',
      });
    }
  };

  return (
    <div className="p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900">Setelan</h1>
        <p className="text-sm text-stone-500">Kelola data dan preferensi aplikasi.</p>
      </header>

      <div className="space-y-6">
        {statusMessage && (
          <div
            className={`flex items-start gap-2 rounded-2xl border p-4 text-sm font-medium ${
              statusMessage.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600" />
            ) : (
              <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-600" />
            )}
            <span className="flex-1">{statusMessage.text}</span>
          </div>
        )}

        {/* Lokasi & Cuaca */}
        <section>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-stone-400">
            Lokasi Lahan
          </h2>
          <div className="overflow-hidden rounded-2xl border border-stone-100 bg-white">
            <button
              onClick={() => setIsLocationPickerOpen(true)}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <MapPin size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-stone-900">Lokasi Lahan / Cuaca</p>
                <p className="text-xs text-stone-500 truncate">
                  {locName}
                  {province ? `, ${province}` : ''} ({locMode === 'gps' ? 'GPS' : 'Manual'})
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-600">Ubah</span>
            </button>
          </div>
        </section>

        {/* Tampilan */}
        <section>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-stone-400">
            Tampilan
          </h2>
          <div className="overflow-hidden rounded-2xl border border-stone-100 bg-white">
            {deferredPrompt && (
              <button
                onClick={handleInstall}
                className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50 border-b border-stone-50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <MonitorSmartphone size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-stone-900">Instal Aplikasi</p>
                  <p className="text-xs text-stone-500">
                    Pasang PadiManager di layar utama perangkat Anda.
                  </p>
                </div>
              </button>
            )}
            <button
              onClick={onNavigateToLanding}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <LayoutTemplate size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-stone-900">Lihat Landing Page</p>
                <p className="text-xs text-stone-500">
                  Tampilkan halaman perkenalan aplikasi.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Data Management */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-stone-400">
              Manajemen Data
            </h2>
            {needsBackupReminder && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                <AlertTriangle size={11} />
                {lastBackupAt ? 'Cadangkan Ulang' : 'Belum Pernah Cadangkan'}
              </span>
            )}
          </div>
          <div className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-xl bg-white border border-stone-100 p-3 text-center">
              <p className="text-lg font-black text-stone-900">{cycles.length}</p>
              <p className="text-[10px] font-bold uppercase text-stone-400">Siklus</p>
            </div>
            <div className="rounded-xl bg-white border border-stone-100 p-3 text-center">
              <p className="text-lg font-black text-stone-900">{allTasks.length}</p>
              <p className="text-[10px] font-bold uppercase text-stone-400">Tugas</p>
            </div>
            <div className="rounded-xl bg-white border border-stone-100 p-3 text-center">
              <p className="text-lg font-black text-stone-900">{transactions.length}</p>
              <p className="text-[10px] font-bold uppercase text-stone-400">Transaksi</p>
            </div>
            <div className="rounded-xl bg-white border border-stone-100 p-3 text-center">
              <p className="text-lg font-black text-stone-900">{fieldLogs.length}</p>
              <p className="text-[10px] font-bold uppercase text-stone-400">
                Jurnal ({photoCount} foto)
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-100 bg-white">
            <button
              onClick={() => void handleShareBackup()}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50 border-b border-stone-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Share2 size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-stone-900">Bagikan Cadangan</p>
                <p className="text-xs text-stone-500">
                  Kirim file cadangan ke Google Drive, WhatsApp, atau penyimpanan cloud Anda.
                </p>
              </div>
            </button>

            <button
              onClick={() => void handleExport()}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50 border-b border-stone-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Download size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-stone-900">Ekspor Cadangan</p>
                <p className="text-xs text-stone-500">
                  {lastBackupAt
                    ? `Terakhir dicadangkan: ${format(parseISO(lastBackupAt), 'd MMM yyyy, HH:mm', { locale: id })}`
                    : 'Unduh semua data dalam format JSON agar aman.'}
                </p>
              </div>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50 border-b border-stone-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Upload size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-stone-900">Impor Cadangan</p>
                <p className="text-xs text-stone-500">
                  Pulihkan & ganti seluruh data dari file cadangan JSON.
                </p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImport}
                className="hidden"
                accept=".json,application/json"
              />
            </button>

            <button
              onClick={() => void handleClear()}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-stone-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-red-600">Hapus Semua Data</p>
                <p className="text-xs text-stone-500">
                  Bersihkan penyimpanan lokal perangkat.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* App Info */}
        <section>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-stone-400">
            Tentang Aplikasi
          </h2>
          <div className="rounded-2xl border border-stone-100 bg-white p-6">
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-200">
                <ShieldCheck size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black text-stone-900">PadiManager</h3>
                <p className="text-sm font-medium text-emerald-600">Versi 1.2.1</p>
              </div>
            </div>

            <p className="mb-6 text-sm text-stone-500 leading-relaxed">
              Aplikasi manajemen pertanian padi berbasis PWA (Progressive Web App) yang mendukung akses offline penuh untuk jadwal, keuangan, dan panduan budidaya. Data Anda aman tersimpan secara lokal di perangkat ini.
            </p>

            <div className="space-y-4 border-t border-stone-50 pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-400">Pengembang</span>
                <span className="font-bold text-stone-700">Krisdiantoro</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-400">Lisensi</span>
                <span className="font-bold text-stone-700">MIT License</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {isLocationPickerOpen && (
        <LocationPickerModal onClose={() => setIsLocationPickerOpen(false)} />
      )}
    </div>
  );
}
