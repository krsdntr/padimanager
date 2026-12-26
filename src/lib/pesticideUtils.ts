import { parseISO } from 'date-fns';
import { FieldLog } from '../types';

export type PesticideKind =
  | 'insektisida'
  | 'fungisida'
  | 'bakterisida'
  | 'herbisida'
  | 'moluskisida'
  | 'hayati';

export interface PesticideOption {
  id: string;
  activeIngredient: string;
  iracGroup: string;
  kind: PesticideKind;
  target: string;
  exampleBrands: string[];
  dosageGuide: string;
  applicationNote: string;
}

export const PESTICIDE_CATALOG: PesticideOption[] = [
  {
    id: 'imidakloprid',
    activeIngredient: 'Imidakloprid',
    iracGroup: 'IRAC 4A',
    kind: 'insektisida',
    target: 'Wereng Batang Coklat & Wereng Hijau',
    exampleBrands: ['Confidor', 'Winder', 'Avidor', 'Summit'],
    dosageGuide: '0,5–1 ml/L (≈ 8–15 ml/tangki 16L)',
    applicationNote: 'Arahkan nosel langsung ke pangkal batang. Jangan diulang berturut-turut bersama golongan 4A lain (Tiametoksam/Dinotefuran).',
  },
  {
    id: 'tiametoksam',
    activeIngredient: 'Tiametoksam',
    iracGroup: 'IRAC 4A',
    kind: 'insektisida',
    target: 'Wereng Hijau (vektor Tungro) & WBC',
    exampleBrands: ['Actara 25 WG', 'Vantex (campuran)'],
    dosageGuide: '0,25–0,5 g/L (≈ 4–8 g/tangki 16L)',
    applicationNote: 'Efektif untuk pencegahan Tungro di fase bibit/anakan. Tetap satu golongan dengan Imidakloprid.',
  },
  {
    id: 'dinotefuran',
    activeIngredient: 'Dinotefuran',
    iracGroup: 'IRAC 4A',
    kind: 'insektisida',
    target: 'Wereng Batang Coklat & Wereng Punggung Putih',
    exampleBrands: ['Oshin 20 WP', 'Starkle 20 SG'],
    dosageGuide: '0,5–1 g/L (≈ 8–16 g/tangki 16L)',
    applicationNote: 'Sistemik kuat dan cepat masuk ke jaringan batang. Rotasikan ke golongan 16 atau 9B pada semprotan berikutnya.',
  },
  {
    id: 'buprofezin',
    activeIngredient: 'Buprofezin',
    iracGroup: 'IRAC 16',
    kind: 'insektisida',
    target: 'Nimfa (anakan) Wereng Batang Coklat',
    exampleBrands: ['Applaud 10 WP', 'Applaud 400 SC'],
    dosageGuide: '1–1,5 ml/L (≈ 16–24 ml/tangki 16L)',
    applicationNote: 'Menghambat pergantian kulit anakan wereng & relatif aman bagi laba-laba predator alami.',
  },
  {
    id: 'pimetrozin',
    activeIngredient: 'Pimetrozin',
    iracGroup: 'IRAC 9B',
    kind: 'insektisida',
    target: 'Wereng Batang Coklat (dewasa & nimfa)',
    exampleBrands: ['Plenum 50 WG', 'Chess'],
    dosageGuide: '0,5–0,75 g/L (≈ 8–12 g/tangki 16L)',
    applicationNote: 'Menghentikan aktivitas makan wereng dengan cepat. Sangat baik sebagai pasangan rotasi setelah golongan 4A.',
  },
  {
    id: 'dimehipo',
    activeIngredient: 'Dimehipo',
    iracGroup: 'IRAC 14',
    kind: 'insektisida',
    target: 'Penggerek Batang (Sundep / Beluk) & Hama Putih',
    exampleBrands: ['Spontan 400 SL', 'Manuver 400 SL', 'Santoat'],
    dosageGuide: '1,5–2 ml/L (≈ 25–30 ml/tangki 16L)',
    applicationNote: 'Aplikasikan saat puncak ngengat/telur menetas. Jangan terlalu sering agar musuh alami tetap terjaga.',
  },
  {
    id: 'klorantraniliprol',
    activeIngredient: 'Klorantraniliprol',
    iracGroup: 'IRAC 28',
    kind: 'insektisida',
    target: 'Penggerek Batang (Sundep/Beluk) & Ulat Pelipat Daun',
    exampleBrands: ['Prevathon 50 SC', 'Virtako (campuran + Tiametoksam)'],
    dosageGuide: '1–1,5 ml/L (≈ 16–24 ml/tangki 16L)',
    applicationNote: 'Daya tahan lama untuk melindungi batang dari ulat penggerek. Catat bila memakai campuran Virtako (juga mengandung 4A).',
  },
  {
    id: 'fipronil',
    activeIngredient: 'Fipronil',
    iracGroup: 'IRAC 2B',
    kind: 'insektisida',
    target: 'Penggerek Batang, Wereng, & Ganjur',
    exampleBrands: ['Regent 50 SC', 'Regent 0,3 G (tabur)'],
    dosageGuide: '1–1,5 ml/L (≈ 16–24 ml/tangki 16L)',
    applicationNote: 'Bisa digunakan cair (semprot) atau butiran (tabur saat olah/vegetatif). Gunakan sesuai ambang ekonomi.',
  },
  {
    id: 'abamektin',
    activeIngredient: 'Abamektin',
    iracGroup: 'IRAC 6',
    kind: 'insektisida',
    target: 'Ulat, Thrips, & Penggerek Daun',
    exampleBrands: ['Agrimec 18 EC', 'Demolish 18 EC', 'Abacel'],
    dosageGuide: '0,5–1 ml/L (≈ 8–16 ml/tangki 16L)',
    applicationNote: 'Semprot pagi atau sore hari karena cepat terurai oleh sinar matahari terik.',
  },
  {
    id: 'bpmc',
    activeIngredient: 'BPMC / Fenobukarb',
    iracGroup: 'IRAC 1A',
    kind: 'insektisida',
    target: 'Wereng & Walang Sangit (kontak cepat)',
    exampleBrands: ['Bassa 500 EC', 'Hopcin 500 EC', 'Dharmabas'],
    dosageGuide: '1,5–2 ml/L (≈ 25–30 ml/tangki 16L)',
    applicationNote: 'Efek jatuh cepat (knockdown). Hindari menyemprot saat bunga padi sedang mekar penuh (pagi 08.00–11.00).',
  },
  {
    id: 'azoksistrobin',
    activeIngredient: 'Azoksistrobin (+ Difenokonazol)',
    iracGroup: 'FRAC 11',
    kind: 'fungisida',
    target: 'Blas, Hawar Pelepah, & Bercak Daun',
    exampleBrands: ['AmistarTop 325 SC', 'Bion-M (pendamping)', 'Miravis Duo'],
    dosageGuide: '0,75–1 ml/L (≈ 12–16 ml/tangki 16L)',
    applicationNote: 'Sangat baik di fase bunting (55–65 HST) untuk melindungi daun bendera dan menjaga bulir tetap cerah bernas.',
  },
  {
    id: 'difenokonazol',
    activeIngredient: 'Difenokonazol',
    iracGroup: 'FRAC 3',
    kind: 'fungisida',
    target: 'Hawar Pelepah, Bercak Coklat, & Busuk Malai',
    exampleBrands: ['Score 250 EC', 'Ziflo', 'Explore'],
    dosageGuide: '0,5–1 ml/L (≈ 8–16 ml/tangki 16L)',
    applicationNote: 'Fungisida sistemik sekaligus membantu daun bendera tetap hijau lebih lama.',
  },
  {
    id: 'trisiklazol',
    activeIngredient: 'Trisiklazol',
    iracGroup: 'FRAC I1',
    kind: 'fungisida',
    target: 'Penyakit Blas Daun & Patah Leher',
    exampleBrands: ['Beam 75 WP', 'Filia 525 SE (+ Propikonazol)', 'Blastgon'],
    dosageGuide: '0,5–1 g/L (≈ 8–16 g/tangki 16L)',
    applicationNote: 'Andalan khusus pencegahan & penanganan penyakit Blas. Semprot menjelang keluar malai di musim hujan.',
  },
  {
    id: 'bakterisida-tembaga',
    activeIngredient: 'Tembaga Oksida / Streptomisin / Oksitetrasiklin',
    iracGroup: 'FRAC M01',
    kind: 'bakterisida',
    target: 'Hawar Daun Bakteri (Kresek / HDB)',
    exampleBrands: ['Nordox 56 WP', 'Kocide', 'Bactocyn', 'Agrept 20 WP'],
    dosageGuide: '1–2 g/L sesuai label kemasan',
    applicationNote: 'Digunakan saat gejala kresek mulai meluas di musim hujan berangin. Imbangi dengan pengurangan dosis Urea.',
  },
  {
    id: 'moluskisida-keong',
    activeIngredient: 'Niklosamida / Metaldehida',
    iracGroup: 'MOLL',
    kind: 'moluskisida',
    target: 'Keong Mas (Siput Murbei)',
    exampleBrands: ['Toxiput', 'Snaildown', 'Bentan', 'Sidamoll'],
    dosageGuide: 'Tabur tipis merata di genangan dangkal (sesuai label)',
    applicationNote: 'Gunakan hanya pada 0–21 HST bila keong sangat banyak. Jauhkan bebek/ikan dari air lahan beberapa hari.',
  },
  {
    id: 'herbisida-padi',
    activeIngredient: 'Metil Metsulfuron / Bispiribak Sodium',
    iracGroup: 'HRAC B',
    kind: 'herbisida',
    target: 'Gulma berdaun lebar, rumput, & teki sawah',
    exampleBrands: ['Ally Plus', 'Nominee 100 OF', 'Clipper', 'Topshot'],
    dosageGuide: 'Sesuai jenis gulma & umur padi (cek label)',
    applicationNote: 'Semprot pada gulma muda (10–25 HST) dalam kondisi air macak-macak agar tidak merusak pertumbuhan padi.',
  },
  {
    id: 'hayati',
    activeIngredient: 'Agens Hayati / Nabati (Beauveria, Trichoderma)',
    iracGroup: 'BIO',
    kind: 'hayati',
    target: 'Pencegahan wereng, ulat, & jamur tanah/pelepah',
    exampleBrands: ['Trichoderma Cair/Padat', 'Beauveria bassiana', 'Metarhizium', 'Mimba'],
    dosageGuide: '5–10 ml/L (atau tabur saat olah tanah)',
    applicationNote: 'Aman bagi lingkungan & predator alami. Semprot sore hari dan jangan dicampur langsung dengan fungisida kimia.',
  },
];

export interface RotationCheckResult {
  status: 'safe' | 'warning' | 'danger';
  consecutiveCount: number;
  message: string;
  suggestedAlternatives: PesticideOption[];
}

export function checkPesticideRotation(
  logs: FieldLog[],
  nextIracGroup: string
): RotationCheckResult {
  const group = nextIracGroup.trim().toUpperCase();
  if (!group || group === 'BIO' || group === 'MOLL') {
    return {
      status: 'safe',
      consecutiveCount: 0,
      message:
        group === 'MOLL'
          ? 'Moluskisida dipakai selektif di awal tanam — tetap utamakan pengeringan berselang & ambil telur manual.'
          : 'Agen hayati/nabati aman digunakan tanpa risiko resistensi golongan kimia.',
      suggestedAlternatives: [],
    };
  }

  const sprayLogs = logs
    .filter((l) => l.type === 'pesticide' && l.irac_group && l.irac_group.trim().length > 0)
    .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());

  if (sprayLogs.length === 0) {
    return {
      status: 'safe',
      consecutiveCount: 0,
      message: `Golongan ${group} aman untuk aplikasi pertama pada siklus ini.`,
      suggestedAlternatives: [],
    };
  }

  let consecutiveCount = 0;
  for (const log of sprayLogs) {
    if ((log.irac_group || '').trim().toUpperCase() === group) {
      consecutiveCount++;
    } else {
      break;
    }
  }

  if (consecutiveCount === 0) {
    const lastGroup = (sprayLogs[0].irac_group || '').trim().toUpperCase();
    return {
      status: 'safe',
      consecutiveCount: 0,
      message: `Rotasi baik! Aplikasi sebelumnya menggunakan ${lastGroup}, sekarang berganti ke ${group}.`,
      suggestedAlternatives: [],
    };
  }

  const isFrac = group.startsWith('FRAC');
  const isHrac = group.startsWith('HRAC');
  const suggestedAlternatives = PESTICIDE_CATALOG.filter((p) => {
    if (p.iracGroup === group) return false;
    if (p.iracGroup === 'BIO' || p.iracGroup === 'MOLL') return false;
    if (isHrac) return false;
    return isFrac ? p.kind === 'fungisida' || p.kind === 'bakterisida' : p.kind === 'insektisida';
  }).slice(0, 3);

  if (consecutiveCount >= 2) {
    return {
      status: 'danger',
      consecutiveCount,
      message: `Peringatan keras! Golongan ${group} sudah dipakai ${consecutiveCount}x berturut-turut. Risiko kebal (resistensi) hama/jamur sangat tinggi — segera rotasi bahan aktif.`,
      suggestedAlternatives,
    };
  }

  return {
    status: 'warning',
    consecutiveCount,
    message: `Perhatian: penyemprotan terakhir juga memakai golongan ${group}. Disarankan berganti ke golongan lain untuk mencegah resistensi.`,
    suggestedAlternatives,
  };
}
