import { Variety, PestDisease, Fertilizer } from '../types';

export const VARIETIES: Variety[] = [
  // INPARI (Sawah Irigasi)
  {
    id: 'inpari-32',
    name: 'Inpari 32',
    category: 'Inpari',
    description: 'Varietas unggulan sawah irigasi yang sangat cocok untuk sistem Jajar Legowo. Hasil stabil, disukai tengkulak, dan cukup tahan penyakit kresek.',
    harvest_age: 120,
    yield_potential: '8.42 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Hawar Daun Bakteri (HDB) / Kresek'],
    rice_texture: 'Pulen (agak pera)',
    recommended_season: 'MT 1 & MT 2 (Irigasi lancar)',
  },
  {
    id: 'inpari-42',
    name: 'Inpari 42 Agritan GSR',
    category: 'Inpari',
    description: 'Varietas hemat pupuk dan air yang responsif terhadap sistem Jajar Legowo. Potensi hasil tinggi dan tahan beberapa ras kresek.',
    harvest_age: 112,
    yield_potential: '9.71 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Hawar Daun Bakteri (HDB) / Kresek'],
    rice_texture: 'Pulen',
    recommended_season: 'Sepanjang tahun (hemat air)',
  },
  {
    id: 'inpari-43',
    name: 'Inpari 43 Agritan GSR',
    category: 'Inpari',
    description: 'Varietas Green Super Rice (GSR) tahan cekaman kekeringan dan efisien serapan hara. Sangat populer untuk lahan irigasi sedang maupun tadah hujan.',
    harvest_age: 111,
    yield_potential: '9.02 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Hawar Daun Bakteri (HDB)', 'Penyakit Blast'],
    rice_texture: 'Pulen',
    recommended_season: 'MT 2 / Musim kemarau terbatas',
  },
  {
    id: 'inpari-48',
    name: 'Inpari 48 Blas',
    category: 'Inpari',
    description: 'Dirakit khusus untuk wilayah rawan penyakit Blas daun dan patah leher, dengan batang kokoh yang tidak mudah rebah saat angin dan hujan.',
    harvest_age: 121,
    yield_potential: '9.13 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Penyakit Blast (daun & leher)', 'HDB moderat'],
    rice_texture: 'Pulen',
    recommended_season: 'MT 1 / Musim hujan lembab',
  },
  {
    id: 'inpari-49',
    name: 'Inpari 49 Jembar',
    category: 'Inpari',
    description: 'Varietas baru berpotensi hasil tinggi dengan nasi sangat pulen. Menjadi salah satu pilihan pengganti Ciherang dan Inpari 32 di sentra padi Jawa.',
    harvest_age: 112,
    yield_potential: '9.50 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Wereng Batang Coklat (agak tahan)', 'HDB'],
    rice_texture: 'Pulen lembut',
    recommended_season: 'MT 1 & MT 2',
  },
  {
    id: 'cakrabuana',
    name: 'Cakrabuana Agritan',
    category: 'Inpari',
    description: 'Padi sawah super genjah (umur sekitar 104 hari) sehingga menghemat biaya perawatan dan air, sangat cocok untuk mengejar 3 kali panen setahun (IP 300).',
    harvest_age: 104,
    yield_potential: '10.2 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Wereng Batang Coklat', 'HDB'],
    rice_texture: 'Pulen',
    recommended_season: 'IP 300 / kejar tanam cepat',
  },
  {
    id: 'inpari-ir-nutri-zinc',
    name: 'Inpari IR Nutri Zinc',
    category: 'Inpari',
    description: 'Varietas khusus kaya mineral Seng (Zinc) yang membantu pencegahan stunting, sekaligus memiliki potensi hasil tinggi dan daya tahan lengkap.',
    harvest_age: 115,
    yield_potential: '9.98 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Wereng Batang Coklat', 'Tungro', 'Hawar Daun Bakteri'],
    rice_texture: 'Pulen',
    recommended_season: 'MT 1 & MT 2',
  },
  {
    id: 'inpari-33',
    name: 'Inpari 33',
    category: 'Inpari',
    description: 'Sangat tahan terhadap Wereng Batang Coklat (WBC). Disarankan untuk wilayah rawan serangan wereng dan virus kerdil hampa.',
    harvest_age: 107,
    yield_potential: '9.8 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Wereng Batang Coklat (WBC) Biotipe 1, 2, 3'],
    rice_texture: 'Pera sedang',
    recommended_season: 'Wilayah endemik wereng',
  },
  {
    id: 'ciherang',
    name: 'Ciherang',
    category: 'Inpari',
    description: 'Varietas legendaris dengan tekstur nasi pulen yang sangat disukai pasar. Namun kini mulai rentan terhadap wereng batang coklat biotipe baru.',
    harvest_age: 116,
    yield_potential: '8.5 ton/Ha',
    elevation_suitability: '0-500 mdpl',
    resistance: ['Hawar Daun Bakteri (Rentan terhadap WBC modern)'],
    rice_texture: 'Pulen',
    recommended_season: 'MT 2 (tekanan wereng rendah)',
  },
  {
    id: 'mekongga',
    name: 'Mekongga',
    category: 'Inpari',
    description: 'Sangat diminati penggilingan karena rendemen beras tinggi, bentuk gabah ramping bersih, dan kualitas nasi pulen wangi ringan.',
    harvest_age: 118,
    yield_potential: '6.0-8.4 ton/Ha',
    elevation_suitability: '0-500 mdpl',
    resistance: ['Hawar Daun Bakteri (agak tahan)', 'WBC moderat'],
    rice_texture: 'Pulen & putih bersih',
    recommended_season: 'MT 1 & MT 2 (sawah irigasi)',
  },
  {
    id: 'ir-64',
    name: 'IR-64',
    category: 'Inpari',
    description: 'Varietas klasik serbaguna dengan umur genjah dan rasa nasi yang masih menjadi patokan pasar tradisional serta rumah makan.',
    harvest_age: 115,
    yield_potential: '5.5-7.0 ton/Ha',
    elevation_suitability: '0-500 mdpl',
    resistance: ['WBC biotipe lama (pantau rutin di lahan endemik)'],
    rice_texture: 'Pulen',
    recommended_season: 'Lahan non-endemik wereng',
  },
  {
    id: 'code',
    name: 'Code',
    category: 'Inpari',
    description: 'Memiliki ketahanan kuat terhadap penyakit Hawar Daun Bakteri (Kresek). Cocok ditanam di daerah yang sering terserang kresek berat.',
    harvest_age: 115,
    yield_potential: '8.0 ton/Ha',
    elevation_suitability: '0-500 mdpl',
    resistance: ['Hawar Daun Bakteri (HDB) / Kresek'],
    rice_texture: 'Sedang',
    recommended_season: 'MT 1 / Musim hujan',
  },
  {
    id: 'tukad-petanu',
    name: 'Tukad Petanu',
    category: 'Inpari',
    description: 'Tahan ganda terhadap virus Tungro dan serangga penularnya (Wereng Hijau). Pilihan utama untuk daerah endemik tungro.',
    harvest_age: 115,
    yield_potential: '7.5 ton/Ha',
    elevation_suitability: '0-500 mdpl',
    resistance: ['Virus Tungro', 'Wereng Hijau'],
    rice_texture: 'Pulen sedang',
    recommended_season: 'Daerah endemik tungro',
  },

  // INPAGO (Lahan Kering)
  {
    id: 'situbagendit',
    name: 'Situbagendit',
    category: 'Inpago',
    description: 'Padi gogo/tadah hujan yang tahan kering dan cocok untuk sawah dengan pasokan air terbatas.',
    harvest_age: 110,
    yield_potential: '4.1-6.0 ton/Ha',
    elevation_suitability: 'Lahan Kering / Tadah Hujan',
    resistance: ['Kekeringan', 'Penyakit Blast'],
    rice_texture: 'Pulen',
    recommended_season: 'MT 2 / Gadu kering',
  },
  {
    id: 'inpago-13-fortiz',
    name: 'Inpago 13 Fortiz',
    category: 'Inpago',
    description: 'Padi lahan kering terbaru yang tahan kekeringan, rasa nasi lebih enak, dan kandungan gizi lebih baik.',
    harvest_age: 115,
    yield_potential: '6.5 ton/Ha',
    elevation_suitability: 'Lahan Kering',
    resistance: ['Kekeringan', 'Penyakit Blast'],
    rice_texture: 'Pulen',
    recommended_season: 'Awal musim hujan / lahan kering',
  },
  {
    id: 'rindang-1',
    name: 'Rindang 1',
    category: 'Inpago',
    description: 'Cocok untuk sawah rawa lebak dangkal yang kadang tergenang lalu berubah kering.',
    harvest_age: 113,
    yield_potential: '4.6 ton/Ha',
    elevation_suitability: 'Rawa Lebak Dangkal',
    resistance: ['Kekeringan', 'Genangan Periodik'],
    rice_texture: 'Sedang',
    recommended_season: 'Rawa lebak musiman',
  },

  // HIPA (Hibrida)
  {
    id: 'hipa-18',
    name: 'Hipa 18',
    category: 'Hipa',
    description: 'Padi hibrida berpotensi hasil sangat tinggi (di atas 10 ton/Ha) bagi petani dengan manajemen pupuk dan pengairan intensif.',
    harvest_age: 113,
    yield_potential: '10.3 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Hawar Daun Bakteri', 'Penyakit Blast'],
    rice_texture: 'Pulen',
    recommended_season: 'MT 2 (cahaya matahari penuh)',
  },
  {
    id: 'mapan-p05',
    name: 'Mapan P-05',
    category: 'Hipa',
    description: 'Salah satu padi hibrida paling populer di Indonesia karena anakan banyak, malai panjang, gabah padat, dan cocok ditanam di sawah irigasi subur.',
    harvest_age: 113,
    yield_potential: '10.0-12.0 ton/Ha',
    elevation_suitability: '0-600 mdpl',
    resistance: ['Hawar Daun Bakteri (moderat)', 'Blast daun'],
    rice_texture: 'Pulen & wangi ringan',
    recommended_season: 'MT 2 / Irigasi teknis',
  },

  // LOKAL
  {
    id: 'pandan-wangi',
    name: 'Pandan Wangi',
    category: 'Lokal',
    description: 'Varietas lokal premium (khas Cianjur dan dataran sedang) dengan aroma pandan alami yang kuat dan harga jual gabah/beras sangat tinggi di pasar.',
    harvest_age: 150,
    yield_potential: '5.0-6.5 ton/Ha',
    elevation_suitability: '400-800 mdpl',
    resistance: ['Adaptasi dataran sedang (perlu pantau hama rutin)'],
    rice_texture: 'Sangat pulen & aromatik',
    recommended_season: 'Lahan sejuk beririgasi jernih',
  },
  {
    id: 'sikuneng-unsyiah',
    name: 'Sikuneng Unsyiah',
    category: 'Lokal',
    description: 'Varietas lokal unggulan Aceh yang sangat adaptif terhadap cuaca dan kondisi sawah setempat.',
    harvest_age: 125,
    yield_potential: '6.0 ton/Ha',
    elevation_suitability: 'Lokal Spesifik',
    resistance: ['Adaptasi Mikroklimat Lokal'],
    rice_texture: 'Pulen sedang',
    recommended_season: 'Spesifik lokasi (Aceh & sekitarnya)',
  },
];

export const PESTS_DISEASES: PestDisease[] = [
  {
    id: 'penggerek-batang',
    name: 'Penggerek Batang Padi (Sundep / Beluk)',
    scientific_name: 'Scirpophaga innotata',
    local_names: ['Sundep', 'Beluk', 'Ulat batang', 'Penggerek'],
    field_summary:
      'Ulat masuk ke dalam batang padi. Saat masih muda pucuk daun mati mengering (sundep), saat berbuah malai keluar putih hampa (beluk).',
    affected_parts: ['batang', 'daun', 'malai'],
    symptom_tags: ['pucuk_kering_sundep', 'malai_putih_beluk', 'batang_berlubang'],
    symptoms:
      'Fase vegetatif (sundep): tunas tengah/pucuk daun layu, menguning kering, dan mudah dicabut. Fase berbunga (beluk): malai muncul berwarna putih, tegak, dan seluruh bulirnya kosong/hampa.',
    trigger:
      'Curah hujan dan kelembaban tinggi, keberadaan ngengat putih di malam hari, serta penanaman tidak serempak.',
    solution:
      'Kumpulkan kelompok telur di persemaian. Gunakan perangkap lampu (light trap) dan jaga musuh alami. Jika melebihi ambang, semprot insektisida berbahan aktif klorantraniliprol, dimehipo, atau fipronil sesuai rotasi golongan IRAC.',
    type: 'pest',
  },
  {
    id: 'penyakit-blas',
    name: 'Penyakit Blas (Patah Leher)',
    scientific_name: 'Pyricularia oryzae',
    local_names: ['Blas', 'Patah leher', 'Potong leher', 'Bercak belah ketupat'],
    field_summary:
      'Jamur penyebab bercak seperti belah ketupat di daun dan membuat pangkal malai membusuk hitam lalu patah sebelum berisi.',
    affected_parts: ['daun', 'malai', 'batang'],
    symptom_tags: ['bercak_belah_ketupat', 'leher_malai_patah', 'gabah_hampa'],
    symptoms:
      'Pada daun muncul bercak berbentuk belah ketupat dengan tepi cokelat kemerahan dan tengah abu-abu. Pada leher malai muncul bercak cokelat kehitaman sehingga malai mudah patah dan bulir hampa.',
    trigger:
      'Pemupukan Nitrogen/Urea berlebihan, embun pagi tebal, cuaca mendung lembab terus-menerus, dan jarak tanam terlalu rapat.',
    solution:
      'Kurangi Urea dan cukupi Kalium/Silika. Atur jarak tanam lega (Jajar Legowo). Jika mulai muncul bercak, semprot fungisida berbahan aktif trisiklazol, azoksistrobin, atau difenokonazol (rotasi golongan FRAC).',
    type: 'disease',
  },
  {
    id: 'wereng-cokelat',
    name: 'Wereng Batang Coklat (WBC)',
    scientific_name: 'Nilaparvata lugens',
    local_names: ['WBC', 'Wereng coklat', 'Gosong terbakar', 'Hopperburn'],
    field_summary:
      'Hama kecil di pangkal batang yang mengisap cairan padi sampai satu petak tampak gosong seperti terbakar.',
    affected_parts: ['batang', 'daun'],
    symptom_tags: ['daun_kuning_cokelat', 'serangga_pangkal_batang', 'tanaman_kering_gosong'],
    symptoms:
      'Tanaman menguning lalu kecokelatan, mengering, dan mati melingkar seperti terbakar (hopperburn). Serangga cokelat kecil tampak menempel rapat di pangkal batang dekat permukaan air.',
    trigger:
      'Pupuk Urea terlalu banyak membuat batang lunak, tanam padi terus-menerus tanpa jeda, dan jarak tanam terlalu rapat sehingga lembab.',
    solution:
      'Gunakan varietas tahan (Inpari 33). Keringkan sawah sementara (AWD) dan pelihara laba-laba. Bila ambang terlampaui, semprot insektisida tepat di pangkal batang (buprofezin, pimetrozin, atau imidakloprid) dengan rotasi golongan IRAC.',
    type: 'pest',
  },
  {
    id: 'wereng-hijau',
    name: 'Wereng Hijau',
    scientific_name: 'Nephotettix virescens',
    local_names: ['Tungro', 'Wereng ijo', 'Kerdil kuning'],
    field_summary:
      'Serangga hijau kecil penular virus Tungro yang membuat padi tumbuh kerdil dan daunnya kuning oranye.',
    affected_parts: ['daun', 'batang', 'bibit'],
    symptom_tags: ['tanaman_kerdil', 'daun_kuning_oranye', 'serangga_hijau_daun'],
    symptoms:
      'Pertumbuhan padi terhenti (kerdil) dan daun berubah kuning sampai oranye dari ujung helaian. Sering terjadi menular dari petak yang sudah dipanen ke bibit muda.',
    trigger:
      'Perpindahan wereng dari sisa panen lama ke persemaian baru dan waktu tanam yang tidak serempak.',
    solution:
      'Gunakan varietas tahan tungro (Tukad Petanu, Inpari IR Nutri Zinc). Lakukan tanam serempak dan bersihkan sisa jerami. Kendalikan vektor dengan tiametoksam bila populasi tinggi.',
    type: 'pest',
  },
  {
    id: 'walang-sangit',
    name: 'Walang Sangit',
    scientific_name: 'Leptocorisa oratorius',
    local_names: ['Kungkang', 'Pempang', 'Bulir hampa'],
    field_summary:
      'Serangga berbau menyengat yang mengisap bulir padi muda (masa matang susu) sehingga gabah jadi kosong atau berbintik hitam.',
    affected_parts: ['malai'],
    symptom_tags: ['gabah_hampa', 'bercak_gabah', 'bau_menyengat'],
    symptoms:
      'Menyerang saat malai fase matang susu. Gabah menjadi hampa, terdapat bercak hitam atau cokelat di bekas tusukan, berkapur, dan beras mudah patah saat digiling.',
    trigger:
      'Banyak rumput liar di pematang sawah yang menjadi tempat persembunyian walang sangit di luar musim tanam.',
    solution:
      'Bersihkan rumput liar di tanggul dan pematang. Pasang perangkap bau busuk (keong/ikan busuk) di tepi sawah untuk mengumpulkan hama, lalu kendalikan dengan agens hayati atau insektisida kontak.',
    type: 'pest',
  },
  {
    id: 'tikus-sawah',
    name: 'Tikus Sawah',
    scientific_name: 'Rattus argentiventer',
    local_names: ['Tikus', 'Batang putus'],
    field_summary:
      'Memotong pangkal batang padi dari tengah petakan sawah lalu melebar ke pinggir.',
    affected_parts: ['batang', 'bibit', 'malai'],
    symptom_tags: ['batang_terpotong', 'tanaman_rehab_tengah'],
    symptoms:
      'Pangkal anakan padi terpotong miring/rapi. Kerusakan biasanya mulai dari tengah petakan yang rimbun lalu meluas ke arah pinggir.',
    trigger:
      'Lingkungan pematang kotor penuh semak, ketersediaan makanan terus-menerus, dan berkurangnya predator alami seperti burung hantu.',
    solution:
      'Pratanam: gropyokan massal dan pengasapan/emposan liang aktif. Selama tanam: pasang pagar plastik perangkap (Trap Barrier System / TBS) dan jaga kebersihan pematang.',
    type: 'pest',
  },
  {
    id: 'keong-mas',
    name: 'Keong Mas',
    scientific_name: 'Pomacea canaliculata',
    local_names: ['Keong', 'Siput murbei', 'Bibit hilang'],
    field_summary:
      'Memakan habis batang bibit padi muda (usia di bawah 30 HST) terutama saat sawah tergenang air.',
    affected_parts: ['bibit', 'batang'],
    symptom_tags: ['bibit_dimakan', 'batang_terpotong', 'air_tergenang_awal'],
    symptoms:
      'Bibit baru tanam hilang atau patah tergerogoti tepat di permukaan air. Tampak telur berwarna merah muda menempel di batang padi atau pematang.',
    trigger:
      'Genangan air terlalu tinggi terus-menerus pada 3 minggu pertama setelah tanam.',
    solution:
      'Keringkan sawah secara berselang (macak-macak) selama 2 minggu awal. Pasang saringan di saluran air masuk, ambil telur dan keong secara manual, atau tebar daun pepaya/jarak sebagai umpan.',
    type: 'pest',
  },
  {
    id: 'hawar-daun-bakteri',
    name: 'Hawar Daun Bakteri (Kresek)',
    scientific_name: 'Xanthomonas oryzae pv. oryzae',
    local_names: ['Kresek', 'HDB', 'Daun terbakar'],
    field_summary:
      'Bakteri yang membuat tepi daun menguning lalu mengering seperti tersiram air panas. Cepat menyebar saat hujan lebat dan angin.',
    affected_parts: ['daun', 'bibit'],
    symptom_tags: ['tepi_daun_kering_kresek', 'daun_kuning_cokelat', 'bibit_layu'],
    symptoms:
      'Pada bibit muda: daun layu terpelintir hijau keabu-abuan (sindrom kresek). Pada tanaman dewasa: muncul garis kuning dari ujung/tepi daun yang melebar ke bawah hingga seluruh daun mengering.',
    trigger:
      'Hujan deras berangin, sawah tergenang buruk drainasenya, dan pemupukan Urea berlebihan sehingga daun terlalu lunak.',
    solution:
      'Gunakan varietas tahan (Code, Inpari 32). Terapkan jarak tanam Jajar Legowo, kurangi dosis Urea, cukupi Kalium, dan keringkan sawah berkala untuk menekan kelembaban pagi.',
    type: 'disease',
  },
  {
    id: 'hawar-pelepah',
    name: 'Hawar Pelepah (Sheath Blight)',
    scientific_name: 'Rhizoctonia solani',
    local_names: ['Busuk pelepah', 'Bercak pelepah', 'Pelepah belang'],
    field_summary:
      'Jamur di pelepah dekat air yang membuat bercak belang putih-cokelat. Menghambat pengisian bulir dan bikin padi mudah rebah.',
    affected_parts: ['batang', 'daun'],
    symptom_tags: ['bercak_pelepah', 'tanaman_rehab_tengah'],
    symptoms:
      'Bercak lonjong basah di pelepah daun dekat permukaan air, bagian tengah berubah putih keabu-abuan dengan pinggiran cokelat tua.',
    trigger:
      'Penanaman terlalu rapat, sisa jerami mentah menumpuk tanpa jeda pembusukan, dan kelebihan pupuk Nitrogen.',
    solution:
      'Atur jarak tanam lega, pastikan tanah diolah dan diangin-anginkan dengan baik, cukupi pupuk Kalium, dan aplikasikan jamur antagonis Trichoderma atau fungisida golongan azoksistrobin/difenokonazol bila parah.',
    type: 'disease',
  },
  {
    id: 'bercak-coklat',
    name: 'Bercak Coklat (Brown Spot)',
    scientific_name: 'Helminthosporium oryzae',
    local_names: ['Bercak daun', 'Bintik cokelat', 'Sakit tanah kurus'],
    field_summary:
      'Tanda umum bahwa sawah kekurangan hara (terutama Kalium/Silika) atau bahan organik. Daun dan gabah muncul bintik-bintik cokelat.',
    affected_parts: ['daun', 'malai'],
    symptom_tags: ['bercak_cokelat_daun', 'bercak_gabah'],
    symptoms:
      'Muncul banyak bercak kecil lonjong berwarna cokelat dengan pusat abu-abu pada daun dan kulit gabah. Bibit menjadi lemah dan gabah kurang bernas.',
    trigger:
      'Tanah sawah miskin unsur hara (kurang Kalium, Silika, atau kompos) serta sering mengalami kekeringan.',
    solution:
      'Perbaiki kesuburan tanah dengan kompos matang, cukupi pupuk Kalium (KCl) dan Silika, serta jaga ketersediaan air pada fase kritis.',
    type: 'disease',
  },
];

export const FERTILIZERS: Fertilizer[] = [
  {
    id: 'urea',
    name: 'Urea (Nitrogen / N)',
    type: 'Makro',
    nutrient_content: '46% Nitrogen (N)',
    subsidy_info: 'Subsidi & Non-Subsidi',
    popular_brands: ['Urea Pupuk Indonesia (Subsidi)', 'Urea Pusri / Petro / PKT', 'Nitrea'],
    local_names: ['Urea', 'Pupuk daun hijau', 'Kurang N'],
    field_summary:
      'Mendorong pertumbuhan daun dan jumlah anakan. Jika kurang, daun bawah menguning merata; jika berlebihan, padi gampang rebah dan disukai wereng.',
    affected_parts: ['daun'],
    symptom_tags: ['daun_bawah_kuning', 'tanaman_kerdil'],
    description:
      'Unsur utama pembuat hijau daun (klorofil) dan pendorong pertambahan jumlah anakan serta ukuran daun.',
    deficiency_symptoms:
      'Daun bawah (daun tua) menguning merata dari ujung menuju pangkal. Tanaman tampak kurus, kaku, dan jumlah anakan sedikit.',
    toxicity_symptoms:
      'Batang menjadi lunak dan mudah rebah saat angin/hujan. Tanaman menjadi sangat rentan terserang Wereng Batang Coklat, Kresek, dan Blas.',
    dosage_per_ha: '200-250 kg/Ha (sesuaikan dengan BWD)',
    application_time: 'Bertahap: 14 HST, 35 HST, dan 50 HST (berbasis BWD).',
  },
  {
    id: 'npk-15-10-12',
    name: 'NPK 15-10-12 (Phonska)',
    type: 'Makro',
    nutrient_content: '15% N, 10% P₂O₅, 12% K₂O',
    subsidy_info: 'Pupuk Subsidi',
    popular_brands: ['NPK Phonska (Subsidi)', 'Phonska Plus 15-15-15+Zn'],
    local_names: ['NPK Phonska', 'Pupuk majemuk', 'Pupuk subsidi'],
    field_summary:
      'Pupuk majemuk lengkap (N, P, K) subsidi yang cocok untuk pemupukan susulan tahap 1 dan 2 agar pertumbuhan dan pengisian bulir seimbang.',
    affected_parts: ['daun', 'batang', 'akar'],
    symptom_tags: ['daun_bawah_kuning', 'tepi_daun_terbakar', 'tanaman_kerdil'],
    description:
      'Formulasi pupuk majemuk subsidi terbaru untuk menyeimbangkan unsur hara Nitrogen, Fosfor, dan Kalium di lahan sawah intensif.',
    deficiency_symptoms:
      'Pertumbuhan lambat secara umum dengan gabungan gejala kekurangan N, P, dan K.',
    dosage_per_ha: '250-300 kg/Ha',
    application_time: '14 HST dan 35 HST.',
  },
  {
    id: 'npk-16-16-16',
    name: 'NPK 16-16-16 Seimbang',
    type: 'Makro',
    nutrient_content: '16% N, 16% P₂O₅, 16% K₂O',
    subsidy_info: 'Non-Subsidi',
    popular_brands: ['NPK Mutiara 16-16-16', 'NPK Pak Tani', 'YaraMila Unik 16-16-16', 'Mahkota NPK'],
    local_names: ['Mutiara', 'NPK Biru', 'NPK 16'],
    field_summary:
      'Pupuk majemuk cepat larut dengan komposisi N, P, K sama besar. Sangat cocok untuk mengejar pertumbuhan awal atau saat kuota pupuk subsidi terbatas.',
    affected_parts: ['daun', 'batang', 'akar'],
    symptom_tags: ['daun_bawah_kuning', 'tepi_daun_terbakar', 'tanaman_kerdil'],
    description:
      'Mengandung unsur N nitrat & amonium yang cepat diserap akar untuk memacu anakan, perakaran, dan bobot malai sekaligus.',
    deficiency_symptoms:
      'Anakan kurang seragam, batang kurang kokoh, dan pengisian bulir lambat.',
    dosage_per_ha: '200-300 kg/Ha',
    application_time: '14 HST dan 35 HST (atau sebagai pelengkap subsidi).',
  },
  {
    id: 'sp-36',
    name: 'SP-36 / Fosfor (P)',
    type: 'Makro',
    nutrient_content: '36% P₂O₅ (Fosfor)',
    subsidy_info: 'Non-Subsidi (SP-36 / TSP)',
    popular_brands: ['SP-36 Petrokimia', 'SP-26', 'TSP Mahkota', 'Fertiphos Pak Tani'],
    local_names: ['SP-36', 'TSP', 'Pupuk akar'],
    field_summary:
      'Membantu akar muda tumbuh kuat dan membentuk malai padat. Diberikan di awal tanam sebagai pupuk dasar.',
    affected_parts: ['akar', 'daun'],
    symptom_tags: ['akar_pendek_kaku', 'tanaman_kerdil'],
    description:
      'Penting untuk mempercepat pertumbuhan akar serabut muda setelah tanam dan membantu pembentukan bunga serta malai.',
    deficiency_symptoms:
      'Anakan sangat terbatas, tanaman kerdil, akar lemah, dan daun tumbuh kaku tegak menyempit.',
    toxicity_symptoms:
      'P berlebihan dapat mengikat unsur Seng (Zn) di tanah sehingga memicu gejala kekurangan Seng (daun kerdil kecokelatan).',
    dosage_per_ha: '50-100 kg/Ha',
    application_time: 'Pupuk dasar saat tanam (0 HST).',
  },
  {
    id: 'kcl',
    name: 'KCl / Kalium (K)',
    type: 'Makro',
    nutrient_content: '60% K₂O (Kalium)',
    subsidy_info: 'Non-Subsidi',
    popular_brands: ['MOP Mahkota', 'KCl Meroke', 'KCl Pak Tani'],
    local_names: ['KCl', 'MOP', 'Pupuk batang & bulir'],
    field_summary:
      'Memperkuat batang agar tahan rebah, meningkatkan daya tahan terhadap jamur, dan membuat bulir gabah lebih berisi/bernas.',
    affected_parts: ['daun', 'batang', 'malai'],
    symptom_tags: ['tepi_daun_terbakar', 'gabah_hampa', 'bercak_cokelat_daun'],
    description:
      'Mengatur kekuatan batang, pergerakan air di daun saat kering, dan mendorong pengisian bulir padi.',
    deficiency_symptoms:
      'Pinggiran daun mengerut dan muncul bercak cokelat kemerahan seperti terbakar. Gabah kurang berisi dan mudah hampa.',
    toxicity_symptoms:
      'Kelebihan ekstrem dapat mengganggu penyerapan Kalsium dan Magnesium oleh akar.',
    dosage_per_ha: '50-100 kg/Ha',
    application_time: 'Susulan 2 (35 HST) atau awal bunting.',
  },
  {
    id: 'za',
    name: 'ZA (Amonium Sulfat / S)',
    type: 'Makro',
    nutrient_content: '21% N, 24% S (Sulfur)',
    subsidy_info: 'Non-Subsidi (ZA Plus)',
    popular_brands: ['ZA Petrokimia', 'ZA Plus', 'MerokeZA'],
    local_names: ['ZA', 'Belerang', 'Pupuk tanah basa'],
    field_summary:
      'Menyediakan unsur Sulfur (Belerang) agar daun muda tidak menguning pucat. Baik dipakai mendampingi Urea pada tanah liat/basa.',
    affected_parts: ['daun'],
    symptom_tags: ['daun_muda_kuning', 'tanaman_kerdil'],
    description:
      'Sumber Nitrogen dan Belerang (Sulfur) yang membantu penyerapan hara terutama pada tanah lempung berat ber-pH tinggi (>7).',
    deficiency_symptoms:
      'Daun muda (pucuk) menguning pucat merata sedangkan batang kurus dan tanaman lambat besar.',
    dosage_per_ha: '100 kg/Ha (pendamping Urea di lahan basa)',
    application_time: '14 HST.',
  },
  {
    id: 'mkp-kno3',
    name: 'Pupuk Pengisi Bulir (MKP / KNO₃)',
    type: 'Makro',
    nutrient_content: 'P₂O₅ & K₂O tinggi (larut air)',
    subsidy_info: 'Non-Subsidi (Kocor / Semprot)',
    popular_brands: ['MKP Pak Tani', 'KNO₃ Putih Meroke', 'Gandasil B', 'Growmore 6-30-30'],
    local_names: ['MKP', 'KNO3', 'Pupuk buah', 'Pupuk daun generatif'],
    field_summary:
      'Pupuk daun/kocor fase bunting sampai pengisian bulir untuk mengurangi gabah hampa dan menaikkan bobot panen.',
    affected_parts: ['malai', 'daun'],
    symptom_tags: ['gabah_hampa', 'tepi_daun_terbakar'],
    description:
      'Mengandung Fosfor dan Kalium tinggi tanpa Nitrogen berlebih sehingga tidak memicu rebah atau serangan wereng di fase generatif.',
    deficiency_symptoms:
      'Malai pendek, banyak gabah hampa/setengah isi di pangkal malai, dan bobot gabah ringan.',
    dosage_per_ha: '2-3 gram/liter air (semprot pagi hari)',
    application_time: 'Fase bunting (55–65 HST) dan pengisian bulir (75–85 HST).',
  },
  {
    id: 'pupuk-organik',
    name: 'Pupuk Organik & Kompos',
    type: 'Makro',
    nutrient_content: 'C-Organik ≥ 15% + Mikroba tanah',
    subsidy_info: 'Subsidi (Petroganik) & Mandiri',
    popular_brands: ['Petroganik (Subsidi)', 'Kompos Jerami + EM4', 'Pupuk Kandang Matang'],
    local_names: ['Kompos', 'Organik', 'Pupuk kandang', 'Petroganik'],
    field_summary:
      'Menyuburkan tanah yang mulai keras/bantat akibat pupuk kimia terus-menerus dan meningkatkan efisiensi serapan Urea/NPK.',
    affected_parts: ['akar', 'daun'],
    symptom_tags: ['akar_pendek_kaku', 'bercak_cokelat_daun', 'tanaman_kerdil'],
    description:
      'Menambah bahan organik, menjaga kelembaban tanah, dan memperbaiki pernapasan akar sehingga tanaman lebih tahan penyakit.',
    deficiency_symptoms:
      'Tanah keras/pecah saat kering, warna daun mudah kusam, dan sering muncul penyakit bercak cokelat.',
    dosage_per_ha: '500-2.000 kg/Ha (sesuaikan kondisi tanah)',
    application_time: 'Pratanam saat pengolahan tanah (7–14 hari sebelum tanam).',
  },
  {
    id: 'dolomit-silika',
    name: 'Pembenah Tanah (Dolomit & Silika)',
    type: 'Mikro',
    nutrient_content: 'CaO, MgO, & Silika (SiO₂)',
    subsidy_info: 'Non-Subsidi',
    popular_brands: ['Kapur Dolomit Super', 'Silika Cair / Bio-Silika', 'Asam Humat / Powersoil'],
    local_names: ['Kapur pertanian', 'Dolomit', 'Silika', 'Obat tanah masam'],
    field_summary:
      'Dolomit menetralkan tanah masam/berkarat besi, sedangkan Silika mempertebal kulit daun dan batang agar tahan rebah serta serangan hama.',
    affected_parts: ['akar', 'batang', 'daun'],
    symptom_tags: ['tanaman_kerdil', 'akar_pendek_kaku', 'bercak_cokelat_daun'],
    description:
      'Sangat membantu di lahan sawah masam (pH rendah < 5,5), rawa, atau daerah rawan rebah dan serangan blas/kresek.',
    deficiency_symptoms:
      'Tanah berbau lumpur asam/berkarat minyak, akar berwarna hitam/merah, dan batang mudah patah atau rebah.',
    dosage_per_ha: 'Dolomit 300-500 kg/Ha; Silika sesuai label kemasan',
    application_time: 'Dolomit saat olah tanah; Silika saat 20 & 45 HST.',
  },
  {
    id: 'zinc',
    name: 'Seng (Zinc / Zn)',
    type: 'Mikro',
    nutrient_content: 'Zinc (Zn) mikro esensial',
    subsidy_info: 'Non-Subsidi',
    popular_brands: ['Zinc Sulfate (ZnSO₄)', 'Zinc Chelate (EDTA)', 'Phonska Plus (+Zn)'],
    local_names: ['Zinc', 'Seng', 'Daun kerdil menumpuk'],
    field_summary:
      'Pupuk mikro penting untuk sawah yang tergenang terus-menerus agar bibit tidak kerdil dan daun tidak berbintik cokelat berkarat.',
    affected_parts: ['akar', 'daun', 'bibit'],
    symptom_tags: ['tanaman_kerdil', 'bercak_cokelat_daun', 'akar_pendek_kaku'],
    description:
      'Membantu pembentukan hormon pertumbuhan tanaman. Sering kurang pada lahan sawah yang selalu tergenang air tanpa dikeringkan.',
    deficiency_symptoms:
      'Pertumbuhan anakan berhenti, batang sangat pendek sehingga daun bertumpuk kecil-kecil, dan muncul bintik karat cokelat di daun tengah.',
    dosage_per_ha: '10-20 kg/Ha',
    application_time: 'Saat pengolahan tanah / sebelum tanam.',
  },
];
