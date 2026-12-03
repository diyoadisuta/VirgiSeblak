import React from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Star } from 'lucide-react';
import { formatRupiah, THEATER_CUTSCENES, WEATHER_INFO } from '../data/gameData';
import { DaySummaryData, SaveData } from '../types/game';
import { soundEngine } from '../utils/sound';
import { CharacterShowcase3D } from './CharacterShowcase3D';

interface SummaryPhaseProps {
  save: SaveData;
  summary: DaySummaryData;
  onNextDay: () => void;
}

export const SummaryPhase: React.FC<SummaryPhaseProps> = ({ save, summary, onNextDay }) => {
  const cutscene = THEATER_CUTSCENES[(summary.day - 1) % THEATER_CUTSCENES.length];
  const ratingDiff = summary.ratingEnd - summary.ratingStart;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#231F20] flex flex-col justify-center px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-[1080px] w-full mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E1D8] pb-4">
          <div>
            <p className="text-xs font-medium text-[#7A6F66]">
              Tutup Warung · 16:00 WIB · {WEATHER_INFO[summary.weather].label}
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              Rekap Hari ke-{summary.day}
            </h1>
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums text-sm">
            <span className="font-bold text-[#15803D]">{formatRupiah(save.rupiah)}</span>
            <span className="text-[#D5CCC2]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#B45309]">
              <Sparkles className="w-4 h-4" />
              {save.lightsticks} ★
            </span>
          </div>
        </div>

        {/* Main 2-Column Recap + 3D Celebration Cutscene */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Financial & Quality Recap */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8E1D8] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <h2 className="font-display font-bold text-lg text-[#231F20]">Laporan Pendapatan</h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C534C]">Penjualan Seblak ({summary.servedCount} mangkuk)</span>
                  <span className="font-mono tabular-nums font-semibold">
                    +{formatRupiah(summary.revenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C534C]">Tips Pelanggan &amp; Combo</span>
                  <span className="font-mono tabular-nums font-semibold text-[#15803D]">
                    +{formatRupiah(summary.tips)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C534C]">Belanja Stok Pagi</span>
                  <span className="font-mono tabular-nums font-semibold text-[#B91C1C]">
                    -{formatRupiah(summary.stockSpent)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#EFEAE2] flex items-center justify-between text-base">
                  <span className="font-display font-bold">Laba Bersih</span>
                  <span
                    className={`font-mono tabular-nums font-bold ${
                      summary.netProfit >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'
                    }`}
                  >
                    {summary.netProfit >= 0 ? '+' : ''}
                    {formatRupiah(summary.netProfit)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-[#EFEAE2]">
                <div>
                  <p className="text-xs text-[#7A6F66]">Sempurna</p>
                  <p className="font-mono tabular-nums font-bold text-xl text-[#15803D] mt-0.5">
                    {summary.perfectCount}/{summary.servedCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6F66]">Max Combo</p>
                  <p className="font-mono tabular-nums font-bold text-xl text-[#D97706] mt-0.5">
                    x{summary.maxCombo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6F66]">VIP Dilayani</p>
                  <p className="font-mono tabular-nums font-bold text-xl mt-0.5">
                    {summary.vipServedCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6F66]">Rating</p>
                  <p className="font-mono tabular-nums font-bold text-xl mt-0.5 inline-flex items-center gap-1">
                    <Star className="w-4 h-4 text-[#D97706] fill-[#FACC15]" />
                    <span>{summary.ratingEnd.toFixed(1)}</span>
                    <span
                      className={`text-xs ${ratingDiff >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'}`}
                    >
                      ({ratingDiff >= 0 ? '+' : ''}
                      {ratingDiff.toFixed(1)})
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF4EC] border border-[#EFE5D8] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm">Hadiah Lightstick (★)</span>
                <span className="font-mono tabular-nums font-bold text-base text-[#B45309]">
                  +{summary.lightsticksEarned} ★
                </span>
              </div>
              {summary.questsCompleted.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs text-[#57504A]">
                  {summary.questsCompleted.map((q) => (
                    <li key={q.id} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                      <span>
                        {q.title} (+{q.rewardLightsticks} ★)
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#6E645C] mt-1">
                  Bonus rating warung (+{summary.lightsticksEarned} ★). Selesaikan misi besok untuk
                  hadiah Lightstick lebih banyak!
                </p>
              )}
            </div>
          </div>

          {/* Right: 3D Virgi Celebration Cutscene */}
          <div className="lg:col-span-5 bg-[#231F20] text-[#FAF8F5] rounded-3xl overflow-hidden flex flex-col justify-between">
            <div className="h-[220px] sm:h-[240px] w-full bg-[#2E2524]">
              <CharacterShowcase3D
                costume={save.equippedCostume}
                mode="celebration"
                bgColor="#2E2524"
              />
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#FDE047]">Cutscene Sore · Menuju Teater</p>
                <h2 className="font-display font-bold text-xl mt-1 leading-tight">
                  {cutscene.title}
                </h2>
                <p className="text-sm text-[#EFE7DF] mt-2 leading-relaxed">{cutscene.dialogue}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/12">
                <p className="text-xs text-[#C8BFB6]">{cutscene.note}</p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNextDay();
                  }}
                  className="w-full min-h-[52px] px-5 rounded-2xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Lanjut ke Hari ke-{summary.day + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
