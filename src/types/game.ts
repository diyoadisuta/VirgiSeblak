export type GamePhase = 'TITLE_MENU' | 'PREP_PHASE' | 'SERVICE_PHASE' | 'SUMMARY_PHASE';

export type ToppingHardness = 'keras' | 'sedang' | 'cepat';

export type BrothType = 'original' | 'jeletot' | 'creamy';

export type BrothTexture = 'nyemek' | 'kuah_banyak';

export type HeatLevel = 'low' | 'medium' | 'high';

export type PriceTier = 'hemat' | 'normal' | 'premium';

export type WeatherEvent = 'cerah' | 'hujan_deras' | 'rush_teater';

export type CustomerArchetype =
  | 'pelajar'
  | 'kantoran'
  | 'ibu_komplek'
  | 'virgengs'
  | 'vlogger'
  | 'member_teater';

export type CostumeId = 'apron_kasual' | 'seragam_sekolah' | 'setlist_ramune' | 'kira_kira_girls';

export type UpgradeId = 'wajan' | 'kompor' | 'meja' | 'dekorasi';

export interface ToppingDef {
  id: string;
  name: string;
  shortName: string;
  hardness: ToppingHardness;
  hardnessOrder: number; // 1 = keras (masuk dulu), 2 = sedang, 3 = cepat (masuk terakhir)
  restockCost: number; // cost per 5 portions
  sellPrice: number;
  unlockDay: number;
  earlyUnlockCost: number;
  accentColor: string;
}

export interface CostumeDef {
  id: CostumeId;
  name: string;
  subtitle: string;
  image: string;
  costLightsticks: number;
  buffLabel: string;
  buffs: {
    stirSpeedMult?: number;
    patienceMult?: number;
    tipBonusMult?: number;
    cookSpeedMult?: number;
    vipChanceBonus?: number;
  };
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[]; // index 0 = cost for Lv 2, index 1 = cost for Lv 3
  levelLabels: string[];
}

export interface DailyQuest {
  id: string;
  title: string;
  target: number;
  progress: number;
  rewardLightsticks: number;
  type: 'serve_total' | 'perfect_dishes' | 'spicy_orders' | 'max_combo' | 'vip_served' | 'order_sequence';
  claimed: boolean;
}

export interface CustomerOrder {
  id: string;
  archetype: CustomerArchetype;
  name: string;
  isVip: boolean;
  quote: string;
  specialNote?: string;
  toppings: string[]; // topping IDs selected from prasmanan
  spiceLevel: number; // 0 to 5
  brothType: BrothType;
  brothTexture: BrothTexture;
  status: 'picking' | 'waiting' | 'cooking';
  pickProgress: number; // 0 to 100 while picking at prasmanan
  patience: number; // 0 to 100
  maxPatienceSec: number;
  assignedWokId: number | null;
}

export interface WokState {
  id: number;
  customerId: string | null;
  hasBumbu: boolean;
  bumbuSizzled: boolean;
  brothType: BrothType | null;
  brothScoops: number; // 0 = none, 1 = nyemek, 2 = kuah_banyak
  spiceScoops: number; // 0 to 5
  addedToppings: string[];
  orderMistakes: number; // increments if a fast topping is dropped before a hard topping
  heat: HeatLevel;
  doneness: number; // 0 to 130 (68-96 is perfect zone, 97-112 is lembek, >112 gosong)
  scorchRisk: number; // 0 to 100 (stirring resets it down)
  lastStirAt: number;
}

export interface ServeResult {
  id: string;
  customerName: string;
  isVip: boolean;
  grade: 'SEMPURNA' | 'ENAK' | 'CUKUP' | 'GAGAL';
  accuracyPct: number;
  basePay: number;
  tipPay: number;
  totalPay: number;
  ratingDelta: number;
  feedbackText: string;
  virgiLine: string;
}

export interface DaySummaryData {
  day: number;
  weather: WeatherEvent;
  servedCount: number;
  perfectCount: number;
  missedCount: number;
  vipServedCount: number;
  revenue: number;
  tips: number;
  stockSpent: number;
  netProfit: number;
  maxCombo: number;
  ratingStart: number;
  ratingEnd: number;
  lightsticksEarned: number;
  questsCompleted: DailyQuest[];
}

export interface SaveData {
  day: number;
  rupiah: number;
  lightsticks: number;
  rating: number; // 1.0 to 5.0
  hype: number; // 0 to 100
  priceTier: PriceTier;
  equippedCostume: CostumeId;
  unlockedCostumes: CostumeId[];
  unlockedToppings: string[];
  stock: Record<string, number>;
  upgrades: Record<UpgradeId, number>;
  bestDayRevenue: number;
  totalBowlsServed: number;
  totalPerfectBowls: number;
  dailyStockSpentToday: number;
}
