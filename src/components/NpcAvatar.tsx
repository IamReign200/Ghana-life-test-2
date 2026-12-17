import React from 'react';
import {
  CharacterAppearance,
  FacialFeaturePreset,
  FacialHair,
  Gender,
  Hairstyle,
  NeighborhoodTier,
  OutfitType,
} from '../types/game';
import { CharacterAvatar } from './CharacterAvatar';

const SKIN_TONES = ['#8D5524', '#6E3F1D', '#522E14', '#A5693B', '#3E210F'];
const HAIRSTYLES_MALE: Hairstyle[] = ['Fades', 'Cornrows', 'Dreadlocks', 'Natural'];
const HAIRSTYLES_FEMALE: Hairstyle[] = ['Braids', 'Natural', 'Cornrows', 'Dreadlocks'];
const FEATURES: FacialFeaturePreset[] = ['Warm Smile', 'Sharp Jaw', 'Classic Glasses', 'Bold Brow'];
const FACIAL_HAIR: FacialHair[] = ['Clean Shaven', 'Stubble', 'Goatee', 'Full Beard'];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildNpcAppearance(
  seed: string,
  gender: Gender = 'Male',
  tier: NeighborhoodTier = 'middle'
): CharacterAppearance {
  const h = hashString(seed);
  const skinTone = SKIN_TONES[h % SKIN_TONES.length];
  const styles = gender === 'Female' ? HAIRSTYLES_FEMALE : HAIRSTYLES_MALE;
  const hairstyle = styles[(h >> 3) % styles.length];
  const facialFeature = FEATURES[(h >> 6) % FEATURES.length];
  const facialHair: FacialHair =
    gender === 'Female' ? 'Clean Shaven' : FACIAL_HAIR[(h >> 9) % FACIAL_HAIR.length];
  const outfitsByTier: Record<NeighborhoodTier, OutfitType[]> = {
    wealthy: ['Corporate', 'Kente Formal', 'Kaftan'],
    middle: ['Casual Polo', 'Kaftan', 'Corporate'],
    high_density: ['Streetwear', 'Casual Polo', 'Kaftan'],
  };
  const tierOutfits = outfitsByTier[tier] || outfitsByTier.middle;
  const outfit = tierOutfits[(h >> 12) % tierOutfits.length];

  return {
    skinTone,
    facialFeature,
    hairstyle,
    facialHair,
    bodyType: h % 3 === 0 ? 'Athletic' : h % 3 === 1 ? 'Average' : 'Slim',
    height: 'Average',
    outfit,
  };
}

interface NpcAvatarProps {
  seed: string;
  gender?: Gender;
  tier?: NeighborhoodTier;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const NpcAvatar: React.FC<NpcAvatarProps> = ({
  seed,
  gender = 'Male',
  tier = 'middle',
  size = 'sm',
  className = '',
}) => {
  const appearance = buildNpcAppearance(seed, gender, tier);
  return (
    <CharacterAvatar
      appearance={appearance}
      gender={gender}
      size={size}
      className={className}
    />
  );
};
