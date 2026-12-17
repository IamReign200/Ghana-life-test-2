import React, { useState } from 'react';
import {
  BackgroundType,
  BodyType,
  CharacterProfile,
  FacialFeaturePreset,
  FacialHair,
  Gender,
  Hairstyle,
  HeightType,
  OutfitType,
  PersonalityTrait,
} from '../types/game';
import { SKIN_TONES } from '../data/accraData';
import { CharacterAvatar } from './CharacterAvatar';
import { Check, ChevronRight, Sparkles, UserCheck } from 'lucide-react';

interface CharacterCreatorProps {
  onCreate: (profile: CharacterProfile) => void;
}

const HAIRSTYLES: Hairstyle[] = ['Fades', 'Braids', 'Dreadlocks', 'Cornrows', 'Natural'];
const FACIAL_HAIRS: FacialHair[] = ['Clean Shaven', 'Stubble', 'Goatee', 'Full Beard'];
const FACIAL_PRESETS: FacialFeaturePreset[] = ['Warm Smile', 'Sharp Jaw', 'Classic Glasses', 'Bold Brow'];
const BODY_TYPES: BodyType[] = ['Slim', 'Athletic', 'Average', 'Stocky'];
const HEIGHTS: HeightType[] = ['Short', 'Average', 'Tall'];
const OUTFITS: OutfitType[] = ['Casual Polo', 'Streetwear', 'Corporate', 'Kaftan', 'Kente Formal'];
const TRAITS: PersonalityTrait[] = [
  'Hustler',
  'Book Smart',
  'Streetwise',
  'Charismatic',
  'Frugal',
  'Ambitious',
  'Resilient',
  'Flashy',
];

const BACKGROUNDS: {
  id: BackgroundType;
  title: string;
  subtitle: string;
  hoodOptions: { id: string; label: string }[];
  cashLabel: string;
  perks: string[];
}[] = [
  {
    id: 'dada_ba',
    title: 'Dada Ba (Wealthy)',
    subtitle: 'East Legon privilege & high allowance',
    hoodOptions: [{ id: 'east_legon', label: 'East Legon' }],
    cashLabel: 'GH₵ 12,000 Bank · GH₵ 2,500 MoMo · GH₵ 800 Cash',
    perks: [
      'East Legon Family Mansion access (GH₵ 0 rent)',
      'Starter 2019 Toyota Corolla + Ghana Card & TIN',
      'Recurring MoMo allowance & wealthy Accra connections',
    ],
  },
  {
    id: 'middle_class',
    title: 'Middle-Class',
    subtitle: 'Balanced start in Spintex or Adenta',
    hoodOptions: [
      { id: 'spintex', label: 'Spintex' },
      { id: 'adenta', label: 'Adenta' },
    ],
    cashLabel: 'GH₵ 2,200 Bank · GH₵ 650 MoMo · GH₵ 300 Cash',
    perks: [
      '2-Bedroom Apartment or Chamber & Hall',
      'Ghana Card ready · Moderate rent & utility bills',
      'Solid network across Accra suburbs',
    ],
  },
  {
    id: 'ohiani_ba',
    title: 'Ohiani Ba (Hustler)',
    subtitle: 'Raw grit in Madina or Chorkor',
    hoodOptions: [
      { id: 'madina', label: 'Madina' },
      { id: 'chorkor', label: 'Chorkor' },
    ],
    cashLabel: 'GH₵ 0 Bank · GH₵ 85 MoMo · GH₵ 45 Cash',
    perks: [
      'Rented single room with urgent weekly rent pressure',
      'High Street Smarts & Stamina starting boost',
      'Build from the ground up through hustles & trade',
    ],
  },
];

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onCreate }) => {
  const [step, setStep] = useState<'identity' | 'look' | 'background'>('identity');

  const [firstName, setFirstName] = useState('Kwame');
  const [surname, setSurname] = useState('Mensah');
  const [gender, setGender] = useState<Gender>('Male');
  const [age, setAge] = useState(23);

  const [skinTone, setSkinTone] = useState(SKIN_TONES[2].hex);
  const [facialFeature, setFacialFeature] = useState<FacialFeaturePreset>('Warm Smile');
  const [hairstyle, setHairstyle] = useState<Hairstyle>('Fades');
  const [facialHair, setFacialHair] = useState<FacialHair>('Stubble');
  const [bodyType, setBodyType] = useState<BodyType>('Athletic');
  const [height, setHeight] = useState<HeightType>('Average');
  const [outfit, setOutfit] = useState<OutfitType>('Streetwear');

  const [traits, setTraits] = useState<PersonalityTrait[]>(['Hustler', 'Ambitious']);
  const [background, setBackground] = useState<BackgroundType>('middle_class');
  const [startingNeighborhoodId, setStartingNeighborhoodId] = useState('spintex');

  const toggleTrait = (trait: PersonalityTrait) => {
    setTraits((prev) => {
      if (prev.includes(trait)) {
        return prev.length > 1 ? prev.filter((t) => t !== trait) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), trait];
      }
      return [...prev, trait];
    });
  };

  const handleSelectBackground = (bg: BackgroundType) => {
    setBackground(bg);
    const info = BACKGROUNDS.find((b) => b.id === bg)!;
    setStartingNeighborhoodId(info.hoodOptions[0].id);
  };

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim() || 'Kwame';
    const cleanLast = surname.trim() || 'Mensah';
    onCreate({
      firstName: cleanFirst,
      surname: cleanLast,
      gender,
      age,
      background,
      startingNeighborhoodId,
      traits,
      appearance: {
        skinTone,
        facialFeature,
        hairstyle,
        facialHair,
        bodyType,
        height,
        outfit,
      },
      phoneNumber: `024 ${Math.floor(100 + Math.random() * 899)} ${Math.floor(1000 + Math.random() * 8999)}`,
      reputation: 45,
      followers: background === 'dada_ba' ? 420 : background === 'middle_class' ? 140 : 65,
      skills: {
        streetSmarts: 2,
        businessAcumen: 2,
        techLiteracy: 2,
        charisma: 2,
        stamina: 2,
        driving: 1,
      },
    });
  };

  const selectedBgInfo = BACKGROUNDS.find((b) => b.id === background)!;

  return (
    <div className="min-h-screen bg-[#FBF6EC] text-[#1C1611] flex flex-col">
      {/* Bright Accra Game Header */}
      <div className="relative h-44 sm:h-52 w-full overflow-hidden border-b-2 border-amber-400/60 bg-gradient-to-r from-sky-600 via-amber-500 to-orange-500">
        <img
          src="/src/assets/images/accra_evening_skyline_1797386573201.jpg"
          alt="Accra Ghana skyline"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1611]/85 via-[#1C1611]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 max-w-6xl mx-auto px-4 sm:px-6 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs text-yellow-300 font-bold tracking-wide">
              Accra Real-Time Life Game · 100% Offline
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mt-0.5">
              GHANA LIFE
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-amber-100 font-medium">
            Create your character before landing in Accra
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Portrait & Summary Card */}
        <aside className="lg:col-span-4 bg-white border-2 border-amber-300/80 rounded-3xl p-5 lg:sticky lg:top-6 shadow-md">
          <div className="flex items-center gap-4">
            <CharacterAvatar
              appearance={{
                skinTone,
                facialFeature,
                hairstyle,
                facialHair,
                bodyType,
                height,
                outfit,
              }}
              gender={gender}
              size="lg"
            />
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-[#1C1611] truncate">
                {firstName || 'Kwame'} {surname || 'Mensah'}
              </h2>
              <p className="text-xs text-[#5C4F42] mt-0.5">
                {gender} · Age {age} · {height} {bodyType}
              </p>
              <p className="text-xs text-orange-700 mt-1 font-bold">
                {selectedBgInfo.title}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-amber-900/10 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6B5B4B]">Hair & Beard</span>
              <span className="text-[#1C1611] font-semibold">{hairstyle} · {facialHair}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5B4B]">Style</span>
              <span className="text-[#1C1611] font-semibold">{outfit} · {facialFeature}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5B4B]">Traits</span>
              <span className="text-[#1C1611] font-semibold text-right">{traits.join(' · ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5B4B]">Starting Area</span>
              <span className="text-amber-800 font-bold capitalize">
                {startingNeighborhoodId.replace('_', ' ')}
              </span>
            </div>
          </div>
        </aside>

        {/* Right: Multi-Section Creation Controls */}
        <form onSubmit={handleLaunch} className="lg:col-span-8 space-y-5">
          {/* Segmented Step Switcher */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-white border-2 border-amber-200 rounded-2xl shadow-sm">
            {(
              [
                { id: 'identity', label: '1. Identity' },
                { id: 'look', label: '2. Look' },
                { id: 'background', label: '3. Start Life' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStep(tab.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  step === tab.id
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-[#5C4F42] hover:text-[#1C1611] hover:bg-amber-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {step === 'identity' && (
            <section className="bg-white border-2 border-amber-200 rounded-3xl p-5 space-y-5 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Kwame, Ama, Kojo"
                    className="w-full min-h-[44px] px-3.5 bg-[#FBF6EC] border border-amber-300 rounded-xl text-sm text-[#1C1611] font-semibold focus:outline-none focus:border-amber-500"
                    maxLength={24}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-1.5">Surname</label>
                  <input
                    type="text"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    placeholder="e.g. Mensah, Boateng, Osei"
                    className="w-full min-h-[44px] px-3.5 bg-[#FBF6EC] border border-amber-300 rounded-xl text-sm text-[#1C1611] font-semibold focus:outline-none focus:border-amber-500"
                    maxLength={24}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-1.5">Gender</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Male', 'Female', 'Non-Binary'] as Gender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`min-h-[44px] px-2 rounded-xl text-xs font-bold border transition-colors ${
                          gender === g
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:text-[#1C1611]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-1.5">
                    Starting Age: <span className="text-[#1C1611] tabular-nums font-extrabold">{age}</span>
                  </label>
                  <input
                    type="range"
                    min={18}
                    max={45}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full accent-amber-500 h-11 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-[#5C4F42]">
                    Personality Traits (Pick up to 3)
                  </label>
                  <span className="text-xs text-orange-700 font-bold tabular-nums">{traits.length}/3 picked</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TRAITS.map((trait) => {
                    const active = traits.includes(trait);
                    return (
                      <button
                        key={trait}
                        type="button"
                        onClick={() => toggleTrait(trait)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:text-[#1C1611]'
                        }`}
                      >
                        <span>{trait}</span>
                        {active && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep('look')}
                  className="game-press min-h-[46px] px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-extrabold text-sm rounded-xl inline-flex items-center gap-2 transition-colors shadow-sm"
                >
                  Next: Look <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {step === 'look' && (
            <section className="bg-white border-2 border-amber-200 rounded-3xl p-5 space-y-5 shadow-sm">
              <div>
                <label className="block text-xs font-bold text-[#5C4F42] mb-2">Skin Tone</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => setSkinTone(tone.hex)}
                      className={`min-h-[48px] p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-colors ${
                        skinTone === tone.hex
                          ? 'border-amber-500 bg-amber-100'
                          : 'border-amber-200 bg-[#FBF6EC] hover:border-amber-400'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full border border-black/20"
                        style={{ backgroundColor: tone.hex }}
                      />
                      <span className="text-[11px] font-semibold text-[#1C1611] truncate max-w-full">
                        {tone.label.split(' ')[1] || tone.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-2">Hairstyle</label>
                  <div className="flex flex-wrap gap-2">
                    {HAIRSTYLES.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setHairstyle(h)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                          hairstyle === h
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-2">Facial Hair</label>
                  <div className="flex flex-wrap gap-2">
                    {FACIAL_HAIRS.map((fh) => (
                      <button
                        key={fh}
                        type="button"
                        onClick={() => setFacialHair(fh)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                          facialHair === fh
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                        }`}
                      >
                        {fh}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-2">Face Style</label>
                  <div className="grid grid-cols-2 gap-2">
                    {FACIAL_PRESETS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFacialFeature(f)}
                        className={`min-h-[44px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                          facialFeature === f
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4F42] mb-2">Body & Height</label>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    {BODY_TYPES.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBodyType(b)}
                        className={`min-h-[44px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                          bodyType === b
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {HEIGHTS.map((ht) => (
                      <button
                        key={ht}
                        type="button"
                        onClick={() => setHeight(ht)}
                        className={`min-h-[44px] px-2 rounded-xl text-xs font-bold border transition-colors ${
                          height === ht
                            ? 'bg-amber-100 border-amber-500 text-amber-950'
                            : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                        }`}
                      >
                        {ht}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5C4F42] mb-2">Starter Outfit</label>
                <div className="flex flex-wrap gap-2">
                  {OUTFITS.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setOutfit(o)}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                        outfit === o
                          ? 'bg-amber-100 border-amber-500 text-amber-950'
                          : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep('identity')}
                  className="min-h-[46px] px-4 py-2.5 bg-[#FBF6EC] border border-amber-300 text-[#1C1611] font-bold text-sm rounded-xl"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep('background')}
                  className="game-press min-h-[46px] px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-extrabold text-sm rounded-xl inline-flex items-center gap-2 shadow-sm"
                >
                  Next: Start Life <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {step === 'background' && (
            <section className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                {BACKGROUNDS.map((bg) => {
                  const selected = background === bg.id;
                  return (
                    <div
                      key={bg.id}
                      onClick={() => handleSelectBackground(bg.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectBackground(bg.id);
                        }
                      }}
                      className={`cursor-pointer rounded-3xl p-5 border-2 transition-colors shadow-sm ${
                        selected
                          ? 'bg-amber-50 border-amber-500'
                          : 'bg-white border-amber-200 hover:border-amber-400'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-[#1C1611] flex items-center gap-2">
                            {bg.title}
                            {selected && <UserCheck className="w-4 h-4 text-amber-600" />}
                          </h3>
                          <p className="text-xs text-[#5C4F42] mt-0.5">{bg.subtitle}</p>
                        </div>
                        <span className="text-xs font-mono font-bold tabular-nums text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                          {bg.cashLabel}
                        </span>
                      </div>

                      <ul className="mt-3 space-y-1 text-xs text-[#4A3F34]">
                        {bg.perks.map((perk) => (
                          <li key={perk} className="flex items-center gap-2">
                            <span className="text-amber-600 font-bold">·</span>
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>

                      {selected && bg.hoodOptions.length > 1 && (
                        <div className="mt-4 pt-3 border-t border-amber-900/10 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#5C4F42]">Starting Area:</span>
                          {bg.hoodOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setStartingNeighborhoodId(opt.id);
                              }}
                              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border ${
                                startingNeighborhoodId === opt.id
                                  ? 'bg-amber-500 text-white border-amber-500'
                                  : 'bg-white text-[#1C1611] border-amber-300'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStep('look')}
                  className="min-h-[48px] px-4 py-2.5 bg-white border border-amber-300 text-[#1C1611] font-bold text-sm rounded-xl"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="game-press flex-1 sm:flex-none min-h-[48px] px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white font-extrabold text-sm rounded-xl inline-flex items-center justify-center gap-2 shadow-md"
                >
                  <Sparkles className="w-4 h-4" />
                  Start Life in Accra
                </button>
              </div>
            </section>
          )}
        </form>
      </main>
    </div>
  );
};
