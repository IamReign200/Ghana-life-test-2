import React from 'react';
import { getNeighborhood } from '../data/accraData';

interface AccraSkylineSceneProps {
  gameHour: number;
  neighborhoodId: string;
  dumsorActive?: boolean;
  generatorRunning?: boolean;
  isNight?: boolean;
}

export const AccraSkylineScene: React.FC<AccraSkylineSceneProps> = ({
  gameHour,
  neighborhoodId,
  dumsorActive = false,
  generatorRunning = false,
}) => {
  const hood = getNeighborhood(neighborhoodId);
  const isMorning = gameHour >= 5 && gameHour < 11;
  const isAfternoon = gameHour >= 11 && gameHour < 17;
  const isSunset = gameHour >= 17 && gameHour < 20;
  const isNight = gameHour >= 20 || gameHour < 5;

  const skyGradient = isNight
    ? 'from-[#172554] via-[#1E1B4B] to-[#312E81]'
    : isSunset
      ? 'from-[#F97316] via-[#FB7185] to-[#FACC15]'
      : isMorning
        ? 'from-[#38BDF8] via-[#7DD3FC] to-[#FEF08A]'
        : 'from-[#0EA5E9] via-[#38BDF8] to-[#BAE6FD]';

  const groundColor = isNight ? '#1E293B' : isSunset ? '#78350F' : '#15803D';
  const roadColor = isNight ? '#0F172A' : '#334155';
  const archColor = isNight ? '#CBD5E1' : '#FFFBEB';

  return (
    <div
      className={`relative w-full h-36 sm:h-44 rounded-3xl overflow-hidden bg-gradient-to-b ${skyGradient} border-2 border-amber-400/50 shadow-md`}
    >
      {/* Time & Neighborhood Pill */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 flex-wrap">
        <span className="px-3 py-1 rounded-full bg-white/90 text-[#1C1611] text-[11px] font-extrabold shadow-sm">
          {isNight ? 'Accra Night' : isSunset ? 'Golden Hour' : isMorning ? 'Sunny Morning' : 'Bright Afternoon'} · {hood.name}
        </span>
        {dumsorActive && (
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm ${
              generatorRunning
                ? 'bg-emerald-500 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            {generatorRunning ? 'Generator On (100%)' : 'Dumsor Power Cut (50%)'}
          </span>
        )}
      </div>

      {/* Illustrated Accra Skyline & Street */}
      <svg
        viewBox="0 0 800 220"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Sun / Moon */}
        {isNight ? (
          <g>
            <circle cx="670" cy="48" r="20" fill="#FEF9C3" />
            <circle cx="678" cy="43" r="17" fill="#1E1B4B" />
            <circle cx="140" cy="36" r="2" fill="#FEF9C3" opacity="0.8" />
            <circle cx="240" cy="52" r="2.5" fill="#FEF9C3" opacity="0.9" />
            <circle cx="380" cy="28" r="2" fill="#FEF9C3" opacity="0.7" />
            <circle cx="520" cy="42" r="2.2" fill="#FEF9C3" opacity="0.85" />
          </g>
        ) : (
          <g>
            <circle
              cx={isSunset ? 640 : isMorning ? 180 : 460}
              cy={isSunset ? 92 : 48}
              r="30"
              fill={isSunset ? '#FDE047' : '#FEF08A'}
              opacity="0.95"
            />
            <circle
              cx={isSunset ? 640 : isMorning ? 180 : 460}
              cy={isSunset ? 92 : 48}
              r="42"
              fill="#FDE047"
              opacity="0.25"
            />
            {/* Soft white clouds */}
            <g fill="#FFFFFF" opacity="0.75">
              <ellipse cx="140" cy="44" rx="34" ry="12" />
              <ellipse cx="160" cy="40" rx="22" ry="11" />
              <ellipse cx="590" cy="40" rx="38" ry="12" />
              <ellipse cx="614" cy="35" rx="24" ry="11" />
            </g>
          </g>
        )}

        {/* Distant Accra Ridge Skyline */}
        <g fill={isNight ? '#1E293B' : isSunset ? '#9A3412' : '#0284C7'} opacity="0.45">
          <rect x="20" y="95" width="44" height="75" rx="4" />
          <rect x="70" y="80" width="38" height="90" rx="4" />
          <rect x="115" y="106" width="52" height="64" rx="4" />
          <rect x="520" y="88" width="48" height="82" rx="4" />
          <rect x="576" y="72" width="56" height="98" rx="4" />
          <rect x="640" y="98" width="44" height="72" rx="4" />
          <rect x="692" y="86" width="58" height="84" rx="4" />
        </g>

        {/* Green Grass / Palms Layer */}
        <rect x="0" y="156" width="800" height="24" fill={groundColor} />

        {/* Left & Right Palm Trees */}
        <g>
          <path d="M90 165 Q96 125 88 94" stroke="#78350F" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M88 95 Q64 82 52 98" stroke="#16A34A" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M88 95 Q78 72 104 74" stroke="#22C55E" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M88 95 Q116 84 122 102" stroke="#15803D" strokeWidth="5" fill="none" strokeLinecap="round" />

          <path d="M720 165 Q714 126 722 96" stroke="#78350F" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M722 96 Q696 84 686 100" stroke="#16A34A" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M722 96 Q724 72 748 78" stroke="#22C55E" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M722 96 Q748 88 756 104" stroke="#15803D" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>

        {/* Colorful Accra Kiosks & Market Umbrellas */}
        <g>
          <rect x="145" y="128" width="66" height="36" rx="4" fill="#F59E0B" />
          <rect x="142" y="122" width="72" height="9" rx="3" fill="#DC2626" />
          <rect x="155" y="138" width="22" height="16" rx="2" fill="#FEF3C7" />
          <rect x="184" y="138" width="16" height="26" rx="2" fill="#92400E" />

          <rect x="572" y="124" width="76" height="40" rx="4" fill="#10B981" />
          <rect x="568" y="118" width="84" height="9" rx="3" fill="#FBBF24" />
          <rect x="582" y="134" width="24" height="16" rx="2" fill="#ECFDF5" />
          <rect x="616" y="134" width="20" height="30" rx="2" fill="#065F46" />
        </g>

        {/* Black Star Square / Independence Arch Centerpiece */}
        <g transform="translate(335, 74)">
          <rect x="0" y="72" width="130" height="18" rx="3" fill="#D97706" />
          <rect x="12" y="20" width="24" height="54" rx="2" fill={archColor} />
          <rect x="94" y="20" width="24" height="54" rx="2" fill={archColor} />
          <rect x="6" y="10" width="118" height="16" rx="3" fill={archColor} />
          <path d="M36 74 L36 42 Q65 18 94 42 L94 74 Z" fill={isNight ? '#1E293B' : '#0284C7'} opacity="0.8" />
          {/* Black Star */}
          <polygon
            points="65,2 68,9 75,9 69,13 71,20 65,16 59,20 61,13 55,9 62,9"
            fill="#111827"
          />
        </g>

        {/* Accra Street Road */}
        <rect x="0" y="176" width="800" height="44" fill={roadColor} />
        <line x1="20" y1="198" x2="780" y2="198" stroke="#FACC15" strokeWidth="3" strokeDasharray="24 18" />

        {/* Colorful Accra Trotro Bus */}
        <g transform="translate(215, 152)">
          <rect x="0" y="6" width="78" height="30" rx="7" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          <rect x="4" y="10" width="20" height="11" rx="2" fill="#BAE6FD" />
          <rect x="28" y="10" width="18" height="11" rx="2" fill="#BAE6FD" />
          <rect x="50" y="10" width="22" height="11" rx="2" fill="#BAE6FD" />
          <rect x="0" y="23" width="78" height="4" fill="#DC2626" />
          <circle cx="17" cy="37" r="7" fill="#111827" />
          <circle cx="17" cy="37" r="3" fill="#CBD5E1" />
          <circle cx="60" cy="37" r="7" fill="#111827" />
          <circle cx="60" cy="37" r="3" fill="#CBD5E1" />
        </g>

        {/* Yellow/White Accra Dropping Taxi */}
        <g transform="translate(495, 160)">
          <path d="M6 14 L18 4 L50 4 L64 14 L72 16 L72 28 L4 28 L4 16 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
          <rect x="20" y="7" width="14" height="8" rx="1.5" fill="#E0F2FE" />
          <rect x="37" y="7" width="13" height="8" rx="1.5" fill="#E0F2FE" />
          <rect x="4" y="18" width="68" height="5" fill="#FEF3C7" />
          <circle cx="18" cy="29" r="6" fill="#111827" />
          <circle cx="56" cy="29" r="6" fill="#111827" />
        </g>
      </svg>
    </div>
  );
};
