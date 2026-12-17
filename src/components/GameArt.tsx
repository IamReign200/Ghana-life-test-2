import React from 'react';
import { getRarityTier } from '../data/accraData';

export const RarityBadge: React.FC<{ priceGhs: number }> = ({ priceGhs }) => {
  const r = getRarityTier(priceGhs);
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${r.badgeClass}`}
    >
      {r.label}
    </span>
  );
};

export const FoodArt: React.FC<{ foodId: string; className?: string }> = ({
  foodId,
  className = 'w-12 h-12',
}) => {
  if (foodId === 'waakye_special') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="32" cy="34" r="24" fill="#16A34A" />
        <ellipse cx="32" cy="34" rx="18" ry="13" fill="#7C2D12" />
        <circle cx="24" cy="31" r="5" fill="#FEF3C7" />
        <circle cx="24" cy="31" r="2.5" fill="#FACC15" />
        <circle cx="38" cy="36" r="5" fill="#1F2937" />
        <circle cx="40" cy="27" r="4" fill="#D97706" />
        <path d="M18 41 Q32 48 46 41" stroke="#FDE047" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (foodId === 'jollof_chicken' || foodId === 'banku_tilapia') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="32" cy="34" r="24" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="3" />
        <ellipse
          cx="32"
          cy="34"
          rx="18"
          ry="14"
          fill={foodId === 'banku_tilapia' ? '#FEF3C7' : '#EA580C'}
        />
        {foodId === 'banku_tilapia' ? (
          <path d="M22 36 Q34 23 48 34 Q36 45 22 36 Z" fill="#9A3412" />
        ) : (
          <ellipse cx="36" cy="33" rx="8" ry="5" fill="#92400E" />
        )}
        <circle cx="22" cy="28" r="3" fill="#16A34A" />
        <circle cx="44" cy="40" r="3" fill="#DC2626" />
      </svg>
    );
  }
  if (foodId === 'fruit_coconut') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="30" cy="36" r="18" fill="#15803D" />
        <circle cx="30" cy="34" r="12" fill="#FFFFFF" />
        <circle cx="30" cy="34" r="8" fill="#E0F2FE" />
        <rect x="34" y="12" width="4" height="22" rx="2" transform="rotate(20 34 12)" fill="#F97316" />
        <circle cx="48" cy="42" r="9" fill="#FACC15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <circle cx="32" cy="34" r="23" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
      <ellipse cx="32" cy="35" rx="16" ry="12" fill={foodId === 'kelewele_peanuts' ? '#F59E0B' : '#B45309'} />
      <circle cx="26" cy="32" r="4" fill="#FDE047" />
      <circle cx="37" cy="36" r="4" fill="#DC2626" />
    </svg>
  );
};

export const VehicleArt: React.FC<{ category: string; className?: string }> = ({
  category,
  className = 'w-14 h-12',
}) => {
  if (category === 'okada' || category === 'bicycle') {
    return (
      <svg viewBox="0 0 72 52" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="17" cy="36" r="10" fill="none" stroke="#1E293B" strokeWidth="4" />
        <circle cx="55" cy="36" r="10" fill="none" stroke="#1E293B" strokeWidth="4" />
        <path
          d="M17 36 L32 22 L47 22 L55 36 M32 22 L27 14 M47 22 L44 13 L51 11"
          stroke={category === 'okada' ? '#DC2626' : '#0EA5E9'}
          strokeWidth="4.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {category === 'okada' && <rect x="28" y="16" width="14" height="7" rx="3" fill="#F59E0B" />}
      </svg>
    );
  }
  if (category === 'trotro' || category === 'commercial') {
    return (
      <svg viewBox="0 0 76 52" className={`${className} shrink-0`} aria-hidden="true">
        <rect
          x="6"
          y="10"
          width="64"
          height="28"
          rx="7"
          fill={category === 'trotro' ? '#FACC15' : '#0284C7'}
          stroke="#1E293B"
          strokeWidth="2.5"
        />
        <rect x="11" y="14" width="16" height="10" rx="2" fill="#E0F2FE" />
        <rect x="30" y="14" width="16" height="10" rx="2" fill="#E0F2FE" />
        <rect x="49" y="14" width="16" height="10" rx="2" fill="#E0F2FE" />
        <rect x="6" y="27" width="64" height="4" fill={category === 'trotro' ? '#DC2626' : '#F59E0B'} />
        <circle cx="20" cy="40" r="6.5" fill="#1E293B" />
        <circle cx="56" cy="40" r="6.5" fill="#1E293B" />
      </svg>
    );
  }
  const bodyColor = category === 'luxury' ? '#0EA5E9' : category === 'suv' || category === 'pickup' ? '#10B981' : '#F59E0B';
  return (
    <svg viewBox="0 0 76 52" className={`${className} shrink-0`} aria-hidden="true">
      <path d="M8 26 L18 14 L50 14 L63 25 L70 28 L70 38 L6 38 L6 28 Z" fill={bodyColor} stroke="#1E293B" strokeWidth="2.5" />
      <rect x="20" y="17" width="13" height="8" rx="2" fill="#E0F2FE" />
      <rect x="36" y="17" width="13" height="8" rx="2" fill="#E0F2FE" />
      <circle cx="20" cy="39" r="6.5" fill="#1E293B" />
      <circle cx="56" cy="39" r="6.5" fill="#1E293B" />
    </svg>
  );
};

export const HouseArt: React.FC<{ propertyType: string; className?: string }> = ({
  propertyType,
  className = 'w-14 h-12',
}) => {
  const isMansion = propertyType === 'Luxury Mansion' || propertyType === 'Detached House';
  const isCommercial = propertyType === 'Commercial Property' || propertyType === 'Apartment';
  return (
    <svg viewBox="0 0 72 56" className={`${className} shrink-0`} aria-hidden="true">
      {isCommercial ? (
        <g>
          <rect x="14" y="10" width="44" height="40" rx="4" fill="#0EA5E9" stroke="#0F172A" strokeWidth="2" />
          <rect x="20" y="16" width="10" height="8" rx="1" fill="#E0F2FE" />
          <rect x="34" y="16" width="10" height="8" rx="1" fill="#E0F2FE" />
          <rect x="20" y="28" width="10" height="8" rx="1" fill="#E0F2FE" />
          <rect x="34" y="28" width="10" height="8" rx="1" fill="#E0F2FE" />
          <rect x="31" y="40" width="10" height="10" fill="#F59E0B" />
        </g>
      ) : (
        <g>
          <polygon
            points={isMansion ? '6,26 36,6 66,26' : '12,26 36,10 60,26'}
            fill={isMansion ? '#0284C7' : '#EA580C'}
            stroke="#1E293B"
            strokeWidth="2"
          />
          <rect
            x={isMansion ? 12 : 16}
            y="25"
            width={isMansion ? 48 : 40}
            height="24"
            rx="3"
            fill={isMansion ? '#FEF3C7' : '#FFF7ED'}
            stroke="#1E293B"
            strokeWidth="2"
          />
          <rect x="31" y="34" width="10" height="15" rx="1.5" fill="#92400E" />
          <rect x="19" y="31" width="8" height="8" rx="1" fill="#38BDF8" />
          <rect x="45" y="31" width="8" height="8" rx="1" fill="#38BDF8" />
        </g>
      )}
    </svg>
  );
};

export const BusinessArt: React.FC<{ category: string; className?: string }> = ({
  category,
  className = 'w-12 h-12',
}) => {
  const c = category.toLowerCase();
  const wall = c.includes('food') || c.includes('restaurant') || c.includes('dining') || c.includes('hotel')
    ? '#F59E0B'
    : c.includes('pharmacy') || c.includes('salon') || c.includes('barber')
      ? '#10B981'
      : c.includes('transport') || c.includes('delivery') || c.includes('fuel')
        ? '#0EA5E9'
        : '#EC4899';

  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <rect x="10" y="22" width="44" height="32" rx="4" fill="#FFFBEB" stroke="#1E293B" strokeWidth="2.5" />
      <path d="M6 22 L12 11 L52 11 L58 22 Z" fill={wall} stroke="#1E293B" strokeWidth="2.5" />
      <rect x="16" y="29" width="16" height="12" rx="2" fill="#BAE6FD" stroke="#1E293B" strokeWidth="1.5" />
      <rect x="36" y="29" width="12" height="25" rx="2" fill="#92400E" />
      <circle cx="44" cy="42" r="1.5" fill="#FDE047" />
    </svg>
  );
};

export const IndustryArt: React.FC<{ category: string; className?: string }> = ({
  category,
  className = 'w-12 h-12',
}) => {
  if (category === 'farm') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="6" y="36" width="52" height="20" rx="8" fill="#16A34A" />
        <ellipse cx="26" cy="28" rx="9" ry="13" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
        <ellipse cx="40" cy="30" rx="8" ry="11" fill="#FACC15" stroke="#7C2D12" strokeWidth="2" />
        <path d="M26 15 Q32 8 38 14" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (category === 'mining') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <polygon points="8,50 28,22 48,50" fill="#78716C" stroke="#292524" strokeWidth="2" />
        <polygon points="24,42 36,28 50,42" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
        <rect x="14" y="45" width="36" height="8" rx="3" fill="#F59E0B" />
      </svg>
    );
  }
  if (category === 'port') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="8" y="42" width="48" height="12" rx="4" fill="#0284C7" />
        <path d="M12 40 L20 26 L48 26 L54 40 Z" fill="#DC2626" stroke="#1E293B" strokeWidth="2" />
        <rect x="24" y="16" width="12" height="10" rx="2" fill="#FACC15" />
        <rect x="38" y="18" width="10" height="8" rx="2" fill="#10B981" />
      </svg>
    );
  }
  if (category === 'corp') {
    return (
      <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="12" y="14" width="18" height="40" rx="3" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
        <rect x="34" y="8" width="18" height="46" rx="3" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" />
        <rect x="17" y="20" width="8" height="6" fill="#E0F2FE" />
        <rect x="17" y="30" width="8" height="6" fill="#E0F2FE" />
        <rect x="39" y="15" width="8" height="6" fill="#FEF3C7" />
        <rect x="39" y="26" width="8" height="6" fill="#FEF3C7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <rect x="10" y="28" width="44" height="24" rx="3" fill="#F97316" stroke="#1E293B" strokeWidth="2" />
      <rect x="16" y="12" width="8" height="16" fill="#78716C" />
      <rect x="28" y="16" width="8" height="12" fill="#78716C" />
      <circle cx="22" cy="8" r="4" fill="#E2E8F0" />
      <rect x="16" y="36" width="10" height="8" fill="#FEF3C7" />
      <rect x="32" y="36" width="10" height="8" fill="#FEF3C7" />
    </svg>
  );
};

export const GeneratorArt: React.FC<{ running?: boolean; className?: string }> = ({
  running = false,
  className = 'w-12 h-12',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <rect x="10" y="18" width="44" height="30" rx="5" fill={running ? '#16A34A' : '#EA580C'} stroke="#1E293B" strokeWidth="2.5" />
    <rect x="16" y="24" width="18" height="14" rx="2" fill="#FEF3C7" />
    <path d="M26 26 L22 32 L26 32 L24 37 L30 30 L26 30 Z" fill="#D97706" />
    <circle cx="44" cy="31" r="6" fill="#1E293B" />
    <circle cx="16" cy="50" r="4" fill="#1E293B" />
    <circle cx="48" cy="50" r="4" fill="#1E293B" />
  </svg>
);

export const BodyguardArt: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'w-12 h-12',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <path
      d="M32 8 L52 16 V32 C52 44 42 52 32 56 C22 52 12 44 12 32 V16 Z"
      fill={active ? '#10B981' : '#3B82F6'}
      stroke="#1E293B"
      strokeWidth="2.5"
    />
    <path d="M24 32 L30 38 L42 24" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CoinStackSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={`${className} shrink-0`} aria-hidden="true">
    <ellipse cx="16" cy="23" rx="10" ry="4" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
    <ellipse cx="16" cy="18" rx="10" ry="4" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
    <ellipse cx="16" cy="13" rx="10" ry="4" fill="#FACC15" stroke="#78350F" strokeWidth="1.5" />
    <ellipse cx="16" cy="8" rx="10" ry="4" fill="#FEF08A" stroke="#92400E" strokeWidth="1.5" />
  </svg>
);
