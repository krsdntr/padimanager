import { parseISO } from 'date-fns';
import { FieldLog } from '../types';

export interface PesticideOption {
  id: string;
  activeIngredient: string;
  iracGroup: string;
  kind: 'insektisida' | 'fungisida' | 'hayati';
  target: string;
}

export const PESTICIDE_CATALOG: PesticideOption[] = [
  {
    id: 'imidakloprid',
    activeIngredient: 'Imidakloprid',
    iracGroup: 'IRAC 4A',
    kind: 'insektisida',
    target: 'Wereng Batang Coklat & Wereng Hijau',
  },
  {
    id: 'tiametoksam',
    activeIngredient: 'Tiametoksam',
    iracGroup: 'IRAC 4A',
    kind: 'insektisida',
    target: 'Wereng Hijau (vektor Tungro) & WBC',
  },
  {
    id: 'buprofezin',
    activeIngredient: 'Buprofezin',
    iracGroup: 'IRAC 16',
    kind: 'insektisida',
    target: 'Nimfa Wereng Batang Coklat',
  },
  {
    id: 'pimetrozin',
    activeIngredient: 'Pimetrozin',
    iracGroup: 'IRAC 9B',
    kind: 'insektisida',
    target: 'Wereng Batang Coklat (tahan lama)',
  },
  {
    id: 'dimehipo',
    activeIngredient: 'Dimehipo',
    iracGroup: 'IRAC 14',
    kind: 'insektisida',
    target: 'Penggerek Batang (Sundep/Beluk)',
  },
  {
    id: 'klorantraniliprol',
    activeIngredient: 'Klorantraniliprol',
    iracGroup: 'IRAC 28',
    kind: 'insektisida',
    target: 'Penggerek Batang & Ulat Pelipat Daun',
  },
  {
    id: 'fipronil',
    activeIngredient: 'Fipronil',
    iracGroup: 'IRAC 2B',
    kind: 'insektisida',
    target: 'Penggerek Batang & Wereng',
  },
  {
    id: 'abamektin',
    activeIngredient: 'Abamektin',
    iracGroup: 'IRAC 6',
    kind: 'insektisida',
    target: 'Ulat, Thrips, dan Penggerek Daun',
  },
  {
    id: 'bpmc',
    activeIngredient: 'BPMC / Fenobukarb',
    iracGroup: 'IRAC 1A',
    kind: 'insektisida',
    target: 'Wereng & Walang Sangit (kontak cepat)',
  },
  {
    id: 'azoksistrobin',
    activeIngredient: 'Azoksistrobin',
    iracGroup: 'FRAC 11',
    kind: 'fungisida',
    target: 'Blas, Hawar Pelepah, & Bercak Daun',
  },
  {
    id: 'difenokonazol',
    activeIngredient: 'Difenokonazol',
    iracGroup: 'FRAC 3',
    kind: 'fungisida',
    target: 'Hawar Pelepah & Bercak Coklat',
  },
  {
    id: 'trisiklazol',
    activeIngredient: 'Trisiklazol',
    iracGroup: 'FRAC I1',
    kind: 'fungisida',
    target: 'Penyakit Blas / Patah Leher',
  },
  {
    id: 'hayati',
    activeIngredient: 'Hayati / Nabati (Beauveria, Trichoderma)',
    iracGroup: 'BIO',
    kind: 'hayati',
    target: 'Pengendalian ramah lingkungan & pencegahan',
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
  if (!group || group === 'BIO') {
    return {
      status: 'safe',
      consecutiveCount: 0,
      message: 'Agen hayati/nabati aman digunakan tanpa risiko resistensi golongan kimia.',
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
  const suggestedAlternatives = PESTICIDE_CATALOG.filter((p) => {
    if (p.iracGroup === group) return false;
    if (p.iracGroup === 'BIO') return false;
    return isFrac ? p.kind === 'fungisida' : p.kind === 'insektisida';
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
