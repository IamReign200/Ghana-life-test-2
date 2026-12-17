import React from 'react';
import { CharacterAppearance, Gender } from '../types/game';

interface CharacterAvatarProps {
  appearance: CharacterAppearance;
  gender?: Gender;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  appearance,
  gender = 'Male',
  size = 'lg',
  className = '',
}) => {
  const {
    skinTone,
    facialFeature,
    hairstyle,
    facialHair,
    bodyType,
    outfit,
  } = appearance;

  const sizeMap = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-28 h-28',
    xl: 'w-44 h-44',
  };

  // Shoulder width by body type & gender
  const baseShoulder =
    bodyType === 'Stocky' ? 46 : bodyType === 'Athletic' ? 43 : bodyType === 'Average' ? 38 : 33;
  const shoulderHalf = gender === 'Female' ? baseShoulder - 4 : baseShoulder;

  // Darker shade helper for hairline / shadows
  const hairColor = '#141115';
  const accentGold = '#E5A93C';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-[#151821] border border-white/10 flex items-center justify-center shrink-0 ${sizeMap[size]} ${className}`}
    >
      <svg
        viewBox="0 0 120 130"
        className="w-full h-full"
        role="img"
        aria-label="Character Portrait"
      >
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B1F2A" />
            <stop offset="100%" stopColor="#0E1016" />
          </linearGradient>
          <pattern id="kentePattern" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill="#B45309" />
            <rect width="6" height="6" fill="#047857" />
            <rect x="6" y="6" width="6" height="6" fill="#E5A93C" />
            <rect x="0" y="9" width="12" height="2" fill="#18181B" />
          </pattern>
        </defs>

        <rect width="120" height="130" fill="url(#bgGrad)" />
        {/* Subtle warm Accra rim glow */}
        <circle cx="60" cy="48" r="44" fill={accentGold} fillOpacity="0.06" />

        {/* Back Hair Layer (for Braids, Dreadlocks, Natural) */}
        {hairstyle === 'Dreadlocks' && (
          <g fill={hairColor}>
            <rect x="30" y="34" width="7" height="48" rx="3.5" />
            <rect x="24" y="42" width="6" height="42" rx="3" />
            <rect x="83" y="34" width="7" height="48" rx="3.5" />
            <rect x="90" y="42" width="6" height="42" rx="3" />
          </g>
        )}
        {hairstyle === 'Braids' && (
          <g fill={hairColor}>
            <rect x="31" y="36" width="6" height="52" rx="3" />
            <rect x="36" y="38" width="5" height="50" rx="2.5" opacity="0.85" />
            <rect x="83" y="36" width="6" height="52" rx="3" />
            <rect x="79" y="38" width="5" height="50" rx="2.5" opacity="0.85" />
          </g>
        )}
        {hairstyle === 'Natural' && (
          <circle cx="60" cy="44" r="31" fill={hairColor} />
        )}

        {/* Torso & Outfit */}
        <g>
          {/* Neck */}
          <rect x="50" y="72" width="20" height="18" rx="6" fill={skinTone} />
          <path d="M50 76 Q60 82 70 76 L70 72 L50 72 Z" fill="#000000" fillOpacity="0.18" />

          {/* Outfit Base */}
          {outfit === 'Corporate' && (
            <g>
              <path
                d={`M${60 - shoulderHalf} 130 L${60 - shoulderHalf + 6} 92 Q60 84 ${60 + shoulderHalf - 6} 92 L${60 + shoulderHalf} 130 Z`}
                fill="#1E293B"
              />
              <polygon points="52,88 60,115 68,88" fill="#F8FAFC" />
              <polygon points="58,92 62,92 61,114 59,114" fill="#D97706" />
            </g>
          )}
          {outfit === 'Kaftan' && (
            <g>
              <path
                d={`M${60 - shoulderHalf} 130 L${60 - shoulderHalf + 5} 91 Q60 84 ${60 + shoulderHalf - 5} 91 L${60 + shoulderHalf} 130 Z`}
                fill="#0F3D3E"
              />
              <path d="M54 88 L60 112 L66 88" fill="none" stroke={accentGold} strokeWidth="2.5" />
              <circle cx="60" cy="100" r="1.5" fill={accentGold} />
              <circle cx="60" cy="106" r="1.5" fill={accentGold} />
            </g>
          )}
          {outfit === 'Kente Formal' && (
            <g>
              <path
                d={`M${60 - shoulderHalf} 130 L${60 - shoulderHalf + 5} 91 Q60 84 ${60 + shoulderHalf - 5} 91 L${60 + shoulderHalf} 130 Z`}
                fill="#18181B"
              />
              <path
                d={`M${60 - shoulderHalf + 6} 91 L56 130 L72 130 L62 88 Z`}
                fill="url(#kentePattern)"
              />
            </g>
          )}
          {outfit === 'Streetwear' && (
            <g>
              <path
                d={`M${60 - shoulderHalf} 130 L${60 - shoulderHalf + 5} 91 Q60 84 ${60 + shoulderHalf - 5} 91 L${60 + shoulderHalf} 130 Z`}
                fill="#27272A"
              />
              <path d="M48 90 Q60 98 72 90" fill="none" stroke="#F59E0B" strokeWidth="3" />
              <rect x="46" y="106" width="28" height="4" rx="2" fill="#F59E0B" fillOpacity="0.7" />
            </g>
          )}
          {outfit === 'Casual Polo' && (
            <g>
              <path
                d={`M${60 - shoulderHalf} 130 L${60 - shoulderHalf + 5} 91 Q60 84 ${60 + shoulderHalf - 5} 91 L${60 + shoulderHalf} 130 Z`}
                fill="#1D4ED8"
              />
              <path d="M50 88 L60 98 L70 88" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="1" />
            </g>
          )}
        </g>

        {/* Ears */}
        <circle cx="35" cy="54" r="5" fill={skinTone} />
        <circle cx="85" cy="54" r="5" fill={skinTone} />

        {/* Head */}
        <path
          d={
            facialFeature === 'Sharp Jaw'
              ? 'M37 44 C37 26, 83 26, 83 44 L82 62 C81 74, 70 81, 60 82 C50 81, 39 74, 38 62 Z'
              : 'M37 46 C37 25, 83 25, 83 46 C83 68, 74 82, 60 82 C46 82, 37 68, 37 46 Z'
          }
          fill={skinTone}
        />

        {/* Hairline / Top Hair */}
        {hairstyle === 'Fades' && (
          <path
            d="M37 45 C37 24, 83 24, 83 45 C80 35, 70 33, 60 33 C50 33, 40 35, 37 45 Z"
            fill={hairColor}
          />
        )}
        {hairstyle === 'Cornrows' && (
          <g fill={hairColor}>
            <path d="M37 45 C37 24, 83 24, 83 45 C80 36, 70 33, 60 33 C50 33, 40 36, 37 45 Z" />
            <line x1="46" y1="29" x2="46" y2="39" stroke="#2D2730" strokeWidth="1.5" />
            <line x1="53" y1="27" x2="53" y2="36" stroke="#2D2730" strokeWidth="1.5" />
            <line x1="60" y1="26" x2="60" y2="35" stroke="#2D2730" strokeWidth="1.5" />
            <line x1="67" y1="27" x2="67" y2="36" stroke="#2D2730" strokeWidth="1.5" />
            <line x1="74" y1="29" x2="74" y2="39" stroke="#2D2730" strokeWidth="1.5" />
          </g>
        )}
        {(hairstyle === 'Braids' || hairstyle === 'Dreadlocks') && (
          <path
            d="M36 46 C36 24, 84 24, 84 46 C80 36, 70 33, 60 33 C50 33, 40 36, 36 46 Z"
            fill={hairColor}
          />
        )}
        {hairstyle === 'Natural' && (
          <path
            d="M34 46 C32 24, 88 24, 86 46 C80 36, 70 34, 60 34 C50 34, 40 36, 34 46 Z"
            fill={hairColor}
          />
        )}

        {/* Eyebrows */}
        <path
          d="M44 46 Q50 43 55 46"
          fill="none"
          stroke={hairColor}
          strokeWidth={facialFeature === 'Bold Brow' ? '2.8' : '2'}
          strokeLinecap="round"
        />
        <path
          d="M65 46 Q70 43 76 46"
          fill="none"
          stroke={hairColor}
          strokeWidth={facialFeature === 'Bold Brow' ? '2.8' : '2'}
          strokeLinecap="round"
        />

        {/* Eyes */}
        <ellipse cx="50" cy="52" rx="3.4" ry="2.6" fill="#FFFFFF" />
        <circle cx="50" cy="52" r="1.9" fill="#181210" />
        <ellipse cx="70" cy="52" rx="3.4" ry="2.6" fill="#FFFFFF" />
        <circle cx="70" cy="52" r="1.9" fill="#181210" />

        {/* Glasses if Classic Glasses */}
        {facialFeature === 'Classic Glasses' && (
          <g fill="none" stroke="#E5A93C" strokeWidth="1.7">
            <rect x="43" y="47" width="14" height="10" rx="3" />
            <rect x="63" y="47" width="14" height="10" rx="3" />
            <line x1="57" y1="52" x2="63" y2="52" />
          </g>
        )}

        {/* Nose */}
        <path
          d="M59 52 L57 61 Q60 63 63 61"
          fill="none"
          stroke="#000000"
          strokeOpacity="0.32"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Facial Hair */}
        {facialHair === 'Stubble' && (
          <path
            d="M40 62 C41 75, 50 81, 60 81 C70 81, 79 75, 80 62 L78 65 C76 74, 68 78, 60 78 C52 78, 44 74, 42 65 Z"
            fill={hairColor}
            fillOpacity="0.28"
          />
        )}
        {facialHair === 'Goatee' && (
          <g fill={hairColor}>
            <path d="M52 66 Q60 64 68 66 L66 78 Q60 82 54 78 Z" fillOpacity="0.88" />
          </g>
        )}
        {facialHair === 'Full Beard' && (
          <path
            d="M38 58 C38 74, 48 84, 60 84 C72 84, 82 74, 82 58 L78 58 C76 68, 70 72, 60 72 C50 72, 44 68, 42 58 Z"
            fill={hairColor}
            fillOpacity="0.92"
          />
        )}

        {/* Mouth */}
        <path
          d={
            facialFeature === 'Warm Smile'
              ? 'M52 67 Q60 74 68 67'
              : 'M53 68 Q60 71 67 68'
          }
          fill="none"
          stroke="#261310"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
