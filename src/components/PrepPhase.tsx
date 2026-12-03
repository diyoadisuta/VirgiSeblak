import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ClipboardList,
  CloudRain,
  Lock,
  Package,
  Play,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  COSTUMES,
  formatRupiah,
  PRICE_TIERS,
  TOPPINGS,
  UPGRADES,
  WEATHER_INFO,
} from '../data/gameData';
import {
  CostumeId,
  DailyQuest,
  PriceTier,
  SaveData,
  UpgradeId,
  WeatherEvent,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { CharacterShowcase3D } from './CharacterShowcase3D';
import { ToppingSprite } from './GameSprites';

interface PrepPhaseProps {
  save: SaveData;
  weather: WeatherEvent;
  quests: DailyQuest[];
  muted: boolean;
  onToggleMute: () => void;
  onBackToTitle: () => void;
  onRestockTopping: (toppingId: string) => void;
  onRestockAll: () => void;
  onUnlockToppingEarly: (toppingId: string) => void;
  onSetPriceTier: (tier: PriceTier) => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onUnlockOrEquipCostume: (costumeId: CostumeId) => void;
  onOpenWarung: () => void;
}

type PrepTab = 'stok' | 'upgrade' | 'kostum' | 'misi';

export const PrepPhase: React.FC<PrepPhaseProps> = ({
  save,
  weather,
  quests,
  muted,
  onToggleMute,
  onBackToTitle,
  onRestockTopping,
  onRestockAll,
  onUnlockToppingEarly,
  onSetPriceTier,
  onBuyUpgrade,
  onUnlockOrEquipCostume,
  onOpenWarung,
}) => {
  const [activeTab, setActiveTab] = useState<PrepTab>('stok');
  const [previewCostume, setPreviewCostume] = useState<CostumeId>(save.equippedCostume);
  const [stockAlert, setStockAlert] = useState<string | null>(null);

  const weatherMeta = WEATHER_INFO[weather];
  const unlockedToppingDefs = useMemo(
    () => TOPPINGS.filter((t) => save.unlockedToppings.includes(t.id)),
    [save.unlockedToppings]
  );
  const lockedToppingDefs = useMemo(
    () => TOPPINGS.filter((t) => !save.unlockedToppings.includes(t.id)),
    [save.unlockedToppings]
  );

  const totalAvailablePortions = useMemo(
    () => unlockedToppingDefs.reduce((sum, t) => sum + (save.stock[t.id] ?? 0), 0),
    [save.stock, unlockedToppingDefs]
  );

  const restockAllCost = useMemo(() => {
    return unlockedToppingDefs.reduce((cost, t) => {
      const curr = save.stock[t.id] ?? 0;
      if (curr >= 15) return cost;
      const packsNeeded = Math.ceil((15 - curr) / 5);
      return cost + packsNeeded * t.restockCost;
    }, 0);
  }, [save.stock, unlockedToppingDefs]);

  const handleTryOpen = () => {
    if (totalAvailablePortions < 6) {
      soundEngine.playWarning();
      setStockAlert('Stok bahan terlalu sedikit! Isi beberapa topping dulu sebelum buka warung.');
      setActiveTab('stok');
      return;
    }
    soundEngine.playClick();
    setStockAlert(null);
    onOpenWarung();
  };

  const navTabs: { id: PrepTab; label: string; icon: React.ReactNode }[] = [
    { id: 'stok', label: 'Stok', icon: <Package className="w-5 h-5" /> },
    { id: 'upgrade', label: 'Upgrade', icon: <Store className="w-5 h-5" /> },
    { id: 'kostum', label: 'Kostum 3D', icon: <Shirt className="w-5 h-5" /> },
    { id: 'misi', label: 'Misi', icon: <ClipboardList className="w-5 h-5" /> },
  ];

  const inspectedCostumeDef =
    COSTUMES.find((c) => c.id === previewCostume) ?? COSTUMES[0];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#231F20] flex flex-col pb-24 md:pb-8">
      {/* Compact Android-Style Top App Bar (56px) */}
      <header className="sticky top-0 z-20 bg-[#FAF8F5] border-b border-[#E8E1D8] px-3 sm:px-8 h-16 flex items-center">
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToTitle();
              }}
              className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EFEAE2] active:scale-95 text-[#5C534C] flex items-center justify-center transition-all cursor-pointer shrink-0"
              aria-label="Kembali ke menu utama"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-xl leading-none truncate">
                Persiapan · Hari {save.day}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#6E645C] mt-0.5 truncate">
                {weatherMeta.shortLabel} · {save.upgrades.wajan} Tungku
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 text-xs sm:text-sm font-mono tabular-nums shrink-0">
            <span className="font-bold text-[#15803D]">{formatRupiah(save.rupiah)}</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#B45309]">
              <Sparkles className="w-4 h-4" />
              {save.lightsticks}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 font-semibold">
              <Star className="w-4 h-4 text-[#D97706] fill-[#FACC15]" />
              {save.rating.toFixed(1)}
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              className="min-w-[42px] min-h-[42px] rounded-xl hover:bg-[#EFEAE2] text-[#5C534C] flex items-center justify-center cursor-pointer"
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleTryOpen}
              className="hidden md:inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-95 text-white font-sans font-bold text-sm transition-all whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Buka Warung (10:00)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-3.5 sm:px-8 py-4 sm:py-6 flex flex-col gap-5">
        {/* Weather & Mobile Primary CTA Card */}
        <section className="rounded-2xl bg-white border border-[#E8E1D8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FAF4EC] border border-[#EFE5D8] flex items-center justify-center shrink-0">
              {weather === 'hujan_deras' ? (
                <CloudRain className="w-5 h-5 text-[#0284C7]" />
              ) : weather === 'rush_teater' ? (
                <Sparkles className="w-5 h-5 text-[#DB2777]" />
              ) : (
                <Sun className="w-5 h-5 text-[#D97706]" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-[#231F20]">
                Prakiraan Hari ke-{save.day} · {weatherMeta.label}
              </p>
              <p className="text-xs sm:text-sm text-[#5C534C] mt-0.5 leading-snug">
                {weatherMeta.desc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTryOpen}
            className="md:hidden w-full min-h-[48px] rounded-2xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 transition-transform cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Buka Warung Sekarang (10:00)</span>
          </button>
        </section>

        {stockAlert && (
          <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B] font-semibold">
            {stockAlert}
          </div>
        )}

        {/* Desktop Segmented Navigation (Mobile uses Fixed Bottom Tab Bar below!) */}
        <div className="hidden md:flex items-center gap-1.5 p-1 bg-[#EFEAE2] rounded-2xl w-fit">
          {navTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab(t.id);
              }}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-bold flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white text-[#231F20] shadow-xs'
                  : 'text-[#645B54] hover:text-[#231F20]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: STOK & HARGA */}
        {activeTab === 'stok' && (
          <div className="space-y-6">
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                <div>
                  <h2 className="font-display font-bold text-lg sm:text-xl">
                    Stok Etalase ({totalAvailablePortions} porsi)
                  </h2>
                  <p className="text-xs text-[#6E645C] mt-0.5">
                    Urutan masak wajan: Keras (#1) → Sedang (#2) → Cepat (#3)
                  </p>
                </div>
                <button
                  type="button"
                  disabled={restockAllCost === 0 || save.rupiah < restockAllCost}
                  onClick={() => {
                    soundEngine.playClick();
                    onRestockAll();
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#231F20] hover:bg-[#3A3435] active:scale-95 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {restockAllCost === 0
                      ? 'Semua Stok Penuh'
                      : `Isi Penuh (${formatRupiah(restockAllCost)})`}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {unlockedToppingDefs.map((t) => {
                  const qty = save.stock[t.id] ?? 0;
                  const canAfford = save.rupiah >= t.restockCost;
                  const isLow = qty < 5;

                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl bg-white border p-3.5 flex items-center justify-between gap-3 ${
                        isLow ? 'border-[#FCA5A5]' : 'border-[#E8E1D8]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#EFEAE2] flex items-center justify-center shrink-0">
                          <ToppingSprite id={t.id} size={30} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-[#231F20] truncate">{t.name}</h3>
                          <p className="text-xs text-[#6E645C]">
                            #{t.hardnessOrder} {t.hardness} · {formatRupiah(t.sellPrice)}
                          </p>
                          <p
                            className={`text-xs font-mono tabular-nums font-bold mt-0.5 ${
                              isLow ? 'text-[#DC2626]' : 'text-[#15803D]'
                            }`}
                          >
                            Stok: {qty} {isLow ? '· Isi lagi!' : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          soundEngine.playClick();
                          onRestockTopping(t.id);
                        }}
                        className="min-h-[48px] px-3.5 rounded-xl bg-[#EFEAE2] hover:bg-[#E4DCCF] active:scale-95 disabled:opacity-40 text-xs font-bold text-[#231F20] text-right transition-all shrink-0 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <div>+5 Porsi</div>
                        <div className="font-mono text-[11px] text-[#5C534C]">
                          {formatRupiah(t.restockCost)}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Price Tier */}
            <section className="pt-5 border-t border-[#E8E1D8]">
              <h2 className="font-display font-bold text-lg sm:text-xl">Strategi Harga</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                {(['hemat', 'normal', 'premium'] as PriceTier[]).map((tier) => {
                  const cfg = PRICE_TIERS[tier];
                  const selected = save.priceTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onSetPriceTier(tier);
                      }}
                      className={`min-h-[76px] text-left rounded-2xl p-4 border transition-all active:scale-[0.99] cursor-pointer ${
                        selected
                          ? 'bg-white border-[#D93829] ring-1 ring-[#D93829]'
                          : 'bg-white/75 border-[#E8E1D8]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-base">{cfg.label}</span>
                        {selected && <Check className="w-5 h-5 text-[#D93829]" />}
                      </div>
                      <p className="text-xs text-[#5C534C] mt-1">{cfg.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Early Unlock Toppings */}
            {lockedToppingDefs.length > 0 && (
              <section className="pt-5 border-t border-[#E8E1D8]">
                <h2 className="font-display font-bold text-lg sm:text-xl">
                  Topping Berikutnya ({lockedToppingDefs.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                  {lockedToppingDefs.map((t) => {
                    const canAfford = save.rupiah >= t.earlyUnlockCost;
                    return (
                      <div
                        key={t.id}
                        className="rounded-2xl bg-[#F5F1EB] border border-[#E8E1D8] p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-white/75 flex items-center justify-center shrink-0 opacity-80">
                            <ToppingSprite id={t.id} size={24} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <Lock className="w-3.5 h-3.5 text-[#8C8178] shrink-0" />
                              <span className="font-bold text-sm text-[#4A433D] truncate">
                                {t.name}
                              </span>
                            </div>
                            <p className="text-xs text-[#7A6F66]">
                              Hari {t.unlockDay} · Jual {formatRupiah(t.sellPrice)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            soundEngine.playUnlock();
                            onUnlockToppingEarly(t.id);
                          }}
                          className="min-h-[42px] px-3 rounded-xl bg-white border border-[#DCD3C8] active:scale-95 disabled:opacity-45 text-xs font-bold text-[#231F20] shrink-0 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {formatRupiah(t.earlyUnlockCost)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 2: UPGRADE WARUNG */}
        {activeTab === 'upgrade' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UPGRADES.map((u) => {
              const currentLevel = save.upgrades[u.id];
              const isMax = currentLevel >= u.maxLevel;
              const nextCost = isMax ? 0 : u.costs[currentLevel - 1];
              const canAfford = !isMax && save.rupiah >= nextCost;

              return (
                <div
                  key={u.id}
                  className="rounded-2xl bg-white border border-[#E8E1D8] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-lg">{u.name}</h3>
                        <p className="text-xs text-[#6E645C] mt-0.5">
                          Lv {currentLevel}/{u.maxLevel} · {u.levelLabels[currentLevel - 1]}
                        </p>
                      </div>
                      <Store className="w-5 h-5 text-[#D97706] shrink-0" />
                    </div>
                    <p className="text-sm text-[#57504A] mt-2.5 leading-relaxed">{u.description}</p>
                    <div className="grid grid-cols-3 gap-1.5 mt-4">
                      {u.levelLabels.map((lbl, idx) => (
                        <div key={lbl} className="space-y-1">
                          <div
                            className={`h-2 rounded-full ${
                              currentLevel >= idx + 1 ? 'bg-[#15803D]' : 'bg-[#EDE7DF]'
                            }`}
                          />
                          <p className="text-[11px] truncate text-[#5C534C]">{lbl}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EFEAE2] flex items-center justify-between gap-3">
                    {isMax ? (
                      <span className="text-xs font-bold text-[#15803D]">Level Maksimal ✓</span>
                    ) : (
                      <>
                        <span className="text-xs text-[#5C534C]">
                          Target: <strong className="text-[#231F20]">{u.levelLabels[currentLevel]}</strong>
                        </span>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            soundEngine.playUnlock();
                            onBuyUpgrade(u.id);
                          }}
                          className="min-h-[46px] px-4 rounded-xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-95 disabled:opacity-40 text-white text-xs font-bold font-mono tabular-nums transition-all cursor-pointer disabled:cursor-not-allowed"
                        >
                          Upgrade · {formatRupiah(nextCost)}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* TAB 3: KOSTUM 3D VIRGI (Interactive 360° 3D Wardrobe!) */}
        {activeTab === 'kostum' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Live 360° 3D Character Wardrobe Preview */}
            <div className="lg:col-span-5 relative rounded-3xl overflow-hidden border border-[#E8E1D8] bg-[#F7EBDC] h-[300px] sm:h-[360px] lg:h-auto lg:min-h-[420px]">
              <CharacterShowcase3D costume={previewCostume} mode="wardrobe" bgColor="#F7EBDC" />
              <div className="absolute bottom-3 left-3 right-3 pointer-events-none px-3.5 py-2 rounded-2xl bg-[#231F20]/88 text-[#FAF8F5] flex items-center justify-between gap-2">
                <div>
                  <p className="font-display font-bold text-sm">{inspectedCostumeDef.name}</p>
                  <p className="text-[11px] text-[#86EFAC]">{inspectedCostumeDef.buffLabel}</p>
                </div>
                <span className="text-[10px] text-[#D6CEC5] shrink-0">Putar 360°</span>
              </div>
            </div>

            {/* 4 Touchable Costume Selection Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {COSTUMES.map((c) => {
                const unlocked = save.unlockedCostumes.includes(c.id);
                const equipped = save.equippedCostume === c.id;
                const isPreviewed = previewCostume === c.id;
                const canBuy = !unlocked && save.lightsticks >= c.costLightsticks;

                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setPreviewCostume(c.id);
                    }}
                    className={`rounded-2xl bg-white border p-4 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                      isPreviewed
                        ? 'border-[#D93829] ring-1 ring-[#D93829]'
                        : 'border-[#E8E1D8] hover:border-[#C9BFB3]'
                    }`}
                  >
                    <div>
                      <p className="text-xs text-[#7A6F66]">{c.subtitle}</p>
                      <h3 className="font-display font-bold text-lg text-[#231F20] mt-0.5">
                        {c.name}
                      </h3>
                      <p className="text-xs text-[#15803D] font-semibold mt-2 leading-relaxed">
                        Buff: {c.buffLabel}
                      </p>
                    </div>

                    {equipped ? (
                      <div className="min-h-[46px] rounded-xl bg-[#FAF4EC] border border-[#E8DAC7] flex items-center justify-center text-xs font-bold text-[#9A3412]">
                        Sedang Dipakai ✓
                      </div>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playClick();
                          setPreviewCostume(c.id);
                          onUnlockOrEquipCostume(c.id);
                        }}
                        className="w-full min-h-[46px] rounded-xl bg-[#231F20] hover:bg-[#3A3435] active:scale-95 text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        Pakai Kostum 3D
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playUnlock();
                          setPreviewCostume(c.id);
                          onUnlockOrEquipCostume(c.id);
                        }}
                        className="w-full min-h-[46px] rounded-xl bg-[#D97706] hover:bg-[#B45309] active:scale-95 disabled:opacity-40 text-white text-xs font-bold font-mono tabular-nums transition-all cursor-pointer disabled:cursor-not-allowed"
                      >
                        Buka · {c.costLightsticks} ★ Lightstick
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 4: MISI HARIAN */}
        {activeTab === 'misi' && (
          <section className="rounded-2xl bg-white border border-[#E8E1D8] p-5 space-y-3">
            <div>
              <h2 className="font-display font-bold text-xl">Misi Harian Hari ke-{save.day}</h2>
              <p className="text-xs text-[#6E645C] mt-0.5">
                Selesaikan target saat jam buka warung untuk mendapatkan Lightstick (★) pembuka
                kostum 3D Virgi.
              </p>
            </div>
            <div className="divide-y divide-[#EFEAE2]">
              {quests.map((q) => (
                <div key={q.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-sm text-[#231F20]">{q.title}</p>
                    <p className="text-xs text-[#6E645C] mt-0.5">
                      Otomatis diklaim saat Tutup Warung jam 16.00
                    </p>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-sm text-[#B45309] shrink-0">
                    +{q.rewardLightsticks} ★
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ANDROID FIXED BOTTOM TAB BAR (Mobile Thumb-Zone Navigation) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E8E1D8] grid grid-cols-4 h-16 px-2"
        aria-label="Navigasi Persiapan Warung"
      >
        {navTabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab(t.id);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-[#D93829] font-bold' : 'text-[#6E645C] font-medium'
              }`}
            >
              {t.icon}
              <span className="text-[11px] leading-none">{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
