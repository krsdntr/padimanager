import React, { Suspense, lazy, useState } from 'react';
import { VARIETIES, PESTS_DISEASES, FERTILIZERS } from '../data/knowledgeBase';
import {
  Search,
  Bug,
  Sprout,
  ShieldAlert,
  Droplets,
  AlertTriangle,
  Stethoscope,
  Wrench,
  Loader2,
  FlaskConical,
  Tag,
} from 'lucide-react';
import { JournalDraft, Variety } from '../types';
import {
  searchFertilizers,
  searchPesticides,
  searchPestsDiseases,
  searchVarieties,
} from '../lib/diagnosisUtils';
import { PESTICIDE_CATALOG, PesticideKind } from '../lib/pesticideUtils';

const SymptomChecker = lazy(() => import('./SymptomChecker'));
const FieldTools = lazy(() => import('./FieldTools'));

type EduTab = 'diagnosis' | 'tools' | 'varieties' | 'pests' | 'fertilizers' | 'pesticides';
type VarietyFilter = 'all' | Variety['category'];
type PesticideFilter = 'all' | PesticideKind | 'keong_herbisida';

interface EncyclopediaProps {
  onOpenJournalWithDraft?: (draft: JournalDraft) => void;
}

const PESTICIDE_BADGE: Record<PesticideKind, { label: string; className: string }> = {
  insektisida: { label: 'Insektisida', className: 'bg-orange-100 text-orange-700' },
  fungisida: { label: 'Fungisida', className: 'bg-purple-100 text-purple-700' },
  bakterisida: { label: 'Bakterisida', className: 'bg-red-100 text-red-700' },
  herbisida: { label: 'Herbisida', className: 'bg-lime-100 text-lime-800' },
  moluskisida: { label: 'Keong Mas', className: 'bg-cyan-100 text-cyan-700' },
  hayati: { label: 'Hayati / Nabati', className: 'bg-emerald-100 text-emerald-700' },
};

export default function Encyclopedia({ onOpenJournalWithDraft }: EncyclopediaProps) {
  const [activeTab, setActiveTab] = useState<EduTab>('diagnosis');
  const [searchQuery, setSearchQuery] = useState('');
  const [varietyFilter, setVarietyFilter] = useState<VarietyFilter>('all');
  const [pesticideFilter, setPesticideFilter] = useState<PesticideFilter>('all');

  const filteredVarieties = searchVarieties(VARIETIES, searchQuery).filter(
    (v) => varietyFilter === 'all' || v.category === varietyFilter
  );
  const filteredPests = searchPestsDiseases(PESTS_DISEASES, searchQuery);
  const filteredFertilizers = searchFertilizers(FERTILIZERS, searchQuery);
  const filteredPesticides = searchPesticides(PESTICIDE_CATALOG, searchQuery).filter((p) => {
    if (pesticideFilter === 'all') return true;
    if (pesticideFilter === 'keong_herbisida') {
      return p.kind === 'herbisida' || p.kind === 'moluskisida';
    }
    return p.kind === pesticideFilter;
  });

  const showSearch =
    activeTab === 'varieties' ||
    activeTab === 'pests' ||
    activeTab === 'fertilizers' ||
    activeTab === 'pesticides';

  return (
    <div className="p-4 sm:p-6">
      <header className="mb-4">
        <h1 className="text-2xl font-bold text-stone-900">Pusat Panduan & Alat Bantu</h1>
        <p className="text-sm text-stone-500">
          Cek gejala di sawah, kalkulator praktis, varietas, pupuk, dan katalog obat offline.
        </p>
      </header>

      {/* Tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <TabButton
          active={activeTab === 'diagnosis'}
          onClick={() => setActiveTab('diagnosis')}
          label="Cek Gejala"
          icon={<Stethoscope size={15} />}
        />
        <TabButton
          active={activeTab === 'tools'}
          onClick={() => setActiveTab('tools')}
          label="Alat Bantu"
          icon={<Wrench size={15} />}
        />
        <TabButton
          active={activeTab === 'varieties'}
          onClick={() => setActiveTab('varieties')}
          label={`Varietas (${VARIETIES.length})`}
          icon={<Sprout size={15} />}
        />
        <TabButton
          active={activeTab === 'fertilizers'}
          onClick={() => setActiveTab('fertilizers')}
          label={`Pupuk (${FERTILIZERS.length})`}
          icon={<Droplets size={15} />}
        />
        <TabButton
          active={activeTab === 'pesticides'}
          onClick={() => setActiveTab('pesticides')}
          label={`Obat (${PESTICIDE_CATALOG.length})`}
          icon={<FlaskConical size={15} />}
        />
        <TabButton
          active={activeTab === 'pests'}
          onClick={() => setActiveTab('pests')}
          label="Hama & Penyakit"
          icon={<Bug size={15} />}
        />
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="relative mb-4">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            size={18}
          />
          <input
            type="text"
            placeholder={
              activeTab === 'pesticides'
                ? 'Cari bahan aktif, golongan IRAC, hama, atau merk (mis. Virtako, AmistarTop)...'
                : activeTab === 'fertilizers'
                ? 'Cari nama pupuk, kandungan, atau merk (mis. Mutiara, Phonska, MKP)...'
                : activeTab === 'varieties'
                ? 'Cari varietas, ketahanan, tekstur nasi (mis. Mekongga, pulen, wereng)...'
                : 'Cari nama, gejala (mis. daun kuning, sundep, kresek), atau solusi...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      )}

      {/* Variety category chips */}
      {activeTab === 'varieties' && (
        <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {(['all', 'Inpari', 'Inpago', 'Hipa', 'Lokal'] as VarietyFilter[]).map((cat) => (
            <FilterChip
              key={cat}
              active={varietyFilter === cat}
              onClick={() => setVarietyFilter(cat)}
              label={cat === 'all' ? 'Semua' : cat}
            />
          ))}
        </div>
      )}

      {/* Pesticide kind chips */}
      {activeTab === 'pesticides' && (
        <div className="mb-4 space-y-2.5">
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
            {(
              [
                ['all', 'Semua'],
                ['insektisida', 'Insektisida'],
                ['fungisida', 'Fungisida'],
                ['bakterisida', 'Bakterisida'],
                ['keong_herbisida', 'Herbisida / Keong'],
                ['hayati', 'Hayati'],
              ] as [PesticideFilter, string][]
            ).map(([val, lbl]) => (
              <FilterChip
                key={val}
                active={pesticideFilter === val}
                onClick={() => setPesticideFilter(val)}
                label={lbl}
              />
            ))}
          </div>
          <p className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 leading-snug">
            Nama merk hanya contoh produk umum di kios tani Indonesia. Selalu ikuti dosis resmi pada label kemasan & rotasi golongan IRAC/FRAC.
          </p>
        </div>
      )}

      {/* Lazy tool tabs */}
      {activeTab === 'diagnosis' && (
        <Suspense
          fallback={
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          }
        >
          <SymptomChecker onOpenJournalWithDraft={onOpenJournalWithDraft} />
        </Suspense>
      )}

      {activeTab === 'tools' && (
        <Suspense
          fallback={
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          }
        >
          <FieldTools />
        </Suspense>
      )}

      {/* Reference Content */}
      {showSearch && (
        <div className="space-y-4">
          {activeTab === 'varieties' &&
            (filteredVarieties.length > 0 ? (
              filteredVarieties.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-stone-100"
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="text-base sm:text-lg font-bold text-stone-900">{v.name}</h3>
                    <span className="shrink-0 bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                      {v.category}
                    </span>
                  </div>
                  <p className="mb-3 text-sm text-stone-600 leading-relaxed">{v.description}</p>

                  <div className="mb-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center gap-1">
                      <ShieldAlert size={13} /> Ketahanan
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {v.resistance.map((res, i) => (
                        <span
                          key={i}
                          className="bg-stone-100 text-stone-600 text-xs px-2 py-1 rounded-md"
                        >
                          {res}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <InfoCard label="Umur Panen" value={`${v.harvest_age} Hari`} />
                    <InfoCard label="Potensi Hasil" value={v.yield_potential} />
                    {v.rice_texture && <InfoCard label="Tekstur Nasi" value={v.rice_texture} />}
                    <InfoCard label="Elevasi" value={v.elevation_suitability} />
                    {v.recommended_season && (
                      <InfoCard
                        label="Musim / Cocok Untuk"
                        value={v.recommended_season}
                        className="col-span-2"
                      />
                    )}
                  </div>
                </div>
              ))
            ) : (
              <EmptySearch query={searchQuery} />
            ))}

          {activeTab === 'pests' &&
            (filteredPests.length > 0 ? (
              filteredPests.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-stone-100"
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-stone-900">{p.name}</h3>
                      {p.local_names && p.local_names.length > 0 && (
                        <p className="text-xs text-emerald-700 font-medium mt-0.5">
                          Sebutan petani: {p.local_names.join(', ')}
                        </p>
                      )}
                      {p.scientific_name && (
                        <p className="text-[11px] italic text-stone-400">{p.scientific_name}</p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        p.type === 'pest'
                          ? 'bg-orange-100 text-orange-600'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {p.type === 'pest' ? 'Hama' : 'Penyakit'}
                    </span>
                  </div>

                  {p.field_summary && (
                    <div className="mb-3 rounded-xl bg-amber-50 border border-amber-100 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 mb-0.5">
                        Ringkasan Lapangan
                      </p>
                      <p className="text-xs font-medium text-amber-950 leading-relaxed">
                        {p.field_summary}
                      </p>
                    </div>
                  )}

                  {p.trigger && (
                    <div className="mb-3 bg-stone-50 p-3 rounded-xl border border-stone-100">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> Pemicu Serangan
                      </p>
                      <p className="text-xs text-stone-600 leading-relaxed">{p.trigger}</p>
                    </div>
                  )}

                  <div className="mb-3">
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-stone-400">
                      Gejala yang Terlihat
                    </p>
                    <p className="text-sm text-stone-600 leading-relaxed">{p.symptoms}</p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-600">
                      Solusi Pengendalian
                    </p>
                    <p className="text-sm text-emerald-800 leading-relaxed">{p.solution}</p>
                  </div>
                </div>
              ))
            ) : (
              <EmptySearch query={searchQuery} />
            ))}

          {activeTab === 'fertilizers' &&
            (filteredFertilizers.length > 0 ? (
              filteredFertilizers.map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-stone-100"
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-stone-900">{f.name}</h3>
                      {f.local_names && f.local_names.length > 0 && (
                        <p className="text-xs text-emerald-700 font-medium">
                          {f.local_names.join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          f.type === 'Makro'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        Hara {f.type}
                      </span>
                      {f.subsidy_info && (
                        <span className="text-[10px] font-semibold text-stone-500">
                          {f.subsidy_info}
                        </span>
                      )}
                    </div>
                  </div>

                  {f.field_summary && (
                    <div className="mb-3 rounded-xl bg-emerald-50/70 border border-emerald-100 p-3">
                      <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                        {f.field_summary}
                      </p>
                    </div>
                  )}

                  {f.popular_brands && f.popular_brands.length > 0 && (
                    <div className="mb-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center gap-1">
                        <Tag size={12} /> Contoh Merk di Kios Tani
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {f.popular_brands.map((brand) => (
                          <span
                            key={brand}
                            className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                          >
                            {brand}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    {f.nutrient_content && (
                      <InfoCard
                        label="Kandungan Hara"
                        value={f.nutrient_content}
                        className="col-span-2"
                      />
                    )}
                    <InfoCard label="Dosis Standar" value={f.dosage_per_ha} />
                    <InfoCard label="Waktu Aplikasi" value={f.application_time} />
                  </div>

                  <div className="space-y-2.5">
                    <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600 mb-1">
                        Ciri Kekurangan Pupuk
                      </p>
                      <p className="text-xs text-orange-800 leading-relaxed">
                        {f.deficiency_symptoms}
                      </p>
                    </div>

                    {f.toxicity_symptoms && (
                      <div className="bg-red-50 p-3 rounded-xl border border-red-100">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 mb-1">
                          Risiko Bila Kebanyakan
                        </p>
                        <p className="text-xs text-red-800 leading-relaxed">
                          {f.toxicity_symptoms}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <EmptySearch query={searchQuery} />
            ))}

          {activeTab === 'pesticides' &&
            (filteredPesticides.length > 0 ? (
              filteredPesticides.map((p) => {
                const badge = PESTICIDE_BADGE[p.kind];
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-stone-100 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-stone-900">
                          {p.activeIngredient}
                        </h3>
                        <p className="text-xs text-stone-500 mt-0.5">{p.target}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                          {p.iracGroup}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center gap-1">
                        <Tag size={12} /> Contoh Merk Dagang
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {p.exampleBrands.map((b) => (
                          <span
                            key={b}
                            className="rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-semibold text-stone-700"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <InfoCard label="Kisaran Dosis Umum" value={p.dosageGuide} />
                      <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-100">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          Tips Aplikasi & Rotasi
                        </p>
                        <p className="text-xs text-emerald-900 mt-1 leading-relaxed">
                          {p.applicationNote}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptySearch query={searchQuery} />
            ))}
        </div>
      )}
    </div>
  );
}

function EmptySearch({ query }: { query: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-8 text-center text-sm text-stone-500">
      Tidak ditemukan hasil untuk <strong>"{query}"</strong>. Coba kata kunci lain seperti{' '}
      <em>Mekongga</em>, <em>Mutiara</em>, <em>Virtako</em>, atau <em>kresek</em>.
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  key?: string;
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
        active
          ? 'bg-stone-900 text-white'
          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
      }`}
    >
      {label}
    </button>
  );
}

function TabButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
        active
          ? 'bg-emerald-600 text-white shadow-md'
          : 'bg-white text-stone-500 border border-stone-100'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function InfoCard({
  label,
  value,
  className = '',
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-xl bg-stone-50 p-3 border border-stone-100 ${className}`}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{label}</p>
      <p className="text-xs sm:text-sm font-bold text-stone-700 mt-1">{value}</p>
    </div>
  );
}
