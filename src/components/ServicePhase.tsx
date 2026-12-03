import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  CloudRain,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BROTH_INFO,
  COSTUMES,
  CUSTOMER_PROFILES,
  PRICE_TIERS,
  TEXTURE_INFO,
  TOPPING_MAP,
  VIRGI_QUIPS,
  WEATHER_INFO,
} from '../data/gameData';
import {
  BrothTexture,
  BrothType,
  CustomerArchetype,
  CustomerOrder,
  DailyQuest,
  DaySummaryData,
  HeatLevel,
  SaveData,
  ServeResult,
  WeatherEvent,
  WokState,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { ToppingSprite, WokVisual } from './GameSprites';
import { WarungStage3D } from './WarungStage3D';

interface ServicePhaseProps {
  save: SaveData;
  weather: WeatherEvent;
  initialQuests: DailyQuest[];
  muted: boolean;
  onToggleMute: () => void;
  onFinishDay: (summary: DaySummaryData, updatedStock: Record<string, number>) => void;
}

const DAY_DURATION_SEC = 145;

function createEmptyWok(id: number): WokState {
  return {
    id,
    customerId: null,
    hasBumbu: false,
    bumbuSizzled: false,
    brothType: null,
    brothScoops: 0,
    spiceScoops: 0,
    addedToppings: [],
    orderMistakes: 0,
    heat: 'medium',
    doneness: 0,
    scorchRisk: 0,
    lastStirAt: 0,
  };
}

function formatGameClock(elapsedSec: number): string {
  const ratio = Math.min(1, Math.max(0, elapsedSec / DAY_DURATION_SEC));
  const totalMinutes = Math.floor(10 * 60 + ratio * 360);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.floor((totalMinutes % 60) / 5) * 5;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export const ServicePhase: React.FC<ServicePhaseProps> = ({
  save,
  weather,
  initialQuests,
  muted,
  onToggleMute,
  onFinishDay,
}) => {
  const costume = useMemo(
    () => COSTUMES.find((c) => c.id === save.equippedCostume) ?? COSTUMES[0],
    [save.equippedCostume]
  );
  const priceConfig = PRICE_TIERS[save.priceTier];
  const weatherConfig = WEATHER_INFO[weather];

  const wokCount = save.upgrades.wajan;
  const maxCustomerSlots = 2 + save.upgrades.meja;
  const komporLevel = save.upgrades.kompor;
  const dekorasiLevel = save.upgrades.dekorasi;

  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showQuestsSheet, setShowQuestsSheet] = useState(false);
  const [liveStock, setLiveStock] = useState<Record<string, number>>(() => ({ ...save.stock }));
  const [customers, setCustomers] = useState<CustomerOrder[]>([]);
  const [woks, setWoks] = useState<WokState[]>(() =>
    Array.from({ length: wokCount }, (_, idx) => createEmptyWok(idx + 1))
  );
  const [activeWokId, setActiveWokId] = useState<number>(1);
  const [quests, setQuests] = useState<DailyQuest[]>(initialQuests);

  const [dayRevenue, setDayRevenue] = useState(0);
  const [dayTips, setDayTips] = useState(0);
  const [servedCount, setServedCount] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [vipServedCount, setVipServedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [liveRating, setLiveRating] = useState(save.rating);

  const [virgiLine, setVirgiLine] = useState(
    weather === 'hujan_deras'
      ? 'Hujan deras! Pelanggan lagi berburu pedas & kuah banyak!'
      : weather === 'rush_teater'
      ? 'VirGengs mulai berdatangan sebelum teater! Yuk semangat masak!'
      : 'Ketuk pelanggan 3D atau tombol Masak untuk mulai racik seblak!'
  );
  const [toasts, setToasts] = useState<ServeResult[]>([]);
  const [stirringWokId, setStirringWokId] = useState<number | null>(null);
  const [stirPulse, setStirPulse] = useState(0);

  const customerSeqRef = useRef(1);
  const nextSpawnInRef = useRef(1.0);
  const finishedRef = useRef(false);
  const liveStockRef = useRef(liveStock);
  liveStockRef.current = liveStock;

  const statsRef = useRef({
    dayRevenue: 0,
    dayTips: 0,
    servedCount: 0,
    perfectCount: 0,
    missedCount: 0,
    vipServedCount: 0,
    maxCombo: 0,
    liveRating: save.rating,
    quests: initialQuests,
  });

  useEffect(() => {
    statsRef.current = {
      dayRevenue,
      dayTips,
      servedCount,
      perfectCount,
      missedCount,
      vipServedCount,
      maxCombo,
      liveRating,
      quests,
    };
  }, [
    dayRevenue,
    dayTips,
    servedCount,
    perfectCount,
    missedCount,
    vipServedCount,
    maxCombo,
    liveRating,
    quests,
  ]);

  useEffect(() => {
    if (!muted && !paused) {
      soundEngine.startBgm();
    } else {
      soundEngine.stopBgm();
    }
    return () => soundEngine.stopBgm();
  }, [muted, paused]);

  const finishDayNow = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    soundEngine.stopBgm();
    const s = statsRef.current;
    const completedQuests = s.quests.filter((q) => q.progress >= q.target);
    const questLightsticks = completedQuests.reduce((acc, q) => acc + q.rewardLightsticks, 0);
    const ratingBonusLightsticks = s.liveRating >= 4.6 ? 3 : s.liveRating >= 4.2 ? 2 : 1;

    const summary: DaySummaryData = {
      day: save.day,
      weather,
      servedCount: s.servedCount,
      perfectCount: s.perfectCount,
      missedCount: s.missedCount,
      vipServedCount: s.vipServedCount,
      revenue: s.dayRevenue,
      tips: s.dayTips,
      stockSpent: save.dailyStockSpentToday,
      netProfit: s.dayRevenue + s.dayTips - save.dailyStockSpentToday,
      maxCombo: s.maxCombo,
      ratingStart: save.rating,
      ratingEnd: Number(s.liveRating.toFixed(2)),
      lightsticksEarned: questLightsticks + ratingBonusLightsticks,
      questsCompleted: completedQuests,
    };
    onFinishDay(summary, liveStockRef.current);
  }, [onFinishDay, save.dailyStockSpentToday, save.day, save.rating, weather]);

  const generateCustomer = useCallback(
    (currentElapsed: number): CustomerOrder | null => {
      const availableToppings = save.unlockedToppings.filter(
        (tid) => (liveStockRef.current[tid] ?? 0) > 0
      );
      if (availableToppings.length === 0) return null;

      const isRushWindow = weather === 'rush_teater' && currentElapsed >= DAY_DURATION_SEC * 0.45;
      const vipChance =
        0.18 +
        (dekorasiLevel - 1) * 0.08 +
        (costume.buffs.vipChanceBonus ?? 0) +
        (isRushWindow ? 0.25 : 0);

      let archetype: CustomerArchetype;
      if (Math.random() < vipChance) {
        const vipPool: CustomerArchetype[] = ['virgengs', 'vlogger', 'member_teater'];
        archetype = vipPool[Math.floor(Math.random() * vipPool.length)];
      } else {
        const regPool: CustomerArchetype[] = ['pelajar', 'kantoran', 'ibu_komplek'];
        archetype = regPool[Math.floor(Math.random() * regPool.length)];
      }

      const profile = CUSTOMER_PROFILES[archetype];
      const name = profile.names[Math.floor(Math.random() * profile.names.length)];
      const quote = profile.quotes[Math.floor(Math.random() * profile.quotes.length)];

      const minCount = Math.min(3, availableToppings.length);
      const maxCount = Math.min(save.day >= 4 ? 5 : 4, availableToppings.length);
      const pickCount =
        minCount + Math.floor(Math.random() * Math.max(1, maxCount - minCount + 1));

      const shuffled = [...availableToppings].sort(() => Math.random() - 0.5);
      const hardOpts = shuffled.filter((id) => TOPPING_MAP[id]?.hardness === 'keras');
      const fastOpts = shuffled.filter((id) => TOPPING_MAP[id]?.hardness === 'cepat');
      const pickedSet = new Set<string>();
      if (hardOpts.length > 0) pickedSet.add(hardOpts[0]);
      if (fastOpts.length > 0 && pickedSet.size < pickCount) pickedSet.add(fastOpts[0]);
      for (const id of shuffled) {
        if (pickedSet.size >= pickCount) break;
        pickedSet.add(id);
      }
      const toppings = Array.from(pickedSet);

      let rawSpice = Math.floor(Math.random() * 5);
      if (weather === 'hujan_deras') rawSpice = Math.min(5, Math.max(2, rawSpice + 2));
      if (archetype === 'vlogger') rawSpice = Math.min(5, Math.max(3, rawSpice + 1));
      const spiceLevel = Math.min(5, Math.max(0, rawSpice));

      const brothPool: BrothType[] =
        save.day === 1 ? ['original', 'original', 'jeletot'] : ['original', 'jeletot', 'creamy'];
      const brothType =
        spiceLevel >= 4 && Math.random() < 0.65
          ? 'jeletot'
          : brothPool[Math.floor(Math.random() * brothPool.length)];

      const brothTexture: BrothTexture =
        weather === 'hujan_deras'
          ? Math.random() < 0.72
            ? 'kuah_banyak'
            : 'nyemek'
          : Math.random() < 0.5
          ? 'nyemek'
          : 'kuah_banyak';

      let specialNote: string | undefined;
      if (save.day >= 2 || profile.isVip) {
        if (toppings.includes('ceker')) specialNote = 'Ceker duluan biar empuk!';
        else if (spiceLevel >= 4) specialNote = `Sambal pas ${spiceLevel} sendok ya!`;
        else if (brothTexture === 'nyemek') specialNote = 'Kuahnya nyemek meresap!';
      }

      const mejaPatienceBonus = 1 + (save.upgrades.meja - 1) * 0.1;
      const costumePatience = costume.buffs.patienceMult ?? 1;
      const maxPatienceSec =
        profile.basePatienceSec * priceConfig.patienceMult * mejaPatienceBonus * costumePatience;

      return {
        id: `cust_${Date.now()}_${customerSeqRef.current++}`,
        archetype,
        name,
        isVip: profile.isVip,
        quote,
        specialNote,
        toppings,
        spiceLevel,
        brothType,
        brothTexture,
        status: 'picking',
        pickProgress: 0,
        patience: 100,
        maxPatienceSec,
        assignedWokId: null,
      };
    },
    [
      costume.buffs.patienceMult,
      costume.buffs.vipChanceBonus,
      dekorasiLevel,
      priceConfig.patienceMult,
      save.day,
      save.unlockedToppings,
      save.upgrades.meja,
      weather,
    ]
  );

  // Main 10Hz Simulation Loop
  useEffect(() => {
    if (paused) return;
    const dt = 0.1;
    const timer = window.setInterval(() => {
      setElapsedSec((prevElapsed) => {
        const nextElapsed = prevElapsed + dt;
        if (nextElapsed >= DAY_DURATION_SEC) {
          window.setTimeout(() => finishDayNow(), 50);
          return DAY_DURATION_SEC;
        }

        if (nextElapsed < DAY_DURATION_SEC * 0.9) {
          nextSpawnInRef.current -= dt;
          if (nextSpawnInRef.current <= 0) {
            setCustomers((curr) => {
              if (curr.length >= maxCustomerSlots) return curr;
              const newCust = generateCustomer(nextElapsed);
              if (!newCust) return curr;
              return [...curr, newCust];
            });
            const rushFactor =
              weather === 'rush_teater' && nextElapsed > DAY_DURATION_SEC * 0.4 ? 0.72 : 1;
            const baseInterval = Math.max(5.5, 11.5 - save.day * 0.55 - (wokCount - 1) * 1.4);
            nextSpawnInRef.current = (baseInterval + Math.random() * 2.5) * rushFactor;
          }
        }
        return nextElapsed;
      });

      setCustomers((prev) => {
        const nextList: CustomerOrder[] = [];
        const leftIds: string[] = [];

        for (const c of prev) {
          if (c.status === 'picking') {
            const nextPick = Math.min(100, c.pickProgress + dt * 65);
            nextList.push({
              ...c,
              pickProgress: nextPick,
              status: nextPick >= 100 ? 'waiting' : 'picking',
            });
          } else {
            const drainMult = c.status === 'cooking' ? 0.55 : 1.0;
            const drainPerSec = (100 / c.maxPatienceSec) * drainMult;
            const nextPatience = c.patience - drainPerSec * dt;
            if (nextPatience <= 0) leftIds.push(c.id);
            else nextList.push({ ...c, patience: nextPatience });
          }
        }

        if (leftIds.length > 0) {
          soundEngine.playWarning();
          setMissedCount((m) => m + leftIds.length);
          setCombo(0);
          setLiveRating((r) => Math.max(1.0, r - 0.18 * leftIds.length));
          setVirgiLine('Aduh, ada pelanggan pergi karena terlalu lama menunggu!');
          setWoks((prevWoks) =>
            prevWoks.map((w) =>
              w.customerId && leftIds.includes(w.customerId) ? createEmptyWok(w.id) : w
            )
          );
        }

        return nextList;
      });

      setWoks((prevWoks) =>
        prevWoks.map((wok) => {
          if (!wok.customerId) return wok;
          const heatSpeed = wok.heat === 'high' ? 1.55 : wok.heat === 'medium' ? 1.0 : 0.55;
          const komporMult = 1 + (komporLevel - 1) * 0.16;
          const costumeCookMult = costume.buffs.cookSpeedMult ?? 1;
          const hasIngredients = wok.hasBumbu || wok.brothScoops > 0 || wok.addedToppings.length > 0;
          if (!hasIngredients) return wok;

          const cookingActive = wok.brothScoops > 0 && wok.addedToppings.length > 0;
          const baseCookPerSec = cookingActive ? 8.2 : wok.hasBumbu ? 2.4 : 1.2;
          const overcookDampener = wok.doneness > 85 ? (komporLevel >= 2 ? 0.72 : 0.9) : 1.0;
          const nextDoneness = Math.min(
            130,
            wok.doneness +
              baseCookPerSec * heatSpeed * komporMult * costumeCookMult * overcookDampener * dt
          );

          const scorchRate = wok.heat === 'high' ? 12.5 : wok.heat === 'medium' ? 6.0 : 2.2;
          const komporAntiStick = komporLevel === 3 ? 0.65 : komporLevel === 2 ? 0.82 : 1.0;
          const nextScorch = Math.min(100, wok.scorchRisk + scorchRate * komporAntiStick * dt);

          return {
            ...wok,
            bumbuSizzled: wok.hasBumbu && (wok.bumbuSizzled || nextDoneness >= 8),
            doneness: nextDoneness,
            scorchRisk: nextScorch,
          };
        })
      );
    }, 100);

    return () => window.clearInterval(timer);
  }, [
    costume.buffs.cookSpeedMult,
    finishDayNow,
    generateCustomer,
    komporLevel,
    maxCustomerSlots,
    paused,
    save.day,
    weather,
    wokCount,
  ]);

  // Keyboard shortcuts 1/2/3 for desktop players
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (paused) return;
      if (e.key === '1' && wokCount >= 1) setActiveWokId(1);
      if (e.key === '2' && wokCount >= 2) setActiveWokId(2);
      if (e.key === '3' && wokCount >= 3) setActiveWokId(3);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, wokCount]);

  const isVirgiPanicking = useMemo(() => {
    const wokDanger = woks.some((w) => w.customerId && (w.doneness >= 97 || w.scorchRisk >= 72));
    const custDanger = customers.some((c) => c.status !== 'picking' && c.patience <= 24);
    return wokDanger || custDanger;
  }, [customers, woks]);

  const assignCustomerToWok = useCallback(
    (customerId: string, preferredWokId?: number) => {
      const cust = customers.find((c) => c.id === customerId);
      if (!cust) return;
      if (cust.status === 'cooking' && cust.assignedWokId) {
        soundEngine.playClick();
        setActiveWokId(cust.assignedWokId);
        return;
      }
      if (cust.status !== 'waiting') return;

      const targetWok =
        (preferredWokId
          ? woks.find((w) => w.id === preferredWokId && !w.customerId)
          : undefined) ??
        woks.find((w) => w.id === activeWokId && !w.customerId) ??
        woks.find((w) => !w.customerId);

      if (!targetWok) {
        soundEngine.playWarning();
        setVirgiLine('Semua tungku penuh! Sajikan dulu atau upgrade tungku di Persiapan Pagi.');
        return;
      }

      soundEngine.playClick();
      setLiveStock((prev) => {
        const copy = { ...prev };
        cust.toppings.forEach((tid) => {
          copy[tid] = Math.max(0, (copy[tid] ?? 0) - 1);
        });
        return copy;
      });

      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId ? { ...c, status: 'cooking', assignedWokId: targetWok.id } : c
        )
      );
      setWoks((prev) =>
        prev.map((w) =>
          w.id === targetWok.id ? { ...createEmptyWok(w.id), customerId } : w
        )
      );
      setActiveWokId(targetWok.id);
      setVirgiLine(`Mangkuk ${cust.name} masuk Tungku #${targetWok.id}! Tumis kencur dulu ya!`);
    },
    [activeWokId, customers, woks]
  );

  const activeWok = useMemo(
    () => woks.find((w) => w.id === activeWokId) ?? woks[0],
    [activeWokId, woks]
  );

  const activeCustomer = activeWok?.customerId
    ? customers.find((c) => c.id === activeWok.customerId) ?? null
    : null;

  const handleAddBumbu = (targetWokId = activeWokId) => {
    const w = woks.find((x) => x.id === targetWokId);
    if (!w || !w.customerId || w.hasBumbu) return;
    soundEngine.playBumbu();
    setStirPulse((p) => p + 1);
    setWoks((prev) =>
      prev.map((item) =>
        item.id === targetWokId ? { ...item, hasBumbu: true, bumbuSizzled: true } : item
      )
    );
  };

  const handleSetBrothAndScoop = (type: BrothType, targetWokId = activeWokId) => {
    const w = woks.find((x) => x.id === targetWokId);
    if (!w || !w.customerId) return;
    soundEngine.playBroth();
    setWoks((prev) =>
      prev.map((item) => {
        if (item.id !== targetWokId) return item;
        const nextScoops = item.brothType === type ? Math.min(2, item.brothScoops + 1) : 1;
        return { ...item, brothType: type, brothScoops: nextScoops };
      })
    );
  };

  const handleAdjustSpice = (delta: number, targetWokId = activeWokId) => {
    const w = woks.find((x) => x.id === targetWokId);
    if (!w || !w.customerId) return;
    const nextSpice = Math.min(5, Math.max(0, w.spiceScoops + delta));
    if (nextSpice === w.spiceScoops) return;
    soundEngine.playSambal(nextSpice);
    setWoks((prev) =>
      prev.map((item) => (item.id === targetWokId ? { ...item, spiceScoops: nextSpice } : item))
    );
  };

  const handleDropTopping = (wokId: number, toppingId: string) => {
    const wok = woks.find((w) => w.id === wokId);
    if (!wok || !wok.customerId || wok.addedToppings.includes(toppingId)) return;
    const cust = customers.find((c) => c.id === wok.customerId);
    if (!cust) return;

    const droppedDef = TOPPING_MAP[toppingId];
    const remainingHarder = cust.toppings.some((tid) => {
      if (tid === toppingId || wok.addedToppings.includes(tid)) return false;
      const otherDef = TOPPING_MAP[tid];
      return otherDef && droppedDef && otherDef.hardnessOrder < droppedDef.hardnessOrder;
    });

    soundEngine.playDropTopping(!remainingHarder);
    setWoks((prev) =>
      prev.map((item) =>
        item.id === wokId
          ? {
              ...item,
              addedToppings: [...item.addedToppings, toppingId],
              orderMistakes: item.orderMistakes + (remainingHarder ? 1 : 0),
            }
          : item
      )
    );
    setActiveWokId(wokId);
  };

  const handleStirWok = (wokId: number) => {
    const wok = woks.find((w) => w.id === wokId);
    if (!wok || !wok.customerId) return;
    soundEngine.playStir();
    setStirPulse((p) => p + 1);
    setStirringWokId(wokId);
    window.setTimeout(() => setStirringWokId((curr) => (curr === wokId ? null : curr)), 280);

    const stirEfficiency = costume.buffs.stirSpeedMult ?? 1;
    setWoks((prev) =>
      prev.map((item) =>
        item.id === wokId
          ? {
              ...item,
              scorchRisk: Math.max(0, item.scorchRisk - 36 * stirEfficiency),
              doneness:
                item.doneness < 82
                  ? Math.min(86, item.doneness + 4.5 * stirEfficiency)
                  : item.doneness,
              lastStirAt: Date.now(),
            }
          : item
      )
    );
    setActiveWokId(wokId);
  };

  const handleChangeHeat = (wokId: number, heat: HeatLevel) => {
    soundEngine.playClick();
    setWoks((prev) => prev.map((item) => (item.id === wokId ? { ...item, heat } : item)));
    setActiveWokId(wokId);
  };

  const handleClearWok = (wokId: number) => {
    const wok = woks.find((w) => w.id === wokId);
    if (!wok || !wok.customerId) return;
    soundEngine.playWarning();
    const custId = wok.customerId;
    setWoks((prev) => prev.map((w) => (w.id === wokId ? createEmptyWok(wokId) : w)));
    setCustomers((prev) =>
      prev.map((c) => (c.id === custId ? { ...c, status: 'waiting', assignedWokId: null } : c))
    );
    setVirgiLine('Wajan dibersihkan! Silakan masak ulang pesanan pelanggan.');
  };

  const handleServeWok = (wokId: number) => {
    const wok = woks.find((w) => w.id === wokId);
    if (!wok || !wok.customerId) return;
    const cust = customers.find((c) => c.id === wok.customerId);
    if (!cust) return;

    let score = 0;
    const issues: string[] = [];

    if (wok.hasBumbu) score += 15;
    else issues.push('lupa bumbu kencur');

    const targetScoops = TEXTURE_INFO[cust.brothTexture].scoops;
    if (wok.brothType === cust.brothType) score += 12;
    else issues.push(`kuah salah (${BROTH_INFO[cust.brothType].shortName})`);

    if (wok.brothScoops === targetScoops) score += 8;
    else issues.push(`tekstur ${TEXTURE_INFO[cust.brothTexture].name}`);

    const spiceDiff = Math.abs(wok.spiceScoops - cust.spiceLevel);
    if (spiceDiff === 0) score += 20;
    else if (spiceDiff === 1) {
      score += 12;
      issues.push('pedas sedikit meleset');
    } else issues.push(`minta pedas Lv ${cust.spiceLevel}`);

    const missingToppings = cust.toppings.filter((t) => !wok.addedToppings.includes(t));
    if (missingToppings.length === 0) score += 14;
    else {
      score += Math.max(0, 14 - missingToppings.length * 5);
      issues.push(`${missingToppings.length} topping belum masuk`);
    }

    if (wok.orderMistakes === 0 && missingToppings.length === 0) score += 6;
    else if (wok.orderMistakes > 0) issues.push('urutan keras→cepat kurang pas');

    if (wok.doneness >= 68 && wok.doneness <= 96 && wok.scorchRisk < 85) score += 25;
    else if (wok.doneness > 112 || wok.scorchRisk >= 95) {
      score += 0;
      issues.push('gosong!');
    } else if (wok.doneness < 55) {
      score += 6;
      issues.push('masih mentah');
    } else {
      score += 15;
      issues.push(wok.doneness > 96 ? 'agak lembek' : 'kurang matang dikit');
    }

    const accuracyPct = Math.min(100, Math.max(0, Math.round(score)));
    const grade: ServeResult['grade'] =
      accuracyPct >= 88
        ? 'SEMPURNA'
        : accuracyPct >= 68
        ? 'ENAK'
        : accuracyPct >= 45
        ? 'CUKUP'
        : 'GAGAL';

    const baseToppingSum = cust.toppings.reduce(
      (sum, tid) => sum + (TOPPING_MAP[tid]?.sellPrice ?? 3500),
      6000
    );
    const qualityMult =
      grade === 'SEMPURNA' ? 1.15 : grade === 'ENAK' ? 1.0 : grade === 'CUKUP' ? 0.72 : 0.25;
    const basePay = Math.round(
      baseToppingSum * priceConfig.priceMult * weatherConfig.revenueBonus * qualityMult
    );

    const nextCombo = grade === 'SEMPURNA' || grade === 'ENAK' ? combo + 1 : 0;
    const comboMult = 1 + Math.min(nextCombo, 6) * 0.08;
    const profile = CUSTOMER_PROFILES[cust.archetype];
    const dekorasiTipMult = 1 + (dekorasiLevel - 1) * 0.14;
    const costumeTipMult = costume.buffs.tipBonusMult ?? 1;
    const rushTipMult = weather === 'rush_teater' ? 1.2 : 1.0;

    const tipPay =
      grade === 'GAGAL'
        ? 0
        : Math.round(
            basePay *
              (grade === 'SEMPURNA' ? 0.26 : grade === 'ENAK' ? 0.12 : 0.04) *
              (cust.patience / 100 + 0.35) *
              profile.tipMult *
              priceConfig.tipMult *
              dekorasiTipMult *
              costumeTipMult *
              rushTipMult *
              comboMult
          );

    const ratingDelta =
      grade === 'SEMPURNA'
        ? cust.isVip
          ? 0.14
          : 0.08
        : grade === 'ENAK'
        ? 0.03
        : grade === 'CUKUP'
        ? -0.04
        : -0.16;

    const quipPool =
      grade === 'SEMPURNA'
        ? VIRGI_QUIPS.perfect
        : grade === 'ENAK'
        ? VIRGI_QUIPS.good
        : VIRGI_QUIPS.fail;
    const pickedQuip = quipPool[Math.floor(Math.random() * quipPool.length)];

    soundEngine.playServe(grade === 'SEMPURNA');

    setDayRevenue((r) => r + basePay);
    setDayTips((t) => t + tipPay);
    setServedCount((s) => s + 1);
    if (grade === 'SEMPURNA') setPerfectCount((p) => p + 1);
    if (cust.isVip) setVipServedCount((v) => v + 1);
    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    setLiveRating((r) => Math.min(5.0, Math.max(1.0, Number((r + ratingDelta).toFixed(2)))));
    setVirgiLine(pickedQuip);

    setQuests((prevQ) =>
      prevQ.map((q) => {
        if (q.type === 'serve_total') return { ...q, progress: q.progress + 1 };
        if (q.type === 'perfect_dishes' && grade === 'SEMPURNA')
          return { ...q, progress: q.progress + 1 };
        if (q.type === 'spicy_orders' && cust.spiceLevel >= 3 && grade !== 'GAGAL')
          return { ...q, progress: q.progress + 1 };
        if (
          q.type === 'order_sequence' &&
          wok.orderMistakes === 0 &&
          missingToppings.length === 0
        )
          return { ...q, progress: q.progress + 1 };
        return q;
      })
    );

    const toast: ServeResult = {
      id: `res_${Date.now()}`,
      customerName: cust.name,
      isVip: cust.isVip,
      grade,
      accuracyPct,
      basePay,
      tipPay,
      totalPay: basePay + tipPay,
      ratingDelta,
      feedbackText:
        issues.length === 0 ? 'Resep, urutan, dan kematangan pas!' : issues.slice(0, 2).join(', '),
      virgiLine: pickedQuip,
    };
    setToasts((prev) => [...prev.slice(-1), toast]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== toast.id));
    }, 2400);

    setWoks((prev) => prev.map((w) => (w.id === wokId ? createEmptyWok(wokId) : w)));
    setCustomers((prev) => prev.filter((c) => c.id !== cust.id));
  };

  const getDonenessMeta = (wok: WokState) => {
    if (!wok.customerId) return { label: 'Tungku Kosong', color: 'text-[#A89F96]', bar: 'bg-[#524A47]' };
    if (wok.doneness > 112) return { label: 'GOSONG!', color: 'text-[#FCA5A5]', bar: 'bg-[#DC2626]' };
    if (wok.doneness >= 97) return { label: 'Lembek — Angkat!', color: 'text-[#FDE047]', bar: 'bg-[#F59E0B]' };
    if (wok.doneness >= 68) return { label: 'MATANG SEMPURNA!', color: 'text-[#86EFAC]', bar: 'bg-[#22C55E]' };
    if (wok.doneness >= 32) return { label: 'Sedang Dimasak', color: 'text-[#FDBA74]', bar: 'bg-[#F97316]' };
    return { label: 'Masih Mentah', color: 'text-[#D6CEC5]', bar: 'bg-[#A8A29E]' };
  };

  const completedQuestCount = quests.filter((q) => q.progress >= q.target).length;

  return (
    <div className="min-h-screen bg-[#1A1617] text-[#FAF8F5] flex flex-col select-none">
      {/* ANDROID GAME COMPACT TOP HUD (Solid dark surface — zero backdrop-blur over WebGL) */}
      <header className="sticky top-0 z-30 bg-[#151213] border-b border-white/10 px-3 sm:px-5 h-14 flex items-center">
        <div className="max-w-[1380px] w-full mx-auto flex items-center justify-between gap-2">
          {/* Left: Day + Clock + Weather */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <span className="font-display font-extrabold text-sm sm:text-base text-white whitespace-nowrap shrink-0">
              H{save.day}
            </span>
            <div className="flex items-center gap-1 font-mono tabular-nums font-bold text-sm text-[#FDE047] whitespace-nowrap shrink-0">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatGameClock(elapsedSec)}</span>
            </div>
            <div className="hidden md:flex items-center gap-1 text-xs text-[#E5DDD5] whitespace-nowrap shrink-0">
              {weather === 'hujan_deras' ? (
                <CloudRain className="w-3.5 h-3.5 text-[#7DD3FC]" />
              ) : weather === 'rush_teater' ? (
                <Sparkles className="w-3.5 h-3.5 text-[#F472B6]" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#FBBF24]" />
              )}
              <span>{weatherConfig.shortLabel}</span>
            </div>
          </div>

          {/* Center: Rupiah + Rating + Combo */}
          <div className="flex items-center gap-2.5 sm:gap-4 font-mono tabular-nums text-xs sm:text-sm">
            <span className="font-bold text-[#86EFAC] whitespace-nowrap shrink-0">
              Rp {(save.rupiah + dayRevenue + dayTips).toLocaleString('id-ID')}
            </span>
            <span className="inline-flex items-center gap-1 text-white whitespace-nowrap shrink-0">
              <Star className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
              <span>{liveRating.toFixed(1)}</span>
            </span>
            {combo >= 2 && (
              <span className="font-bold text-[#FB923C] whitespace-nowrap shrink-0">
                x{combo}
              </span>
            )}
          </div>

          {/* Right: 44px Touch Buttons for Quest, Audio, Pause */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowQuestsSheet(true);
              }}
              className="min-h-[40px] px-2.5 rounded-xl bg-white/10 hover:bg-white/18 active:scale-95 text-xs font-semibold text-[#FDE047] flex items-center gap-1 transition-transform cursor-pointer"
              aria-label="Lihat Misi Harian"
            >
              <ClipboardList className="w-4 h-4" />
              <span className="font-mono">{completedQuestCount}/{quests.length}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/18 active:scale-95 text-[#E5DDD5] flex items-center justify-center transition-transform cursor-pointer"
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPaused((p) => !p);
              }}
              className="min-w-[40px] min-h-[40px] px-3 rounded-xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-95 text-xs font-bold text-white flex items-center justify-center gap-1 transition-transform cursor-pointer"
              aria-label={paused ? 'Lanjut' : 'Jeda'}
            >
              {paused ? <Play className="w-4 h-4 fill-white" /> : <Pause className="w-4 h-4" />}
              <span className="hidden sm:inline">{paused ? 'Lanjut' : 'Jeda'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN ANDROID-COMFORTABLE PLAYFIELD */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-2.5 sm:px-4 py-2.5 flex flex-col gap-2.5">
        {/* SECTION 1: LIVE 3D WARUNG STAGE (3D Virgi + All Live 3D NPCs!) */}
        <section className="relative rounded-2xl overflow-hidden border border-white/12 bg-[#231D1C] h-[215px] sm:h-[260px] lg:h-[290px]">
          <WarungStage3D
            costume={save.equippedCostume}
            customers={customers}
            isPanicking={isVirgiPanicking}
            stirPulse={stirPulse}
            weather={weather}
            dekorasiLevel={dekorasiLevel}
            onClickCustomer={(cid) => assignCustomerToWok(cid)}
          />

          {/* Compact Top-Left 3D Stage Label (Solid rgba — no blur) */}
          <div className="absolute top-2.5 left-2.5 pointer-events-none px-3 py-1 rounded-xl bg-[#161213]/82 border border-white/10 text-[11px] font-medium text-[#FAF8F5]">
            Warung 3D · Virgi ({costume.name}) · {customers.length}/{maxCustomerSlots} Tamu
          </div>

          {/* Unobtrusive Bottom Dialogue Bar inside 3D Viewport */}
          <div className="absolute bottom-2 left-2.5 right-2.5 pointer-events-none flex items-center justify-between gap-2">
            <div
              className={`px-3 py-1.5 rounded-xl text-xs font-medium max-w-2xl truncate border ${
                isVirgiPanicking
                  ? 'bg-[#7F1D1D]/95 border-[#EF4444] text-white'
                  : 'bg-[#161213]/85 border-white/12 text-[#F5EFE8]'
              }`}
            >
              <span className="font-display font-bold text-[#FDE047] mr-1.5">Virgi:</span>
              {isVirgiPanicking
                ? 'Awas wajan mulai berasap atau pelanggan hampir pergi!'
                : virgiLine}
            </div>
          </div>
        </section>

        {/* SECTION 2: HORIZONTAL ANDROID SWIPEABLE ORDER TICKETS */}
        <section className="flex gap-2 overflow-x-auto pb-1 snap-x">
          {customers.length === 0 ? (
            <div className="w-full py-3.5 px-4 rounded-2xl bg-[#25201F] border border-dashed border-white/12 text-center text-xs text-[#C2B8AE]">
              Menunggu pelanggan 3D berikutnya masuk ke meja prasmanan...
            </div>
          ) : (
            customers.map((cust) => {
              const patienceLabel =
                cust.patience > 55 ? 'Sabar' : cust.patience > 25 ? 'Menunggu' : 'Kritis!';
              const patienceBar =
                cust.patience > 55
                  ? 'bg-[#22C55E]'
                  : cust.patience > 25
                  ? 'bg-[#F59E0B]'
                  : 'bg-[#EF4444]';
              const isCooking = cust.status === 'cooking';

              return (
                <div
                  key={cust.id}
                  className={`snap-start shrink-0 w-[265px] sm:w-[290px] rounded-2xl p-3 border flex flex-col justify-between gap-2 transition-colors ${
                    isCooking
                      ? 'bg-[#2D2522] border-[#F59E0B]/60'
                      : cust.isVip
                      ? 'bg-[#342126] border-[#F43F5E]/55'
                      : 'bg-[#25201F] border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-display font-bold text-sm text-white truncate block">
                        {cust.name}
                      </span>
                      <span className="text-[11px] text-[#FDBA74]">
                        {cust.status === 'picking'
                          ? `Memilih prasmanan (${Math.round(cust.pickProgress)}%)`
                          : `${BROTH_INFO[cust.brothType].shortName} · ${TEXTURE_INFO[cust.brothTexture].name} · Lv ${cust.spiceLevel}`}
                      </span>
                    </div>

                    {cust.status === 'waiting' ? (
                      <button
                        type="button"
                        onClick={() => assignCustomerToWok(cust.id)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-95 text-xs font-bold text-white transition-transform whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Masak!
                      </button>
                    ) : isCooking ? (
                      <button
                        type="button"
                        onClick={() => cust.assignedWokId && setActiveWokId(cust.assignedWokId)}
                        className="min-h-[40px] px-3 rounded-xl bg-[#F59E0B]/25 text-[#FDE047] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Tungku #{cust.assignedWokId}
                      </button>
                    ) : (
                      <span className="text-[11px] font-mono text-[#D6CEC5] shrink-0">Ambil...</span>
                    )}
                  </div>

                  {cust.status !== 'picking' && (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {cust.toppings.map((tid) => (
                          <span
                            key={tid}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-white/8 text-[11px] text-[#F2EAE2]"
                          >
                            <ToppingSprite id={tid} size={14} />
                            <span>{TOPPING_MAP[tid]?.shortName}</span>
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-0.5">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-150 ${patienceBar}`}
                            style={{ width: `${Math.max(0, cust.patience)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-medium text-[#C8BFB6] whitespace-nowrap">
                          {patienceLabel}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </section>

        {/* SECTION 3: ANDROID THUMB-ZONE KITCHEN DECK */}
        <section className="flex-1 rounded-2xl bg-[#241F1E] border border-white/10 p-3 sm:p-4 flex flex-col gap-3">
          {/* Wok Selector Tabs (Always crisp & touch-friendly for 1–3 Tungku) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {woks.map((w) => {
                const cust = w.customerId
                  ? customers.find((c) => c.id === w.customerId)
                  : null;
                const active = w.id === activeWokId;
                const danger = w.customerId && (w.doneness >= 97 || w.scorchRisk >= 72);
                const ready = w.customerId && w.doneness >= 68 && w.doneness <= 96;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveWokId(w.id);
                    }}
                    className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F59E0B] text-[#1C1917]'
                        : danger
                        ? 'bg-[#7F1D1D] text-white'
                        : ready
                        ? 'bg-[#15803D] text-white'
                        : 'bg-white/10 text-[#E5DDD5] hover:bg-white/15'
                    }`}
                  >
                    <span>Tungku #{w.id}</span>
                    {cust && (
                      <span className="opacity-85 font-medium truncate max-w-[90px]">
                        · {cust.name.split(' ')[0]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeWok?.customerId && (
              <button
                type="button"
                onClick={() => handleClearWok(activeWok.id)}
                className="min-h-[40px] px-3 rounded-xl bg-white/8 hover:bg-[#DC2626]/30 text-xs font-semibold text-[#D6CEC5] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Buang</span>
              </button>
            )}
          </div>

          {/* 2-Column Responsive Kitchen Deck: Left = Bumbu/Kuah/Sambal/Toppings, Right = Live Wok & Big Action Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch flex-1">
            {/* LEFT: Tactile Ingredient & Seasoning Pad (48px+ Android buttons!) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3">
              {/* Target Order Banner */}
              <div className="rounded-xl bg-black/25 border border-white/8 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                {activeCustomer ? (
                  <>
                    <span className="font-semibold text-white">
                      Pesanan {activeCustomer.name}:
                    </span>
                    <span className="text-[#FDE047] font-semibold">
                      {BROTH_INFO[activeCustomer.brothType].shortName} ·{' '}
                      {TEXTURE_INFO[activeCustomer.brothTexture].name} (
                      {TEXTURE_INFO[activeCustomer.brothTexture].scoops}x) · Pedas Lv{' '}
                      {activeCustomer.spiceLevel}
                    </span>
                  </>
                ) : (
                  <span className="text-[#B8AFA6]">
                    Pilih pelanggan di atas lalu ketuk &ldquo;Masak!&rdquo; untuk mengisi Tungku #{activeWokId}.
                  </span>
                )}
              </div>

              {/* Step 1 + Step 3 Row: Bumbu Kencur & Sambal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!activeWok?.customerId || activeWok.hasBumbu}
                  onClick={() => handleAddBumbu(activeWokId)}
                  className={`min-h-[54px] px-4 rounded-2xl text-sm font-bold flex items-center justify-between transition-all active:scale-[0.98] ${
                    !activeWok?.customerId
                      ? 'bg-white/6 text-white/30 cursor-not-allowed'
                      : activeWok.hasBumbu
                      ? 'bg-[#15803D]/25 border border-[#22C55E]/40 text-[#86EFAC] cursor-default'
                      : 'bg-[#E89D1E] hover:bg-[#D97706] text-[#1C1917] cursor-pointer shadow-sm'
                  }`}
                >
                  <span>1. {activeWok?.hasBumbu ? 'Kencur Wangi ✓' : 'Tumis Kencur'}</span>
                  <span className="text-xs font-mono opacity-85">
                    {activeWok?.hasBumbu ? 'OK' : '+Bumbu'}
                  </span>
                </button>

                {/* Sambal Touch Stepper */}
                <div className="min-h-[54px] rounded-2xl bg-black/30 border border-white/10 px-2 py-1.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!activeWok?.customerId || activeWok.spiceScoops <= 0}
                    onClick={() => handleAdjustSpice(-1, activeWokId)}
                    className="w-11 h-11 rounded-xl bg-white/12 hover:bg-white/20 active:scale-95 disabled:opacity-30 font-mono font-bold text-lg text-white cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Kurangi sambal"
                  >
                    −
                  </button>
                  <div className="text-center">
                    <div className="text-xs font-bold text-white font-mono tabular-nums">
                      Sambal Lv {activeWok?.spiceScoops ?? 0}
                    </div>
                    <div className="flex items-center justify-center gap-0.5 mt-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((lv) => (
                        <Flame
                          key={lv}
                          className={`w-3 h-3 ${
                            (activeWok?.spiceScoops ?? 0) >= lv
                              ? 'text-[#EF4444] fill-[#EF4444]'
                              : 'text-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!activeWok?.customerId || activeWok.spiceScoops >= 5}
                    onClick={() => handleAdjustSpice(1, activeWokId)}
                    className="h-11 px-3.5 rounded-xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-95 disabled:opacity-30 text-xs font-bold text-white cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    +1 Pedas
                  </button>
                </div>
              </div>

              {/* Step 2: Kuah Buttons (Big 48px+ 3-Column Touch Pad) */}
              <div className="grid grid-cols-3 gap-2">
                {(['original', 'jeletot', 'creamy'] as BrothType[]).map((bType) => {
                  const info = BROTH_INFO[bType];
                  const selected = activeWok?.brothType === bType;
                  return (
                    <button
                      key={bType}
                      type="button"
                      disabled={!activeWok?.customerId}
                      onClick={() => handleSetBrothAndScoop(bType, activeWokId)}
                      className={`min-h-[54px] px-3 py-2 rounded-2xl border text-left transition-all active:scale-95 ${
                        !activeWok?.customerId
                          ? 'bg-white/5 border-white/5 text-white/30 cursor-not-allowed'
                          : selected
                          ? 'bg-white/16 border-[#FDE047] text-white cursor-pointer'
                          : 'bg-black/25 border-white/10 hover:bg-white/10 text-[#E5DDD5] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: info.color }}
                        />
                        <span className="font-mono text-xs font-bold text-[#FDE047]">
                          {selected ? `${activeWok.brothScoops}x` : '+Kuah'}
                        </span>
                      </div>
                      <div className="text-xs font-bold mt-1 truncate">{info.shortName}</div>
                    </button>
                  );
                })}
              </div>

              {/* Step 4: Prasmanan Toppings Pad (Large Touchable Tiles) */}
              <div className="rounded-2xl bg-black/25 border border-white/8 p-2.5">
                <div className="flex items-center justify-between text-[11px] text-[#C8BFB6] mb-2">
                  <span className="font-semibold text-[#FAF8F5]">
                    Topping Mangkuk (Urutan: 1 Keras → 2 Sedang → 3 Cepat)
                  </span>
                  {activeCustomer && (
                    <span className="font-mono text-[#86EFAC]">
                      {activeWok.addedToppings.length}/{activeCustomer.toppings.length}
                    </span>
                  )}
                </div>

                {activeCustomer ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {activeCustomer.toppings.map((tid) => {
                      const def = TOPPING_MAP[tid];
                      const added = activeWok.addedToppings.includes(tid);
                      return (
                        <button
                          key={tid}
                          type="button"
                          disabled={added}
                          onClick={() => handleDropTopping(activeWok.id, tid)}
                          className={`min-h-[46px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-bold transition-all active:scale-95 ${
                            added
                              ? 'bg-[#15803D]/20 border-[#22C55E]/35 text-[#86EFAC] line-through cursor-default'
                              : 'bg-[#352E2C] hover:bg-[#443B38] border-white/15 text-white cursor-pointer'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <ToppingSprite id={tid} size={20} />
                            <span className="truncate">{def?.shortName}</span>
                          </span>
                          <span className="font-mono text-[11px] text-[#FDE047] shrink-0">
                            {added ? '✓' : `#${def?.hardnessOrder}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#9A9088] py-3 text-center">
                    Topping pilihan pelanggan akan muncul di sini
                  </p>
                )}
              </div>
            </div>

            {/* RIGHT: Animated Wok + Doneness Gauge + Giant Android Thumb Controls */}
            <div className="lg:col-span-5 rounded-2xl bg-[#1D1818] border border-white/10 p-3.5 flex flex-col justify-between gap-2.5">
              <WokVisual
                hasBumbu={activeWok.hasBumbu}
                brothType={activeWok.brothType}
                brothScoops={activeWok.brothScoops}
                spiceScoops={activeWok.spiceScoops}
                addedToppings={activeWok.addedToppings}
                heat={activeWok.heat}
                doneness={activeWok.doneness}
                scorchRisk={activeWok.scorchRisk}
                stirring={stirringWokId === activeWok.id}
                isEmpty={!activeWok.customerId}
              />

              {/* Doneness & Scorch Bar */}
              {(() => {
                const meta = getDonenessMeta(activeWok);
                return (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-bold ${meta.color}`}>{meta.label}</span>
                      <span className="font-mono tabular-nums text-[#C8BFB6]">
                        {activeWok.customerId
                          ? `${Math.min(100, Math.round(activeWok.doneness))}%`
                          : '—'}
                      </span>
                    </div>
                    <div className="relative h-3 w-full bg-black/50 rounded-full overflow-hidden border border-white/10">
                      <div
                        className="absolute top-0 bottom-0 bg-[#22C55E]/30 border-x border-[#4ADE80]/70"
                        style={{ left: '52%', width: '22%' }}
                      />
                      <div
                        className={`h-full transition-all duration-100 ${meta.bar}`}
                        style={{ width: `${Math.min(100, (activeWok.doneness / 130) * 100)}%` }}
                      />
                    </div>
                    {activeWok.customerId && activeWok.scorchRisk >= 45 && (
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#FCA5A5]">
                        <span>{activeWok.scorchRisk >= 72 ? 'Awas gosong! Aduk sekarang!' : 'Mulai panas — aduk'}</span>
                        <span className="font-mono tabular-nums">{Math.round(activeWok.scorchRisk)}%</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Heat Switcher (44px Android segmented control) */}
              <div className="grid grid-cols-3 gap-1.5 bg-black/35 p-1 rounded-xl">
                {(
                  [
                    ['low', 'Api Kecil'],
                    ['medium', 'Sedang'],
                    ['high', 'Api Besar'],
                  ] as [HeatLevel, string][]
                ).map(([lvl, label]) => (
                  <button
                    key={lvl}
                    type="button"
                    disabled={!activeWok.customerId}
                    onClick={() => handleChangeHeat(activeWok.id, lvl)}
                    className={`min-h-[40px] rounded-lg text-xs font-bold transition-all active:scale-95 ${
                      activeWok.heat === lvl && activeWok.customerId
                        ? lvl === 'high'
                          ? 'bg-[#DC2626] text-white'
                          : lvl === 'medium'
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-[#CA8A04] text-[#1C1917]'
                        : 'text-[#A89F96] hover:text-white disabled:opacity-35'
                    } cursor-pointer disabled:cursor-not-allowed`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Dual Giant Android Thumb CTAs: ADUK & SAJIKAN */}
              <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                <button
                  type="button"
                  disabled={!activeWok.customerId}
                  onClick={() => handleStirWok(activeWok.id)}
                  className={`min-h-[54px] rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all active:scale-95 ${
                    !activeWok.customerId
                      ? 'bg-white/6 text-white/30 cursor-not-allowed'
                      : activeWok.scorchRisk >= 60
                      ? 'bg-[#F59E0B] hover:bg-[#D97706] text-[#1C1917] cursor-pointer'
                      : 'bg-white/14 hover:bg-white/22 text-white cursor-pointer'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>ADUK</span>
                </button>

                <button
                  type="button"
                  disabled={!activeWok.customerId}
                  onClick={() => handleServeWok(activeWok.id)}
                  className={`min-h-[54px] rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all active:scale-95 ${
                    !activeWok.customerId
                      ? 'bg-white/6 text-white/30 cursor-not-allowed'
                      : activeWok.doneness >= 68 && activeWok.doneness <= 96
                      ? 'bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg shadow-[#16A34A]/30 cursor-pointer'
                      : 'bg-[#D93829] hover:bg-[#B91C1C] text-white cursor-pointer'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>SAJIKAN</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Score Result Toast (Top-right floating, crisp solid surface) */}
      <div className="fixed top-16 right-3 z-40 flex flex-col gap-2 pointer-events-none max-w-xs w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-pop-toast rounded-2xl bg-[#161314]/95 border border-white/15 p-3 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-display font-bold text-sm ${
                  t.grade === 'SEMPURNA'
                    ? 'text-[#86EFAC]'
                    : t.grade === 'ENAK'
                    ? 'text-[#FDE047]'
                    : t.grade === 'CUKUP'
                    ? 'text-[#FDBA74]'
                    : 'text-[#FCA5A5]'
                }`}
              >
                {t.grade} · {t.accuracyPct}%
              </span>
              <span className="font-mono tabular-nums font-bold text-sm text-[#86EFAC]">
                +Rp {t.totalPay.toLocaleString('id-ID')}
              </span>
            </div>
            <p className="text-xs text-[#E5DDD5] mt-0.5">
              {t.customerName}
              {t.tipPay > 0 ? ` · Tip +Rp ${t.tipPay.toLocaleString('id-ID')}` : ''}
            </p>
            <p className="text-[11px] text-[#B8AFA6] mt-0.5">{t.feedbackText}</p>
          </div>
        ))}
      </div>

      {/* Android Bottom Sheet: Daily Quests */}
      {showQuestsSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowQuestsSheet(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF8F5] text-[#231F20] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#D6CEC5] rounded-full mx-auto mb-3 sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl">Misi Hari ke-{save.day}</h2>
              <button
                type="button"
                onClick={() => setShowQuestsSheet(false)}
                className="w-10 h-10 rounded-xl hover:bg-[#EFEAE2] flex items-center justify-center cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#EAE2D9]">
              {quests.map((q) => {
                const done = q.progress >= q.target;
                return (
                  <div key={q.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className={`text-sm font-semibold ${done ? 'text-[#15803D] line-through' : ''}`}>
                        {q.title}
                      </p>
                      <p className="text-xs text-[#6E645C] mt-0.5">Hadiah +{q.rewardLightsticks} ★ Lightstick</p>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#B45309]">
                      {Math.min(q.progress, q.target)}/{q.target}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {paused && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#FAF8F5] text-[#231F20] p-6 shadow-2xl">
            <div className="w-10 h-1.5 bg-[#D6CEC5] rounded-full mx-auto mb-3 sm:hidden" />
            <h2 className="font-display font-bold text-2xl">Warung Dijeda</h2>
            <p className="text-sm text-[#57504A] mt-1">
              Hari ke-{save.day} · Jam {formatGameClock(elapsedSec)} · {servedCount} mangkuk tersaji
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPaused(false);
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-[0.98] text-white font-bold text-sm transition-transform cursor-pointer"
              >
                Lanjutkan Masak
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  finishDayNow();
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#EDE7DF] hover:bg-[#E2D9CE] active:scale-[0.98] text-[#231F20] font-bold text-sm transition-transform cursor-pointer"
              >
                Tutup Warung Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
