import React, { useState } from 'react';
import { Flame, Play, RotateCcw, Sparkles, Star, UtensilsCrossed, Volume2, VolumeX } from 'lucide-react';
import { COSTUMES, formatRupiah } from '../data/gameData';
import { SaveData } from '../types/game';
import { soundEngine } from '../utils/sound';
import { CharacterShowcase3D } from './CharacterShowcase3D';

interface TitleScreenProps {
  save: SaveData;
  hasExistingSave: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onStartPrep: () => void;
  onResetSave: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  save,
  hasExistingSave,
  muted,
  onToggleMute,
  onStartPrep,
  onResetSave,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const activeCostume = COSTUMES.find((c) => c.id === save.equippedCostume) ?? COSTUMES[0];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#231F20] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="w-full border-b border-[#E8E1D8] bg-[#FAF8F5] sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#231F20] whitespace-nowrap shrink-0">
            Virgi&rsquo;s Seblak Rush
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#645B54]">
            <a href="#cara-main" className="hover:text-[#231F20] transition-colors whitespace-nowrap shrink-0">
              Cara Main
            </a>
            <a href="#fitur-warung" className="hover:text-[#231F20] transition-colors whitespace-nowrap shrink-0">
              Menu &amp; Kostum
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              className="min-w-[44px] min-h-[44px] rounded-xl text-[#5C534C] hover:bg-[#EFEAE2] flex items-center justify-center transition-colors cursor-pointer"
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartPrep();
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-95 text-white text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasExistingSave ? `Hari ${save.day}` : 'Main'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 flex flex-col gap-10">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          {/* Interactive 3D Character Squad Showcase (Top on Mobile like Android Game Splash, Right on Desktop) */}
          <div className="lg:col-span-6 lg:order-2 relative rounded-3xl overflow-hidden border border-[#E5DDD3] bg-[#F7EBDC] h-[300px] sm:h-[380px] lg:h-auto lg:min-h-[440px]">
            <CharacterShowcase3D costume={save.equippedCostume} mode="hero_squad" bgColor="#F7EBDC" />
            <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex items-center justify-between gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-[#231F20]/85 text-[#FAF8F5] text-xs font-medium">
                Virgi &amp; Pelanggan 3D · Geser untuk putar 360°
              </div>
              <span className="px-2.5 py-1.5 rounded-xl bg-white/90 text-[#231F20] text-[11px] font-bold">
                {activeCostume.name}
              </span>
            </div>
          </div>

          {/* Left Narrative & Large Android Thumb CTAs */}
          <div className="lg:col-span-6 lg:order-1 flex flex-col justify-between gap-6 py-1">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#7A6F66]">
                Seblak Prasmanan 3D · Side Hustle Virgi · Kontrol Sentuh &amp; Desktop
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#231F20] leading-[1.08] mt-2.5 max-w-xl">
                Racik seblak kencur sebelum jadwal latihan teater!
              </h1>
              <p className="text-sm sm:text-base text-[#57504A] leading-relaxed mt-3.5 max-w-lg">
                Bantu Virgi versi 3D melayani pelanggan &amp; VirGengs 3D di warung Seblak Prasmanan
                dari pukul 10.00 hingga 16.00. Atur urutan topping keras ke cepat, takar sambal
                level 0–5, aduk wajan tepat waktu, dan koleksi 4 kostum 3D spesial.
              </p>

              {/* Big Android-Friendly CTA Stack */}
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onStartPrep();
                  }}
                  className="min-h-[54px] px-7 rounded-2xl bg-[#D93829] hover:bg-[#B91C1C] active:scale-[0.98] text-white font-bold text-base shadow-md shadow-[#D93829]/20 flex items-center justify-center gap-2.5 transition-all whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>
                    {hasExistingSave ? `Lanjutkan Hari ke-${save.day}` : 'Buka Warung Hari ke-1'}
                  </span>
                </button>

                {hasExistingSave && !confirmReset && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setConfirmReset(true);
                    }}
                    className="min-h-[54px] px-5 rounded-2xl bg-[#EFEAE2] hover:bg-[#E5DDD2] active:scale-[0.98] text-[#3F3833] font-bold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Mulai Ulang</span>
                  </button>
                )}

                {confirmReset && (
                  <div className="flex items-center justify-between gap-2 bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 rounded-2xl text-xs">
                    <span className="font-semibold text-[#991B1B]">Reset progres?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playWarning();
                          onResetSave();
                          setConfirmReset(false);
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-[#DC2626] text-white font-bold cursor-pointer"
                      >
                        Ya, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[36px] px-3 rounded-xl bg-white text-[#57504A] font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-5 border-t border-[#E8E1D8] text-sm text-[#5C534C]">
              <p className="font-display font-bold text-[#231F20]">
                Virgi · {activeCostume.name}
              </p>
              <p className="mt-0.5 leading-snug">
                &ldquo;Ayo bantu aku layani pelanggan 3D &amp; VirGengs sebelum lari latihan jam 4
                sore!&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* 4-Column Metrics / Highlights Strip */}
        <section
          id="fitur-warung"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 py-5 border-y border-[#E8E1D8]"
        >
          {hasExistingSave ? (
            <>
              <div>
                <p className="text-xs text-[#7A6F66]">Progres Warung</p>
                <p className="font-mono tabular-nums font-bold text-2xl text-[#231F20] mt-1">
                  Hari {save.day}
                </p>
                <p className="text-xs text-[#5C534C] mt-0.5">
                  {save.upgrades.wajan} Tungku Wajan aktif
                </p>
              </div>
              <div>
                <p className="text-xs text-[#7A6F66]">Kas &amp; Lightstick</p>
                <p className="font-mono tabular-nums font-bold text-2xl text-[#15803D] mt-1">
                  {formatRupiah(save.rupiah)}
                </p>
                <p className="text-xs text-[#5C534C] mt-0.5 font-mono tabular-nums">
                  {save.lightsticks} ★ Lightstick
                </p>
              </div>
              <div>
                <p className="text-xs text-[#7A6F66]">Rating Warung</p>
                <p className="font-mono tabular-nums font-bold text-2xl text-[#D97706] mt-1">
                  {save.rating.toFixed(1)} / 5.0
                </p>
                <p className="text-xs text-[#5C534C] mt-0.5 font-mono tabular-nums">
                  {save.totalBowlsServed} mangkuk tersaji
                </p>
              </div>
              <div>
                <p className="text-xs text-[#7A6F66]">Rekor Pendapatan</p>
                <p className="font-mono tabular-nums font-bold text-2xl text-[#231F20] mt-1">
                  {formatRupiah(save.bestDayRevenue)}
                </p>
                <p className="text-xs text-[#5C534C] mt-0.5">
                  {save.unlockedCostumes.length}/{COSTUMES.length} kostum 3D terbuka
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs text-[#7A6F66]">Karakter 3D Penuh</p>
                <p className="font-display font-bold text-2xl text-[#231F20] mt-1">Virgi + 6 NPC</p>
                <p className="text-xs text-[#5C534C] mt-0.5">
                  VirGengs lightstick, Food Vlogger, Member &amp; warga
                </p>
              </div>
              <div>
                <p className="text-xs text-[#7A6F66]">Prasmanan Lokal</p>
                <p className="font-display font-bold text-2xl text-[#231F20] mt-1">16 Topping</p>
                <p className="text-xs text-[#5C534C] mt-0.5">
                  Ceker, boci, tulang rangu, dumpling keju, enoki
                </p>
              </div>
              <div>
                <p className="text-xs text-[#7A6F66]">Kostum 3D Setlist</p>
                <p className="font-display font-bold text-2xl text-[#231F20] mt-1">4 Outfit Buff</p>
                <p className="text-xs text-[#5C534C] mt-0.5">
                  Apron, Seragam Sekolah, Ramune &amp; Kira-kira Girls
                </p>
              </div>
              <div>
                <p className="text-xs text-[#7A6F66]">UI Nyaman Android</p>
                <p className="font-display font-bold text-2xl text-[#231F20] mt-1">Thumb-Zone</p>
                <p className="text-xs text-[#5C534C] mt-0.5">
                  Tombol besar 48px+, ketuk cepat tanpa ribet
                </p>
              </div>
            </>
          )}
        </section>

        {/* How to Play */}
        <section id="cara-main" className="pb-6">
          <h2 className="font-display font-bold text-2xl text-[#231F20]">
            Alur Memasak di Warung Virgi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-white rounded-2xl p-5 border border-[#E8E1D8]">
              <div className="flex items-center gap-2 text-[#D93829] font-display font-bold text-base">
                <UtensilsCrossed className="w-4 h-4" />
                <span>01. Ketuk Pelanggan 3D</span>
              </div>
              <p className="text-sm text-[#57504A] mt-2 leading-relaxed">
                Pelanggan 3D memilih 3–5 topping di etalase prasmanan. Ketuk langsung karakter 3D
                atau tombol Masak pada kartu pesanan.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E8E1D8]">
              <div className="flex items-center gap-2 text-[#D97706] font-display font-bold text-base">
                <Flame className="w-4 h-4" />
                <span>02. Tumis, Urutkan &amp; Aduk</span>
              </div>
              <p className="text-sm text-[#57504A] mt-2 leading-relaxed">
                Tumis bumbu kencur, pilih kuah &amp; sambal, masukkan bahan #1 Keras lebih dulu dari
                #3 Cepat, lalu ketuk ADUK agar tidak gosong.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E8E1D8]">
              <div className="flex items-center gap-2 text-[#15803D] font-display font-bold text-base">
                <Sparkles className="w-4 h-4" />
                <span>03. Sajikan &amp; Upgrade</span>
              </div>
              <p className="text-sm text-[#57504A] mt-2 leading-relaxed">
                Ketuk SAJIKAN saat indikator di zona hijau untuk rating Sempurna. Buka hingga 3
                tungku wajan dan koleksi semua kostum 3D Virgi!
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E8E1D8] py-4 px-5 text-center text-xs text-[#7A6F66]">
        <span className="inline-flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-[#D97706]" />
          <span>Virgi&rsquo;s Seblak Rush 3D · Progres tersimpan otomatis</span>
        </span>
      </footer>
    </div>
  );
};
