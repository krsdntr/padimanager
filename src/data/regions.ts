export interface RegionItem {
  id: string;
  name: string;
  province: string;
  lat: number;
  lon: number;
}

export const DEFAULT_REGION: RegionItem = {
  id: 'karawang',
  name: 'Karawang',
  province: 'Jawa Barat',
  lat: -6.3063,
  lon: 107.3019,
};

export const INDONESIA_REGIONS: RegionItem[] = [
  DEFAULT_REGION,
  { id: 'indramayu', name: 'Indramayu', province: 'Jawa Barat', lat: -6.3276, lon: 108.3249 },
  { id: 'subang', name: 'Subang', province: 'Jawa Barat', lat: -6.5715, lon: 107.7587 },
  { id: 'cianjur', name: 'Cianjur', province: 'Jawa Barat', lat: -6.8168, lon: 107.1425 },
  { id: 'demak', name: 'Demak', province: 'Jawa Tengah', lat: -6.8948, lon: 110.6386 },
  { id: 'grobogan', name: 'Grobogan', province: 'Jawa Tengah', lat: -7.0906, lon: 110.9163 },
  { id: 'cilacap', name: 'Cilacap', province: 'Jawa Tengah', lat: -7.7279, lon: 109.0059 },
  { id: 'sragen', name: 'Sragen', province: 'Jawa Tengah', lat: -7.4272, lon: 111.0222 },
  { id: 'brebes', name: 'Brebes', province: 'Jawa Tengah', lat: -6.8706, lon: 109.0369 },
  { id: 'lamongan', name: 'Lamongan', province: 'Jawa Timur', lat: -7.1205, lon: 112.4152 },
  { id: 'ngawi', name: 'Ngawi', province: 'Jawa Timur', lat: -7.4034, lon: 111.4461 },
  { id: 'bojonegoro', name: 'Bojonegoro', province: 'Jawa Timur', lat: -7.1502, lon: 111.8817 },
  { id: 'jember', name: 'Jember', province: 'Jawa Timur', lat: -8.1724, lon: 113.7007 },
  { id: 'banyuwangi', name: 'Banyuwangi', province: 'Jawa Timur', lat: -8.2192, lon: 114.3691 },
  { id: 'bantul', name: 'Bantul', province: 'DI Yogyakarta', lat: -7.8881, lon: 110.3289 },
  { id: 'sleman', name: 'Sleman', province: 'DI Yogyakarta', lat: -7.7161, lon: 110.3556 },
  { id: 'serang', name: 'Serang', province: 'Banten', lat: -6.1149, lon: 106.1503 },
  { id: 'pandeglang', name: 'Pandeglang', province: 'Banten', lat: -6.3084, lon: 106.1066 },
  { id: 'tabanan', name: 'Tabanan', province: 'Bali', lat: -8.5413, lon: 115.1252 },
  { id: 'lombok-tengah', name: 'Lombok Tengah', province: 'Nusa Tenggara Barat', lat: -8.7056, lon: 116.2735 },
  { id: 'bone', name: 'Bone', province: 'Sulawesi Selatan', lat: -4.5389, lon: 120.3279 },
  { id: 'wajo', name: 'Wajo', province: 'Sulawesi Selatan', lat: -4.1264, lon: 120.0322 },
  { id: 'sidrap', name: 'Sidenreng Rappang (Sidrap)', province: 'Sulawesi Selatan', lat: -3.9242, lon: 119.7966 },
  { id: 'deli-serdang', name: 'Deli Serdang', province: 'Sumatera Utara', lat: 3.5567, lon: 98.8648 },
  { id: 'solok', name: 'Solok', province: 'Sumatera Barat', lat: -0.7893, lon: 100.6542 },
  { id: 'lampung-tengah', name: 'Lampung Tengah', province: 'Lampung', lat: -4.8726, lon: 105.2179 },
  { id: 'banyuasin', name: 'Banyuasin', province: 'Sumatera Selatan', lat: -2.8866, lon: 104.3831 },
  { id: 'barito-kuala', name: 'Barito Kuala', province: 'Kalimantan Selatan', lat: -3.0056, lon: 114.6227 },
  { id: 'pidie', name: 'Pidie', province: 'Aceh', lat: 5.3775, lon: 95.9571 },
  { id: 'jakarta', name: 'Jakarta', province: 'DKI Jakarta', lat: -6.2088, lon: 106.8456 },
];
