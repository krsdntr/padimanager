import { FERTILIZERS, PESTS_DISEASES } from '../data/knowledgeBase';
import { Fertilizer, PestDisease, PlantPart, Variety } from '../types';
import { PesticideOption } from './pesticideUtils';

export const PLANT_PARTS: { id: PlantPart; label: string; desc: string }[] = [
  { id: 'daun', label: 'Daun', desc: 'Kuning, bercak, kering, atau terbakar' },
  { id: 'batang', label: 'Batang & Pelepah', desc: 'Lubang, serangga, rebah, atau busuk' },
  { id: 'malai', label: 'Malai & Gabah', desc: 'Hampa, putih (beluk), patah leher' },
  { id: 'bibit', label: 'Bibit Muda', desc: 'Layu, dimakan keong, atau hilang' },
  { id: 'akar', label: 'Akar & Tumbuh', desc: 'Kerdil, akar pendek, atau kaku' },
];

export interface SymptomOption {
  tag: string;
  label: string;
  parts: PlantPart[];
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  { tag: 'daun_kuning_cokelat', label: 'Daun menguning lalu cokelat mengering', parts: ['daun'] },
  { tag: 'tepi_daun_kering_kresek', label: 'Tepi/ujung daun kering seperti terbakar (kresek)', parts: ['daun', 'bibit'] },
  { tag: 'bercak_belah_ketupat', label: 'Bercak berbentuk belah ketupat abu-abu di daun', parts: ['daun'] },
  { tag: 'bercak_cokelat_daun', label: 'Banyak bintik/bercak cokelat kecil pada daun', parts: ['daun'] },
  { tag: 'daun_bawah_kuning', label: 'Daun bagian bawah (tua) menguning merata', parts: ['daun'] },
  { tag: 'daun_muda_kuning', label: 'Daun bagian atas (pucuk muda) kuning pucat', parts: ['daun'] },
  { tag: 'daun_kuning_oranye', label: 'Daun berubah kuning-oranye dari ujung', parts: ['daun', 'bibit'] },
  { tag: 'tepi_daun_terbakar', label: 'Pinggir daun mengerut dan kemerahan seperti terbakar', parts: ['daun'] },
  { tag: 'serangga_pangkal_batang', label: 'Ada serangga cokelat kecil di pangkal batang', parts: ['batang'] },
  { tag: 'serangga_hijau_daun', label: 'Banyak serangga hijau kecil melompat di daun', parts: ['daun', 'batang'] },
  { tag: 'pucuk_kering_sundep', label: 'Pucuk/tunas tengah layu kering & mudah dicabut (sundep)', parts: ['batang', 'daun'] },
  { tag: 'batang_berlubang', label: 'Ada lubang gerek di batang padi', parts: ['batang'] },
  { tag: 'bercak_pelepah', label: 'Bercak belang putih-cokelat pada pelepah dekat air', parts: ['batang'] },
  { tag: 'batang_terpotong', label: 'Pangkal batang terpotong rapi di dekat tanah/air', parts: ['batang', 'bibit'] },
  { tag: 'tanaman_rehab_tengah', label: 'Padi rebah/rusak meluas dari tengah petakan', parts: ['batang', 'malai'] },
  { tag: 'malai_putih_beluk', label: 'Malai keluar berwarna putih & seluruhnya kosong (beluk)', parts: ['malai'] },
  { tag: 'leher_malai_patah', label: 'Pangkal/leher malai menghitam lalu patah', parts: ['malai'] },
  { tag: 'gabah_hampa', label: 'Banyak gabah kosong/hampa saat pengisian bulir', parts: ['malai'] },
  { tag: 'bercak_gabah', label: 'Bercak hitam/cokelat pada kulit gabah', parts: ['malai'] },
  { tag: 'bau_menyengat', label: 'Terdapat serangga berbau menyengat di malai', parts: ['malai'] },
  { tag: 'bibit_dimakan', label: 'Bibit baru tanam hilang atau tergerogoti', parts: ['bibit'] },
  { tag: 'bibit_layu', label: 'Bibit muda layu terpelintir kehijauan', parts: ['bibit'] },
  { tag: 'tanaman_kerdil', label: 'Tanaman kerdil, anakan sangat sedikit', parts: ['akar', 'daun', 'bibit'] },
  { tag: 'akar_pendek_kaku', label: 'Akar lemah/pendek, daun kaku menyempit', parts: ['akar'] },
];

export interface DiagnosisResult {
  id: string;
  kind: 'pest' | 'disease' | 'deficiency';
  name: string;
  localNames: string[];
  summary: string;
  symptoms: string;
  action: string;
  matchedTags: string[];
  score: number; // 0-100
}

export function diagnoseSymptoms(
  selectedPart: PlantPart | 'all',
  selectedTags: string[]
): DiagnosisResult[] {
  if (selectedTags.length === 0) return [];

  const results: DiagnosisResult[] = [];

  for (const item of PESTS_DISEASES) {
    const itemTags = item.symptom_tags || [];
    const matched = selectedTags.filter((t) => itemTags.includes(t));
    if (matched.length === 0) continue;

    const partBonus =
      selectedPart !== 'all' && item.affected_parts?.includes(selectedPart) ? 10 : 0;
    const baseScore = (matched.length / selectedTags.length) * 75 + (matched.length / Math.max(1, itemTags.length)) * 15;
    const score = Math.min(100, Math.round(baseScore + partBonus));

    results.push({
      id: item.id,
      kind: item.type,
      name: item.name,
      localNames: item.local_names || [],
      summary: item.field_summary || item.symptoms,
      symptoms: item.symptoms,
      action: item.solution,
      matchedTags: matched,
      score,
    });
  }

  for (const fert of FERTILIZERS) {
    const fertTags = fert.symptom_tags || [];
    const matched = selectedTags.filter((t) => fertTags.includes(t));
    if (matched.length === 0) continue;

    const partBonus =
      selectedPart !== 'all' && fert.affected_parts?.includes(selectedPart) ? 10 : 0;
    const baseScore = (matched.length / selectedTags.length) * 70 + (matched.length / Math.max(1, fertTags.length)) * 15;
    const score = Math.min(100, Math.round(baseScore + partBonus));

    results.push({
      id: `def-${fert.id}`,
      kind: 'deficiency',
      name: `Kekurangan ${fert.name}`,
      localNames: fert.local_names || [],
      summary: fert.field_summary || fert.deficiency_symptoms,
      symptoms: fert.deficiency_symptoms,
      action: `Tambahkan ${fert.name} (${fert.dosage_per_ha}). Waktu aplikasi: ${fert.application_time}`,
      matchedTags: matched,
      score,
    });
  }

  return results.sort((a, b) => b.score - a.score || b.matchedTags.length - a.matchedTags.length);
}

function matchesQuery(fields: (string | string[] | undefined)[], query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((field) => {
    if (!field) return false;
    if (Array.isArray(field)) {
      return field.some((item) => item.toLowerCase().includes(q));
    }
    return field.toLowerCase().includes(q);
  });
}

export function searchVarieties(items: Variety[], query: string): Variety[] {
  return items.filter((v) =>
    matchesQuery(
      [
        v.name,
        v.category,
        v.description,
        v.elevation_suitability,
        v.resistance,
        v.rice_texture,
        v.recommended_season,
      ],
      query
    )
  );
}

export function searchPestsDiseases(items: PestDisease[], query: string): PestDisease[] {
  return items.filter((p) =>
    matchesQuery(
      [
        p.name,
        p.scientific_name,
        p.local_names,
        p.field_summary,
        p.symptoms,
        p.solution,
        p.trigger,
      ],
      query
    )
  );
}

export function searchFertilizers(items: Fertilizer[], query: string): Fertilizer[] {
  return items.filter((f) =>
    matchesQuery(
      [
        f.name,
        f.type,
        f.local_names,
        f.field_summary,
        f.description,
        f.deficiency_symptoms,
        f.toxicity_symptoms,
        f.application_time,
        f.nutrient_content,
        f.popular_brands,
        f.subsidy_info,
      ],
      query
    )
  );
}

export function searchPesticides(items: PesticideOption[], query: string): PesticideOption[] {
  return items.filter((p) =>
    matchesQuery(
      [
        p.activeIngredient,
        p.iracGroup,
        p.kind,
        p.target,
        p.exampleBrands,
        p.dosageGuide,
        p.applicationNote,
      ],
      query
    )
  );
}
