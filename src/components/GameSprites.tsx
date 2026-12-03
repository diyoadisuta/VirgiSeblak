import React from 'react';
import { BROTH_INFO, TOPPING_MAP } from '../data/gameData';
import { BrothType, CustomerArchetype, HeatLevel } from '../types/game';

/** Crisp bespoke 2D SVG icons for all 16 Seblak Prasmanan toppings */
export const ToppingSprite: React.FC<{ id: string; size?: number; className?: string }> = ({
  id,
  size = 28,
  className = '',
}) => {
  switch (id) {
    case 'kerupuk_oren':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M8 22 C6 14, 14 7, 22 10 C30 13, 30 24, 22 27 C15 29, 10 26, 8 22 Z"
            fill="#FB923C"
            stroke="#9A3412"
            strokeWidth="2.2"
          />
          <path
            d="M12 19 C13 14, 20 13, 23 17 C24 21, 18 24, 14 22"
            fill="none"
            stroke="#FED7AA"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ceker':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M11 28 L17 18 L12 9 M17 18 L19 7 M17 18 L25 11 M17 18 L26 19"
            fill="none"
            stroke="#92400E"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 28 L17 18 L12 9 M17 18 L19 7 M17 18 L25 11 M17 18 L26 19"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bakso_aci':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="14" cy="21" r="7.5" fill="#E7D7C1" stroke="#78350F" strokeWidth="2" />
          <circle cx="23" cy="15" r="7" fill="#F3E5D0" stroke="#78350F" strokeWidth="2" />
          <circle cx="12" cy="19" r="1.4" fill="#92400E" />
          <circle cx="25" cy="14" r="1.4" fill="#92400E" />
          <circle cx="21" cy="17" r="1.2" fill="#B45309" />
        </svg>
      );
    case 'sosis':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse
            cx="18"
            cy="18"
            rx="11"
            ry="6.5"
            transform="rotate(-25 18 18)"
            fill="#EF4444"
            stroke="#7F1D1D"
            strokeWidth="2.2"
          />
          <path d="M13 15 L15 21 M19 13 L21 19" stroke="#FECACA" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'mie_kuning':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M7 13 Q12 8 17 13 T28 13 M7 19 Q12 14 17 19 T28 19 M8 25 Q13 20 18 25 T28 25"
            fill="none"
            stroke="#854D0E"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <path
            d="M7 13 Q12 8 17 13 T28 13 M7 19 Q12 14 17 19 T28 19 M8 25 Q13 20 18 25 T28 25"
            fill="none"
            stroke="#FACC15"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sawi':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M11 27 C8 19, 13 8, 22 8 C29 8, 29 19, 21 25 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="2"
          />
          <path d="M11 27 Q18 20 23 12" fill="none" stroke="#DCFCE7" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'dumpling_keju':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M9 24 C8 16, 13 13, 18 11 C23 13, 28 16, 27 24 C27 28, 9 28, 9 24 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2"
          />
          <path d="M14 11 L18 7 L22 11" fill="#FDE68A" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="18" cy="21" r="3.5" fill="#FACC15" />
        </svg>
      );
    case 'chikuwa':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect
            x="8"
            y="12"
            width="20"
            height="12"
            rx="5"
            transform="rotate(-18 18 18)"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2"
          />
          <ellipse cx="26" cy="15" rx="3.5" ry="5" transform="rotate(-18 26 15)" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="26" cy="15" r="1.6" fill="#451A03" />
        </svg>
      );
    case 'enoki':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M14 28 L12 13 M18 28 L18 10 M22 28 L24 14" stroke="#78716C" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 28 L12 13 M18 28 L18 10 M22 28 L24 14" stroke="#FAF5F0" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="3" fill="#FAF5F0" stroke="#78716C" strokeWidth="1.6" />
          <circle cx="18" cy="9.5" r="3.2" fill="#FAF5F0" stroke="#78716C" strokeWidth="1.6" />
          <circle cx="24" cy="13" r="2.8" fill="#FAF5F0" stroke="#78716C" strokeWidth="1.6" />
        </svg>
      );
    case 'tulang_rangu':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M11 22 C8 22, 8 16, 12 16 L24 16 C28 16, 28 22, 25 22 C27 25, 23 27, 21 24 L15 24 C13 27, 9 25, 11 22 Z"
            fill="#FDE8E8"
            stroke="#991B1B"
            strokeWidth="2"
          />
          <circle cx="18" cy="19" r="2.5" fill="#DC2626" opacity="0.7" />
        </svg>
      );
    case 'batagor':
    case 'cuanki_lidah':
    case 'siomay_kering':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M7 22 L14 10 L29 14 L24 27 Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M13 17 L23 19 M12 22 L20 23" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'telur_puyuh':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse cx="18" cy="18" rx="9" ry="11" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <circle cx="15" cy="14" r="1.7" fill="#64748B" />
          <circle cx="21" cy="19" r="2.1" fill="#475569" />
          <circle cx="16" cy="23" r="1.4" fill="#64748B" />
        </svg>
      );
    case 'odeng':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M9 28 L27 8"
            stroke="#78350F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M11 23 Q15 15 19 20 T25 12"
            fill="none"
            stroke="#92400E"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M11 23 Q15 15 19 20 T25 12"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </svg>
      );
    default: // kwetiau
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M8 14 Q18 9 28 14 M8 20 Q18 15 28 20 M9 26 Q18 21 27 26"
            fill="none"
            stroke="#57534E"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M8 14 Q18 9 28 14 M8 20 Q18 15 28 20 M9 26 Q18 21 27 26"
            fill="none"
            stroke="#FAFAF9"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

/** Chibi SVG Avatar for the 6 Customer Archetypes (including VIP VirGengs, Food Vlogger, Member Teater) */
export const CustomerAvatar: React.FC<{
  archetype: CustomerArchetype;
  mood: 'happy' | 'neutral' | 'impatient';
  size?: number;
}> = ({ archetype, mood, size = 48 }) => {
  const configs: Record<
    CustomerArchetype,
    { hair: string; shirt: string; bg: string; accessory?: 'lightstick' | 'phone' | 'star' | 'glasses' }
  > = {
    pelajar: { hair: '#292524', shirt: '#3B82F6', bg: '#EFF6FF' },
    kantoran: { hair: '#1E293B', shirt: '#475569', bg: '#F1F5F9', accessory: 'glasses' },
    ibu_komplek: { hair: '#451A03', shirt: '#DB2777', bg: '#FDF2F8' },
    virgengs: { hair: '#1C1917', shirt: '#DC2626', bg: '#FEF2F2', accessory: 'lightstick' },
    vlogger: { hair: '#7C2D12', shirt: '#EA580C', bg: '#FFF7ED', accessory: 'phone' },
    member_teater: { hair: '#431407', shirt: '#0D9488', bg: '#F0FDFA', accessory: 'star' },
  };

  const c = configs[archetype];

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-xl" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={c.bg} />
      {/* Shoulders */}
      <path d="M12 64 C14 48, 22 44, 32 44 C42 44, 50 48, 52 64 Z" fill={c.shirt} stroke="#231F20" strokeWidth="2.2" />
      {/* Hair back */}
      <circle cx="32" cy="27" r="18" fill={c.hair} />
      {/* Face */}
      <circle cx="32" cy="30" r="14" fill="#FDE2C8" stroke="#231F20" strokeWidth="2.2" />
      {/* Hair bangs */}
      <path d="M18 26 C20 14, 44 14, 46 26 C41 21, 36 22, 32 20 C27 22, 22 21, 18 26 Z" fill={c.hair} />
      {/* Eyes */}
      {mood === 'impatient' ? (
        <>
          <path d="M24 28 L29 30 M35 30 L40 28" stroke="#231F20" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="26.5" cy="31.5" r="1.8" fill="#231F20" />
          <circle cx="37.5" cy="31.5" r="1.8" fill="#231F20" />
        </>
      ) : (
        <>
          <circle cx="26.5" cy="30.5" r="2.2" fill="#231F20" />
          <circle cx="37.5" cy="30.5" r="2.2" fill="#231F20" />
          <circle cx="27.3" cy="29.7" r="0.8" fill="#FFFFFF" />
          <circle cx="38.3" cy="29.7" r="0.8" fill="#FFFFFF" />
        </>
      )}
      {/* Cheeks */}
      <ellipse cx="22.5" cy="34" rx="2.4" ry="1.3" fill="#FCA5A5" opacity="0.7" />
      <ellipse cx="41.5" cy="34" rx="2.4" ry="1.3" fill="#FCA5A5" opacity="0.7" />
      {/* Mouth */}
      {mood === 'happy' && (
        <path d="M28 36 Q32 40 36 36" fill="none" stroke="#231F20" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'neutral' && (
        <path d="M29 36.5 Q32 37.8 35 36.5" fill="none" stroke="#231F20" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'impatient' && (
        <path d="M28 38 Q32 35 36 38" fill="none" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {/* Accessories */}
      {c.accessory === 'glasses' && (
        <g stroke="#334155" strokeWidth="1.6" fill="none">
          <rect x="22" y="27.5" width="8.5" height="6" rx="2" />
          <rect x="33.5" y="27.5" width="8.5" height="6" rx="2" />
          <line x1="30.5" y1="30.5" x2="33.5" y2="30.5" />
        </g>
      )}
      {c.accessory === 'lightstick' && (
        <g className="animate-lightstick-sway" style={{ transformOrigin: '54px 52px' }}>
          <rect x="51" y="34" width="5.5" height="14" rx="2.5" fill="#F43F5E" stroke="#881337" strokeWidth="1.4" />
          <rect x="52" y="48" width="3.5" height="9" rx="1" fill="#F8FAFC" stroke="#475569" strokeWidth="1.2" />
        </g>
      )}
      {c.accessory === 'phone' && (
        <g>
          <rect x="49" y="37" width="8" height="13" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
          <rect x="50.5" y="39" width="5" height="8" rx="1" fill="#38BDF8" />
        </g>
      )}
      {c.accessory === 'star' && (
        <polygon
          points="44,12 45.6,15.5 49.4,15.9 46.5,18.4 47.4,22 44,20.1 40.6,22 41.5,18.4 38.6,15.9 42.4,15.5"
          fill="#FACC15"
          stroke="#92400E"
          strokeWidth="1.3"
        />
      )}
    </svg>
  );
};

/** Interactive Animated Wok Canvas SVG showing broth, simmering toppings, flames, and smoke */
export const WokVisual: React.FC<{
  hasBumbu: boolean;
  brothType: BrothType | null;
  brothScoops: number;
  spiceScoops: number;
  addedToppings: string[];
  heat: HeatLevel;
  doneness: number;
  scorchRisk: number;
  stirring: boolean;
  isEmpty: boolean;
}> = ({
  hasBumbu,
  brothType,
  brothScoops,
  spiceScoops,
  addedToppings,
  heat,
  doneness,
  scorchRisk,
  stirring,
  isEmpty,
}) => {
  const isBurnt = doneness > 112;
  const isDanger = doneness >= 98 || scorchRisk >= 70;
  const isPerfect = doneness >= 68 && doneness <= 96;

  // Dynamic broth fill color based on broth type + sambal scoops + burn state
  const getBrothColor = () => {
    if (isBurnt) return '#3B231E';
    if (!brothType || brothScoops === 0) return hasBumbu ? '#C98A3A' : '#3F3A39';
    if (brothType === 'creamy') {
      return spiceScoops >= 3 ? '#E09145' : '#F2D08A';
    }
    if (brothType === 'jeletot') {
      return spiceScoops >= 3 ? '#B91C1C' : '#DC2626';
    }
    // original kencur
    if (spiceScoops === 0) return '#D98A2B';
    if (spiceScoops <= 2) return '#DC5B24';
    return '#C82E21';
  };

  const brothColor = getBrothColor();
  const flameScale = heat === 'high' ? 1.15 : heat === 'medium' ? 0.85 : 0.58;

  return (
    <div className="relative flex flex-col items-center justify-center select-none py-1">
      <svg
        viewBox="0 0 220 132"
        className={`w-full max-w-[210px] h-auto transition-transform duration-200 ${
          stirring ? 'animate-wok-stir' : ''
        }`}
        aria-hidden="true"
      >
        {/* Steam or Warning Smoke */}
        {!isEmpty && (hasBumbu || brothScoops > 0) && (
          <g className="animate-steam-rise">
            <circle
              cx="84"
              cy="22"
              r={isDanger ? 11 : 7}
              fill={isBurnt ? '#52525B' : isDanger ? '#A1A1AA' : '#FFFFFF'}
              opacity={isDanger ? 0.72 : 0.45}
            />
            <circle
              cx="112"
              cy="15"
              r={isDanger ? 13 : 9}
              fill={isBurnt ? '#3F3F46' : isDanger ? '#9CA3AF' : '#FFFFFF'}
              opacity={isDanger ? 0.78 : 0.5}
            />
            <circle
              cx="140"
              cy="24"
              r={isDanger ? 10 : 6.5}
              fill={isBurnt ? '#52525B' : isDanger ? '#A1A1AA' : '#FFFFFF'}
              opacity={isDanger ? 0.65 : 0.42}
            />
          </g>
        )}

        {/* Wok Handles */}
        <path d="M22 52 C10 52, 10 66, 26 66" fill="none" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
        <path d="M198 52 C210 52, 210 66, 194 66" fill="none" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />

        {/* Wok Outer Metal Bowl */}
        <path
          d="M26 56 C26 98, 62 110, 110 110 C158 110, 194 98, 194 56 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="3"
        />
        {/* Wok Rim */}
        <ellipse
          cx="110"
          cy="56"
          rx="84"
          ry="24"
          fill="#3F3F46"
          stroke="#18181B"
          strokeWidth="3"
        />
        {/* Inner Wok Cooking Surface / Broth */}
        <ellipse
          cx="110"
          cy="57"
          rx="74"
          ry="18.5"
          fill={isEmpty ? '#2B2625' : brothColor}
          className="transition-colors duration-300"
        />

        {/* Bumbu Kencur Sizzle Spot */}
        {hasBumbu && brothScoops === 0 && (
          <ellipse cx="110" cy="58" rx="28" ry="8" fill="#EAB308" opacity="0.85" />
        )}

        {/* Boiling Bubbles */}
        {!isEmpty && brothScoops > 0 && !isBurnt && (
          <g className="animate-wok-boil" opacity="0.7">
            <circle cx="72" cy="56" r="3.5" fill="#FFF7ED" />
            <circle cx="144" cy="53" r="4" fill="#FFF7ED" />
            <circle cx="106" cy="65" r="3" fill="#FFF7ED" />
            {brothScoops >= 2 && <circle cx="128" cy="63" r="3.5" fill="#FFF7ED" />}
          </g>
        )}

        {/* Added Toppings Floating Inside Wok */}
        {addedToppings.slice(0, 7).map((tid, idx) => {
          const def = TOPPING_MAP[tid];
          const angle = (idx / Math.max(addedToppings.length, 1)) * Math.PI * 2;
          const cx = 110 + Math.cos(angle) * (idx === 0 ? 8 : 34);
          const cy = 57 + Math.sin(angle) * (idx === 0 ? 3 : 8.5);
          return (
            <g key={`${tid}-${idx}`} className={brothScoops > 0 ? 'animate-wok-boil' : ''}>
              <circle
                cx={cx}
                cy={cy}
                r="7.5"
                fill={isBurnt ? '#292524' : def?.accentColor ?? '#F59E0B'}
                stroke="#231F20"
                strokeWidth="1.6"
              />
              <circle cx={cx - 2} cy={cy - 2} r="2" fill="#FFFFFF" opacity="0.45" />
            </g>
          );
        })}

        {/* Perfect Ready Golden Ring Highlight */}
        {isPerfect && !isEmpty && (
          <ellipse
            cx="110"
            cy="56"
            rx="80"
            ry="21.5"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2.6"
            strokeDasharray="6 4"
          />
        )}

        {/* Stove Grate & Dynamic Flames */}
        <rect x="66" y="110" width="88" height="6" rx="3" fill="#52525B" />
        {!isEmpty && (
          <g transform={`translate(110, 126) scale(${flameScale}) translate(-110, -126)`}>
            <path
              d="M84 125 Q89 109 94 125 M104 125 Q110 104 116 125 M126 125 Q131 109 136 125"
              fill={heat === 'high' ? '#EF4444' : '#F97316'}
              opacity="0.92"
            />
            <path
              d="M87 125 Q89 115 91 125 M107 125 Q110 111 113 125 M129 125 Q131 115 133 125"
              fill="#FDE047"
            />
          </g>
        )}
      </svg>

      {/* Broth subtle caption if present */}
      {!isEmpty && brothType && brothScoops > 0 && (
        <span className="text-[11px] font-medium text-[#D6CEC5] -mt-1">
          {BROTH_INFO[brothType].shortName} · {brothScoops === 1 ? 'Nyemek (1x)' : 'Kuah Banyak (2x)'}
        </span>
      )}
    </div>
  );
};
