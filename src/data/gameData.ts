import {
  BrothTexture,
  BrothType,
  CostumeDef,
  CustomerArchetype,
  DailyQuest,
  PriceTier,
  SaveData,
  ToppingDef,
  UpgradeDef,
  WeatherEvent,
} from '../types/game';

export const ASSETS = {
  virgiHappy: '/src/assets/images/virgi_happy_apron_1796281397765.jpg',
  virgiPanic: '/src/assets/images/virgi_panic_sweat_1796281398633.jpg',
  virgiSetlist: '/src/assets/images/virgi_setlist_costume_1796281398409.jpg',
  virgiSchool: '/src/assets/images/virgi_school_uniform_1796281400727.jpg',
  warungBackdrop: '/src/assets/images/warung_hero_backdrop_1796281403979.jpg',
  seblakHero: '/src/assets/images/seblak_bowl_hero_1796281403366.jpg',
} as const;

export const TOPPINGS: ToppingDef[] = [
  // Core 6 toppings available from Day 1
  {
    id: 'ceker',
    name: 'Ceker Ayam',
    shortName: 'Ceker',
    hardness: 'keras',
    hardnessOrder: 1,
    restockCost: 8000,
    sellPrice: 5000,
    unlockDay: 1,
    earlyUnlockCost: 0,
    accentColor: '#D97706',
  },
  {
    id: 'bakso_aci',
    name: 'Bakso Aci',
    shortName: 'Boci',
    hardness: 'keras',
    hardnessOrder: 1,
    restockCost: 7000,
    sellPrice: 4500,
    unlockDay: 1,
    earlyUnlockCost: 0,
    accentColor: '#A16207',
  },
  {
    id: 'sosis',
    name: 'Sosis Merah',
    shortName: 'Sosis',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 6000,
    sellPrice: 4000,
    unlockDay: 1,
    earlyUnlockCost: 0,
    accentColor: '#DC2626',
  },
  {
    id: 'kerupuk_oren',
    name: 'Kerupuk Oren',
    shortName: 'Kerupuk',
    hardness: 'cepat',
    hardnessOrder: 3,
    restockCost: 4500,
    sellPrice: 3500,
    unlockDay: 1,
    earlyUnlockCost: 0,
    accentColor: '#EA580C',
  },
  {
    id: 'mie_kuning',
    name: 'Mie Kuning',
    shortName: 'Mie',
    hardness: 'cepat',
    hardnessOrder: 3,
    restockCost: 5000,
    sellPrice: 3500,
    unlockDay: 1,
    earlyUnlockCost: 0,
    accentColor: '#CA8A04',
  },
  {
    id: 'sawi',
    name: 'Sawi Hijau',
    shortName: 'Sawi',
    hardness: 'cepat',
    hardnessOrder: 3,
    restockCost: 4000,
    sellPrice: 3000,
    unlockDay: 1,
    earlyUnlockCost: 0,
    accentColor: '#16A34A',
  },
  // Unlockable Day 2+ Prasmanan Toppings (total 16 authentic local toppings)
  {
    id: 'dumpling_keju',
    name: 'Dumpling Keju',
    shortName: 'Dumpling',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 9000,
    sellPrice: 6000,
    unlockDay: 2,
    earlyUnlockCost: 22000,
    accentColor: '#EAB308',
  },
  {
    id: 'chikuwa',
    name: 'Chikuwa',
    shortName: 'Chikuwa',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 8000,
    sellPrice: 5500,
    unlockDay: 2,
    earlyUnlockCost: 20000,
    accentColor: '#B45309',
  },
  {
    id: 'enoki',
    name: 'Jamur Enoki',
    shortName: 'Enoki',
    hardness: 'cepat',
    hardnessOrder: 3,
    restockCost: 7500,
    sellPrice: 5000,
    unlockDay: 3,
    earlyUnlockCost: 25000,
    accentColor: '#78716C',
  },
  {
    id: 'tulang_rangu',
    name: 'Tulang Rangu',
    shortName: 'Rangu',
    hardness: 'keras',
    hardnessOrder: 1,
    restockCost: 10000,
    sellPrice: 6500,
    unlockDay: 3,
    earlyUnlockCost: 30000,
    accentColor: '#991B1B',
  },
  {
    id: 'batagor',
    name: 'Batagor Kering',
    shortName: 'Batagor',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 6500,
    sellPrice: 4500,
    unlockDay: 4,
    earlyUnlockCost: 28000,
    accentColor: '#C2410C',
  },
  {
    id: 'cuanki_lidah',
    name: 'Cuanki Lidah',
    shortName: 'Cuanki',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 6500,
    sellPrice: 4500,
    unlockDay: 4,
    earlyUnlockCost: 28000,
    accentColor: '#D97706',
  },
  {
    id: 'telur_puyuh',
    name: 'Telur Puyuh',
    shortName: 'Puyuh',
    hardness: 'keras',
    hardnessOrder: 1,
    restockCost: 8500,
    sellPrice: 5500,
    unlockDay: 5,
    earlyUnlockCost: 35000,
    accentColor: '#64748B',
  },
  {
    id: 'siomay_kering',
    name: 'Siomay Kering',
    shortName: 'Siomay',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 6000,
    sellPrice: 4500,
    unlockDay: 5,
    earlyUnlockCost: 32000,
    accentColor: '#B45309',
  },
  {
    id: 'odeng',
    name: 'Odeng Korea',
    shortName: 'Odeng',
    hardness: 'sedang',
    hardnessOrder: 2,
    restockCost: 9500,
    sellPrice: 6500,
    unlockDay: 6,
    earlyUnlockCost: 42000,
    accentColor: '#D97706',
  },
  {
    id: 'kwetiau',
    name: 'Kwetiau Kenyal',
    shortName: 'Kwetiau',
    hardness: 'cepat',
    hardnessOrder: 3,
    restockCost: 6000,
    sellPrice: 4500,
    unlockDay: 6,
    earlyUnlockCost: 36000,
    accentColor: '#737373',
  },
];

export const TOPPING_MAP: Record<string, ToppingDef> = Object.fromEntries(
  TOPPINGS.map((t) => [t.id, t])
);

export const BROTH_INFO: Record<
  BrothType,
  { name: string; shortName: string; color: string; desc: string }
> = {
  original: {
    name: 'Original Kencur',
    shortName: 'Original',
    color: '#D97706',
    desc: 'Gurih wangi cikur klasik',
  },
  jeletot: {
    name: 'Seblak Jeletot',
    shortName: 'Jeletot',
    color: '#DC2626',
    desc: 'Merah pekat ekstrak cabai rawit',
  },
  creamy: {
    name: 'Kuah Creamy',
    shortName: 'Creamy',
    color: '#EAB308',
    desc: 'Lembut gurih susu & keju',
  },
};

export const TEXTURE_INFO: Record<BrothTexture, { name: string; scoops: number; desc: string }> = {
  nyemek: {
    name: 'Nyemek',
    scoops: 1,
    desc: '1 centong kuah kental meresap',
  },
  kuah_banyak: {
    name: 'Kuah Banyak',
    scoops: 2,
    desc: '2 centong kuah banjir segar',
  },
};

export const PRICE_TIERS: Record<
  PriceTier,
  { label: string; priceMult: number; patienceMult: number; tipMult: number; desc: string }
> = {
  hemat: {
    label: 'Ramah Pelajar',
    priceMult: 0.9,
    patienceMult: 1.15,
    tipMult: 1.15,
    desc: 'Harga -10%, pelanggan lebih sabar & sering beri tip',
  },
  normal: {
    label: 'Harga Normal',
    priceMult: 1.0,
    patienceMult: 1.0,
    tipMult: 1.0,
    desc: 'Seimbang antara keuntungan dan kepuasan pelanggan',
  },
  premium: {
    label: 'Premium Viral',
    priceMult: 1.2,
    patienceMult: 0.85,
    tipMult: 0.9,
    desc: 'Harga +20%, tapi pelanggan lebih kritis & cepat tidak sabar',
  },
};

export const COSTUMES: CostumeDef[] = [
  {
    id: 'apron_kasual',
    name: 'Apron Kasual Virgi',
    subtitle: 'Outfit Warung Harian',
    image: ASSETS.virgiHappy,
    costLightsticks: 0,
    buffLabel: '+15% efektivitas aduk wajan',
    buffs: { stirSpeedMult: 1.15 },
  },
  {
    id: 'seragam_sekolah',
    name: 'Seragam Sekolah',
    subtitle: 'Sepulang Kelas Sore',
    image: ASSETS.virgiSchool,
    costLightsticks: 12,
    buffLabel: '+15% kesabaran semua pelanggan',
    buffs: { patienceMult: 1.15 },
  },
  {
    id: 'setlist_ramune',
    name: 'Setlist Ramune',
    subtitle: 'Cara Meminum Ramune',
    image: ASSETS.virgiSetlist,
    costLightsticks: 25,
    buffLabel: '+20% tips pelanggan & +12% peluang VIP Fans',
    buffs: { tipBonusMult: 1.2, vipChanceBonus: 0.12 },
  },
  {
    id: 'kira_kira_girls',
    name: 'Kira-kira Girls',
    subtitle: 'Edisi Spesial Teater',
    image: ASSETS.virgiSetlist,
    costLightsticks: 40,
    buffLabel: '+18% kecepatan masak & +20% tips pelanggan',
    buffs: { cookSpeedMult: 1.18, tipBonusMult: 1.2, vipChanceBonus: 0.15 },
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'wajan',
    name: 'Tungku Wajan',
    description: 'Tambah tungku aktif agar bisa memasak hingga 3 mangkuk seblak sekaligus.',
    maxLevel: 3,
    costs: [80000, 185000],
    levelLabels: ['1 Tungku', '2 Tungku', '3 Tungku'],
  },
  {
    id: 'kompor',
    name: 'Kompor Turbo & Wajan Anti-Lengket',
    description: 'Memasak lebih cepat merata dan waktu sebelum gosong jauh lebih lega.',
    maxLevel: 3,
    costs: [55000, 130000],
    levelLabels: ['Standar', 'Api Stabil', 'Turbo Pro'],
  },
  {
    id: 'meja',
    name: 'Etalase Prasmanan & Meja',
    description: 'Menambah slot antrean pelanggan (3 → 5 kursi) dan membuat pelanggan lebih betah.',
    maxLevel: 3,
    costs: [65000, 145000],
    levelLabels: ['3 Slot', '4 Slot', '5 Slot'],
  },
  {
    id: 'dekorasi',
    name: 'Dekorasi Teater & Rak Lightstick',
    description: 'Poster idol & lightstick di dinding warung meningkatkan tips serta kehadiran VirGengs VIP.',
    maxLevel: 3,
    costs: [60000, 140000],
    levelLabels: ['Poster Dasar', 'Rak Lightstick', 'Sudut Teater'],
  },
];

export const WEATHER_INFO: Record<
  WeatherEvent,
  { label: string; shortLabel: string; desc: string; spiceBias: number; revenueBonus: number }
> = {
  cerah: {
    label: 'Cerah Ceria',
    shortLabel: 'Cerah',
    desc: 'Cuaca hangat bersahabat. Pesanan bervariasi seimbang.',
    spiceBias: 0,
    revenueBonus: 1.0,
  },
  hujan_deras: {
    label: 'Hujan Deras',
    shortLabel: 'Hujan Deras',
    desc: 'Hujan turun! Pelanggan berburu seblak pedas Lv 3–5 & Kuah Banyak (+15% bayaran).',
    spiceBias: 2,
    revenueBonus: 1.15,
  },
  rush_teater: {
    label: 'Rush Hour Pulang Teater',
    shortLabel: 'Rush Teater',
    desc: 'Rombongan VirGengs & fans merapat sebelum show! Peluang VIP & tip melonjak (+20% tip).',
    spiceBias: 1,
    revenueBonus: 1.1,
  },
};

export const CUSTOMER_PROFILES: Record<
  CustomerArchetype,
  {
    names: string[];
    title: string;
    isVip: boolean;
    basePatienceSec: number;
    tipMult: number;
    quotes: string[];
  }
> = {
  pelajar: {
    names: ['Dinda', 'Raka', 'Nabila', 'Fajar', 'Tasya'],
    title: 'Pelajar SMA',
    isVip: false,
    basePatienceSec: 64,
    tipMult: 1.0,
    quotes: [
      'Kak Virgi, seblaknya yang wangi kencur ya!',
      'Baru pulang sekolah nih, pengen ngemil seblak!',
      'Mangkuk prasmananku udah penuh, gas masak kak!',
    ],
  },
  kantoran: {
    names: ['Mas Reza', 'Mba Sinta', 'Pak Bimo', 'Mba Nadia'],
    title: 'Pekerja Kantoran',
    isVip: false,
    basePatienceSec: 56,
    tipMult: 1.25,
    quotes: [
      'Istirahat siang bentar, tolong agak cepat ya Virgi!',
      'Stress kerjaan obatnya cuma seblak pedas!',
      'Kencurnya dibanyakin dikit ya biar seger.',
    ],
  },
  ibu_komplek: {
    names: ['Bu Sari', 'Bu Rina', 'Bu Dewi', 'Tante Yuni'],
    title: 'Ibu Komplek',
    isVip: false,
    basePatienceSec: 68,
    tipMult: 1.15,
    quotes: [
      'Neng Virgi, cekernya dimasak empuk ya jangan keras.',
      'Tetangga bilang seblak sini enak banget!',
      'Bungkus semangat ya Neng, buat makan bareng arisan.',
    ],
  },
  virgengs: {
    names: ['Rafi (VirGengs)', 'Alya (VirGengs)', 'Kevin (Wota)', 'Salsa (VirGengs)'],
    title: 'VIP · VirGengs',
    isVip: true,
    basePatienceSec: 72,
    tipMult: 1.75,
    quotes: [
      'Oshiku jualan seblak! Semangat latihan teater nanti ya Virgi!',
      'Bawa lightstick nih! Masakin seblak andalanmu dong Kak Virgi!',
      'Habis makan seblak langsung antre verif teater!',
    ],
  },
  vlogger: {
    names: ['Bang Pedas YT', 'Cici Kuliner', 'Mas Mukbang'],
    title: 'VIP · Food Vlogger',
    isVip: true,
    basePatienceSec: 58,
    tipMult: 1.9,
    quotes: [
      'Halo guys! Hari ini kita review Seblak Prasmanan Virgi, bikin pedas mantap!',
      'Kamera udah on! Jangan sampai gosong ya, biar bintang 5!',
      'Katanya kuah kencurnya juara, yuk kita buktiin!',
    ],
  },
  member_teater: {
    names: ['Rekan Gen 12', 'Kapten Latihan', 'Partner Unit Song'],
    title: 'VIP · Member Teater',
    isVip: true,
    basePatienceSec: 70,
    tipMult: 1.8,
    quotes: [
      'Virgiii! Sebelum blocking panggung, aku pesen seblak dulu dong!',
      'Jangan lupa jam 4 sore kita kumpul latihan Ramune ya!',
      'Wangi kencurnya kecium sampai depan warung, mantap!',
    ],
  },
};

export const VIRGI_QUIPS = {
  perfect: [
    'Yeay! Matangnya pas banget, wangi kencurnya juara!',
    'Sempurna! Pelanggan puas, modal buat teater nambah!',
    'Combo jalan terus! Semangat ala center panggung!',
    'Wih, urutan toppingnya pro banget deh!',
  ],
  good: [
    'Mantap! Makasih udah mampir ke warung Virgi!',
    'Enak kan? Nanti mampir lagi habis show ya!',
    'Siap! Seblak hangat meluncur!',
  ],
  warning: [
    'Waduh waduh, wajannya mulai ngebul! Cepat diaduk!',
    'Aduh hampir gosong! Kecilkan api atau langsung angkat!',
    'Jangan panik Virgi, tarik napas, aduk wajannya!',
  ],
  fail: [
    'Yah, kelewat matang... gak apa-apa, kita fokus pesanan berikutnya!',
    'Aduh maaf kak, tadi kebanyakan mikirin koreo teater...',
  ],
};

export const THEATER_CUTSCENES = [
  {
    title: 'Lari Sore Menuju Teater!',
    dialogue:
      '“Alhamdulillah warung rame banget hari ini! Cek jam—16:00! Saatnya ganti sepatu kets, masukkan botol minum, dan lari ke ruang latihan setlist!”',
    note: 'Jadwal sore: Latihan koreografi Cara Meminum Ramune',
  },
  {
    title: 'Bawa Aroma Kencur ke Ruang Latihan',
    dialogue:
      '“Haha, temen-temen member langsung nebak aku habis jualan seblak gara-gara aroma cikur! Katanya besok mereka mau borong pas jam istirahat!”',
    note: 'Hype warung naik di kalangan fans & member',
  },
  {
    title: 'Hitung Tabungan & Rencana Topping Baru',
    dialogue:
      '“Lumayan banget nih hasil hari ini! Kalau tungku wajannya ditambah dan stok dumpling keju diperbanyak, besok pas rush hour pasti makin lancar!”',
    note: 'Side hustle sukses, performa panggung tetap maksimal',
  },
  {
    title: 'Senyum VirGengs di Depan Warung',
    dialogue:
      '“Seneng banget lihat VirGengs datang sambil bawa lightstick dan nyemangatin sebelum show. Terima kasih banyak sudah bantu Virgi masak hari ini!”',
    note: 'Reputasi Warung Seblak Virgi makin dikenal luas',
  },
];

export function createInitialSaveData(): SaveData {
  const initialUnlocked = TOPPINGS.filter((t) => t.unlockDay === 1).map((t) => t.id);
  const initialStock: Record<string, number> = {};
  TOPPINGS.forEach((t) => {
    initialStock[t.id] = t.unlockDay === 1 ? 14 : 0;
  });

  return {
    day: 1,
    rupiah: 45000,
    lightsticks: 5,
    rating: 4.0,
    hype: 25,
    priceTier: 'normal',
    equippedCostume: 'apron_kasual',
    unlockedCostumes: ['apron_kasual'],
    unlockedToppings: initialUnlocked,
    stock: initialStock,
    upgrades: {
      wajan: 1,
      kompor: 1,
      meja: 1,
      dekorasi: 1,
    },
    bestDayRevenue: 0,
    totalBowlsServed: 0,
    totalPerfectBowls: 0,
    dailyStockSpentToday: 0,
  };
}

export function getWeatherForDay(day: number): WeatherEvent {
  if (day === 1) return 'cerah';
  const mod = day % 4;
  if (mod === 2) return 'hujan_deras';
  if (mod === 3) return 'rush_teater';
  if (mod === 0) return 'hujan_deras';
  return 'cerah';
}

export function generateDailyQuests(day: number): DailyQuest[] {
  const baseServe = Math.min(4 + Math.floor(day * 0.8), 10);
  const basePerfect = Math.min(2 + Math.floor(day * 0.5), 6);

  const pool: DailyQuest[] = [
    {
      id: `q_serve_${day}`,
      title: `Sajikan ${baseServe} mangkuk seblak`,
      target: baseServe,
      progress: 0,
      rewardLightsticks: 4,
      type: 'serve_total',
      claimed: false,
    },
    {
      id: `q_perfect_${day}`,
      title: `Raih ${basePerfect} penyajian Sempurna`,
      target: basePerfect,
      progress: 0,
      rewardLightsticks: 6,
      type: 'perfect_dishes',
      claimed: false,
    },
    day % 2 === 0
      ? {
          id: `q_spicy_${day}`,
          title: 'Sajikan 2 seblak pedas Level 3–5',
          target: 2,
          progress: 0,
          rewardLightsticks: 5,
          type: 'spicy_orders',
          claimed: false,
        }
      : {
          id: `q_order_${day}`,
          title: 'Masak 3 mangkuk dengan urutan topping tepat',
          target: 3,
          progress: 0,
          rewardLightsticks: 5,
          type: 'order_sequence',
          claimed: false,
        },
  ];

  return pool;
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}
