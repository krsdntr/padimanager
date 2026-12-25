import React, { useMemo, useState } from 'react';
import {
  Stethoscope,
  Check,
  RotateCcw,
  NotebookPen,
  Bug,
  ShieldAlert,
  Droplets,
} from 'lucide-react';
import { JournalDraft, PlantPart } from '../types';
import {
  PLANT_PARTS,
  SYMPTOM_OPTIONS,
  diagnoseSymptoms,
} from '../lib/diagnosisUtils';

interface SymptomCheckerProps {
  onOpenJournalWithDraft?: (draft: JournalDraft) => void;
}

export default function SymptomChecker({ onOpenJournalWithDraft }: SymptomCheckerProps) {
  const [selectedPart, setSelectedPart] = useState<PlantPart | 'all'>('daun');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const visibleSymptoms = useMemo(() => {
    if (selectedPart === 'all') return SYMPTOM_OPTIONS;
    return SYMPTOM_OPTIONS.filter((s) => s.parts.includes(selectedPart));
  }, [selectedPart]);

  const results = useMemo(
    () => diagnoseSymptoms(selectedPart, selectedTags),
    [selectedPart, selectedTags]
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetAll = () => {
    setSelectedPart('daun');
    setSelectedTags([]);
  };

  return (
    <div className="space-y-5">
      {/* Intro */}
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
        <div className="p-2 bg-white rounded-xl text-emerald-600 shadow-sm shrink-0">
          <Stethoscope size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-emerald-900">Cek Gejala Padi (Offline)</h2>
          <p className="text-xs text-emerald-800/90 mt-0.5 leading-relaxed">
            Pilih bagian tanaman yang bermasalah lalu centang ciri yang terlihat di sawah untuk mengetahui kemungkinan hama, penyakit, atau kekurangan pupuk.
          </p>
        </div>
      </div>

      {/* Step 1: Plant part */}
      <section className="rounded-2xl bg-white border border-stone-100 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            1. Bagian Tanaman Bermasalah
          </h3>
          {selectedTags.length > 0 && (
            <button
              onClick={resetAll}
              className="flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-stone-800"
            >
              <RotateCcw size={12} /> Reset
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PLANT_PARTS.map((part) => {
            const active = selectedPart === part.id;
            return (
              <button
                key={part.id}
                onClick={() => setSelectedPart(part.id)}
                className={`rounded-xl border-2 p-2.5 text-left transition-all ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-100 bg-stone-50/70 text-stone-700 hover:border-stone-200'
                }`}
              >
                <p className="text-xs font-bold">{part.label}</p>
                <p className="text-[10px] opacity-75 leading-tight mt-0.5">{part.desc}</p>
              </button>
            );
          })}
          <button
            onClick={() => setSelectedPart('all')}
            className={`rounded-xl border-2 p-2.5 text-left transition-all ${
              selectedPart === 'all'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : 'border-stone-100 bg-stone-50/70 text-stone-700 hover:border-stone-200'
            }`}
          >
            <p className="text-xs font-bold">Semua Bagian</p>
            <p className="text-[10px] opacity-75 leading-tight mt-0.5">
              Tampilkan seluruh daftar ciri
            </p>
          </button>
        </div>
      </section>

      {/* Step 2: Symptoms */}
      <section className="rounded-2xl bg-white border border-stone-100 p-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
          2. Centang Ciri yang Terlihat ({selectedTags.length} dipilih)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {visibleSymptoms.map((sym) => {
            const checked = selectedTags.includes(sym.tag);
            return (
              <button
                key={sym.tag}
                onClick={() => toggleTag(sym.tag)}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition-all ${
                  checked
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    checked
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-stone-300 bg-white'
                  }`}
                >
                  {checked && <Check size={11} />}
                </span>
                <span>{sym.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-900">
          Hasil Kemungkinan Diagnosis
          {selectedTags.length > 0 && ` (${results.length} ditemukan)`}
        </h3>

        {selectedTags.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-6 text-center text-xs text-stone-500">
            Pilih minimal 1 ciri gejala di atas untuk melihat kemungkinan penyebab & solusinya.
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-xs text-stone-500">
            Belum ada kecocokan persis. Coba kurangi atau ganti pilihan gejala.
          </div>
        ) : (
          results.slice(0, 6).map((res) => {
            const badgeStyle =
              res.kind === 'pest'
                ? 'bg-orange-100 text-orange-700'
                : res.kind === 'disease'
                ? 'bg-red-100 text-red-700'
                : 'bg-blue-100 text-blue-700';
            const KindIcon =
              res.kind === 'pest'
                ? Bug
                : res.kind === 'disease'
                ? ShieldAlert
                : Droplets;

            return (
              <div
                key={res.id}
                className="rounded-2xl border border-stone-100 bg-white p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle}`}
                      >
                        <KindIcon size={11} />
                        {res.kind === 'pest'
                          ? 'Hama'
                          : res.kind === 'disease'
                          ? 'Penyakit'
                          : 'Kurang Hara'}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        Cocok {res.score}%
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-base font-bold text-stone-900">{res.name}</h4>
                    {res.localNames.length > 0 && (
                      <p className="text-[11px] text-stone-400">
                        Sebutan lain: {res.localNames.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed">{res.summary}</p>

                <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    Langkah Penanganan Cepat
                  </p>
                  <p className="text-xs text-emerald-900 leading-relaxed">{res.action}</p>
                </div>

                {onOpenJournalWithDraft && (
                  <button
                    onClick={() =>
                      onOpenJournalWithDraft({
                        type: 'observation',
                        title: `Dugaan: ${res.name}`,
                        notes: `Gejala teramati (${res.matchedTags.length} ciri cocok). Rencana penanganan: ${res.action}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100"
                  >
                    <NotebookPen size={14} className="text-emerald-600" />
                    Catat ke Jurnal Sawah
                  </button>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
