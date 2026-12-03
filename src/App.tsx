import { useEffect, useMemo, useState } from 'react';
import { PrepPhase } from './components/PrepPhase';
import { ServicePhase } from './components/ServicePhase';
import { SummaryPhase } from './components/SummaryPhase';
import { TitleScreen } from './components/TitleScreen';
import {
  COSTUMES,
  createInitialSaveData,
  generateDailyQuests,
  getWeatherForDay,
  TOPPING_MAP,
  TOPPINGS,
  UPGRADES,
} from './data/gameData';
import {
  CostumeId,
  DailyQuest,
  DaySummaryData,
  GamePhase,
  PriceTier,
  SaveData,
  UpgradeId,
} from './types/game';
import { soundEngine } from './utils/sound';
import { clearSaveData, loadSaveData, persistSaveData } from './utils/storage';

export default function App() {
  const initialLoad = useMemo(() => loadSaveData(), []);
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [save, setSave] = useState<SaveData>(initialLoad.data);
  const [hasExistingSave, setHasExistingSave] = useState<boolean>(initialLoad.hasExistingSave);
  const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>(() =>
    generateDailyQuests(initialLoad.data.day)
  );
  const [lastSummary, setLastSummary] = useState<DaySummaryData | null>(null);
  const [muted, setMuted] = useState<boolean>(false);

  const weather = useMemo(() => getWeatherForDay(save.day), [save.day]);

  useEffect(() => {
    if (hasExistingSave) {
      persistSaveData(save);
    }
  }, [hasExistingSave, save]);

  const updateSave = (updater: (prev: SaveData) => SaveData) => {
    setHasExistingSave(true);
    setSave((prev) => updater(prev));
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleResetSave = () => {
    clearSaveData();
    const fresh = createInitialSaveData();
    setSave(fresh);
    setHasExistingSave(false);
    setDailyQuests(generateDailyQuests(1));
    setLastSummary(null);
  };

  const handleStartPrep = () => {
    setHasExistingSave(true);
    setDailyQuests(generateDailyQuests(save.day));
    setPhase('PREP_PHASE');
  };

  const handleRestockTopping = (toppingId: string) => {
    const def = TOPPING_MAP[toppingId];
    if (!def) return;
    updateSave((prev) => {
      if (prev.rupiah < def.restockCost) return prev;
      return {
        ...prev,
        rupiah: prev.rupiah - def.restockCost,
        dailyStockSpentToday: prev.dailyStockSpentToday + def.restockCost,
        stock: {
          ...prev.stock,
          [toppingId]: (prev.stock[toppingId] ?? 0) + 5,
        },
      };
    });
  };

  const handleRestockAll = () => {
    updateSave((prev) => {
      let cost = 0;
      const nextStock = { ...prev.stock };
      for (const tid of prev.unlockedToppings) {
        const def = TOPPING_MAP[tid];
        if (!def) continue;
        const curr = nextStock[tid] ?? 0;
        if (curr < 15) {
          const packs = Math.ceil((15 - curr) / 5);
          cost += packs * def.restockCost;
          nextStock[tid] = curr + packs * 5;
        }
      }
      if (cost === 0 || prev.rupiah < cost) return prev;
      return {
        ...prev,
        rupiah: prev.rupiah - cost,
        dailyStockSpentToday: prev.dailyStockSpentToday + cost,
        stock: nextStock,
      };
    });
  };

  const handleUnlockToppingEarly = (toppingId: string) => {
    const def = TOPPING_MAP[toppingId];
    if (!def) return;
    updateSave((prev) => {
      if (prev.unlockedToppings.includes(toppingId) || prev.rupiah < def.earlyUnlockCost) {
        return prev;
      }
      return {
        ...prev,
        rupiah: prev.rupiah - def.earlyUnlockCost,
        unlockedToppings: [...prev.unlockedToppings, toppingId],
        stock: {
          ...prev.stock,
          [toppingId]: (prev.stock[toppingId] ?? 0) + 10, // starter stock bonus
        },
      };
    });
  };

  const handleSetPriceTier = (tier: PriceTier) => {
    updateSave((prev) => ({ ...prev, priceTier: tier }));
  };

  const handleBuyUpgrade = (upgradeId: UpgradeId) => {
    const def = UPGRADES.find((u) => u.id === upgradeId);
    if (!def) return;
    updateSave((prev) => {
      const currLevel = prev.upgrades[upgradeId];
      if (currLevel >= def.maxLevel) return prev;
      const cost = def.costs[currLevel - 1];
      if (prev.rupiah < cost) return prev;
      return {
        ...prev,
        rupiah: prev.rupiah - cost,
        upgrades: {
          ...prev.upgrades,
          [upgradeId]: currLevel + 1,
        },
      };
    });
  };

  const handleUnlockOrEquipCostume = (costumeId: CostumeId) => {
    const def = COSTUMES.find((c) => c.id === costumeId);
    if (!def) return;
    updateSave((prev) => {
      if (prev.unlockedCostumes.includes(costumeId)) {
        return { ...prev, equippedCostume: costumeId };
      }
      if (prev.lightsticks < def.costLightsticks) return prev;
      return {
        ...prev,
        lightsticks: prev.lightsticks - def.costLightsticks,
        unlockedCostumes: [...prev.unlockedCostumes, costumeId],
        equippedCostume: costumeId,
      };
    });
  };

  const handleFinishDay = (summary: DaySummaryData, updatedStock: Record<string, number>) => {
    setLastSummary(summary);
    updateSave((prev) => {
      const grossEarned = summary.revenue + summary.tips;
      return {
        ...prev,
        rupiah: prev.rupiah + grossEarned,
        lightsticks: prev.lightsticks + summary.lightsticksEarned,
        rating: summary.ratingEnd,
        hype: Math.min(100, prev.hype + Math.max(2, summary.perfectCount * 2)),
        stock: updatedStock,
        bestDayRevenue: Math.max(prev.bestDayRevenue, grossEarned),
        totalBowlsServed: prev.totalBowlsServed + summary.servedCount,
        totalPerfectBowls: prev.totalPerfectBowls + summary.perfectCount,
      };
    });
    setPhase('SUMMARY_PHASE');
  };

  const handleNextDay = () => {
    const nextDayNum = save.day + 1;
    // Automatically unlock day-scheduled toppings with free starter portions!
    updateSave((prev) => {
      const newlyUnlocked = TOPPINGS.filter(
        (t) => t.unlockDay <= nextDayNum && !prev.unlockedToppings.includes(t.id)
      );
      const nextUnlockedIds = [...prev.unlockedToppings, ...newlyUnlocked.map((t) => t.id)];
      const nextStock = { ...prev.stock };
      newlyUnlocked.forEach((t) => {
        nextStock[t.id] = Math.max(nextStock[t.id] ?? 0, 10);
      });

      return {
        ...prev,
        day: nextDayNum,
        dailyStockSpentToday: 0,
        unlockedToppings: nextUnlockedIds,
        stock: nextStock,
      };
    });
    setDailyQuests(generateDailyQuests(nextDayNum));
    setPhase('PREP_PHASE');
  };

  if (phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        save={save}
        hasExistingSave={hasExistingSave}
        muted={muted}
        onToggleMute={handleToggleMute}
        onStartPrep={handleStartPrep}
        onResetSave={handleResetSave}
      />
    );
  }

  if (phase === 'PREP_PHASE') {
    return (
      <PrepPhase
        save={save}
        weather={weather}
        quests={dailyQuests}
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackToTitle={() => setPhase('TITLE_MENU')}
        onRestockTopping={handleRestockTopping}
        onRestockAll={handleRestockAll}
        onUnlockToppingEarly={handleUnlockToppingEarly}
        onSetPriceTier={handleSetPriceTier}
        onBuyUpgrade={handleBuyUpgrade}
        onUnlockOrEquipCostume={handleUnlockOrEquipCostume}
        onOpenWarung={() => setPhase('SERVICE_PHASE')}
      />
    );
  }

  if (phase === 'SERVICE_PHASE') {
    return (
      <ServicePhase
        save={save}
        weather={weather}
        initialQuests={dailyQuests}
        muted={muted}
        onToggleMute={handleToggleMute}
        onFinishDay={handleFinishDay}
      />
    );
  }

  return (
    <SummaryPhase
      save={save}
      summary={
        lastSummary ?? {
          day: save.day,
          weather,
          servedCount: 0,
          perfectCount: 0,
          missedCount: 0,
          vipServedCount: 0,
          revenue: 0,
          tips: 0,
          stockSpent: save.dailyStockSpentToday,
          netProfit: -save.dailyStockSpentToday,
          maxCombo: 0,
          ratingStart: save.rating,
          ratingEnd: save.rating,
          lightsticksEarned: 1,
          questsCompleted: [],
        }
      }
      onNextDay={handleNextDay}
    />
  );
}
