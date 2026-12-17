import React, { useState } from 'react';
import { GameState, OutfitType } from '../../types/game';
import {
  BOUTIQUE_CATALOG,
  getNeighborhood,
  getRarityTier,
  PROPERTY_CATALOG,
  VEHICLE_CATALOG,
} from '../../data/accraData';
import { FURNITURE_CATALOG } from '../../data/expansionData';
import { formatGhs } from '../../engine/simulationEngine';
import { HouseArt, RarityBadge, VehicleArt } from '../GameArt';
import {
  Armchair,
  BedDouble,
  Car,
  Droplets,
  Fuel,
  Home,
  KeyRound,
  PartyPopper,
  Search,
  Shield,
  Shirt,
  UserCheck,
  Wrench,
} from 'lucide-react';

interface AssetsBoutiqueViewProps {
  mode: 'houses' | 'vehicles' | 'boutique';
  state: GameState;
  onHomeAction: (action: 'sleep' | 'shower') => { ok: boolean; message: string };
  onLeaseOrBuyProperty: (
    propertyId: string,
    action: 'rent' | 'buy' | 'move_in' | 'sell' | 'lease_npc' | 'end_lease'
  ) => { ok: boolean; message: string };
  onBuyFurniture: (furnitureId: string) => { ok: boolean; message: string };
  onBuyVehicle: (optionId: string) => { ok: boolean; message: string };
  onMaintainVehicle: (
    vehicleId: string,
    action: 'refuel' | 'repair' | 'insure' | 'activate' | 'assign_driver' | 'remove_driver'
  ) => { ok: boolean; message: string };
  onBuyOrEquipBoutique: (itemId: string) => { ok: boolean; message: string };
  onSetOutfit: (outfit: OutfitType) => void;
  onHostHouseParty: () => { ok: boolean; message: string };
}

export const AssetsBoutiqueView: React.FC<AssetsBoutiqueViewProps> = ({
  mode,
  state,
  onHomeAction,
  onLeaseOrBuyProperty,
  onBuyFurniture,
  onBuyVehicle,
  onMaintainVehicle,
  onBuyOrEquipBoutique,
  onSetOutfit,
  onHostHouseParty,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [dealerFilter, setDealerFilter] = useState<'all' | 'New Showroom' | 'Home-Used (Second-Hand)'>('all');
  const [groupFilter, setGroupFilter] = useState<'all' | 'everyday' | 'luxury' | 'commercial'>('all');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [houseTab, setHouseTab] = useState<'all' | 'rent' | 'buy' | 'luxury'>('all');
  const [houseSearch, setHouseSearch] = useState('');

  if (mode === 'houses') {
    const currentProp = PROPERTY_CATALOG.find((p) => p.id === state.residence.propertyId);
    const ownedFurniture = state.ownedFurnitureIds || [];
    const totalComfort = ownedFurniture.reduce((acc, fid) => {
      const f = FURNITURE_CATALOG.find((x) => x.id === fid);
      return acc + (f?.comfortBonus || 0);
    }, 0);
    const totalStatus = ownedFurniture.reduce((acc, fid) => {
      const f = FURNITURE_CATALOG.find((x) => x.id === fid);
      return acc + (f?.statusBonus || 0);
    }, 0);

    const filteredProperties = PROPERTY_CATALOG.filter((prop) => {
      const isOwned = state.ownedProperties.includes(prop.id);
      const isCurrent = state.residence.propertyId === prop.id;
      const tabOk =
        houseTab === 'all'
          ? true
          : houseTab === 'rent'
            ? !isOwned && !isCurrent
            : houseTab === 'buy'
              ? !isOwned
              : prop.buyPriceGhs >= 250000;
      const q = houseSearch.trim().toLowerCase();
      const hoodName = getNeighborhood(prop.neighborhoodId).name.toLowerCase();
      const searchOk =
        !q ||
        prop.name.toLowerCase().includes(q) ||
        prop.type.toLowerCase().includes(q) ||
        hoodName.includes(q);
      return tabOk && searchOk;
    });

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-300 rounded-3xl p-5 shadow-lg text-white">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <Home className="w-6 h-6 text-amber-200" /> Houses, Rent & Furniture
          </h1>
          <p className="text-xs text-emerald-50 mt-1">
            Rent a room, buy your own Accra house, furnish it nicely, host house parties, or rent extra houses to tenants.
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Current Residence */}
        <div className="bg-white border-2 border-emerald-300 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div className="flex items-start gap-3">
            <HouseArt propertyType={currentProp?.type || 'Single Room'} className="w-14 h-12" />
            <div>
              <div className="text-xs text-emerald-700 font-bold">
                Your Current Home · {currentProp ? getNeighborhood(currentProp.neighborhoodId).name : 'Accra'}
              </div>
              <h2 className="text-lg font-extrabold text-[#1C1611] mt-0.5">{currentProp?.name || 'Starter Home'}</h2>
              <p className="text-xs text-[#5C4F42] mt-1">
                {state.residence.owned
                  ? 'You own this house (GH₵ 0 rent)'
                  : state.residence.isFamilyHome
                    ? 'Staying at Family House (GH₵ 0 rent)'
                    : `Rent: ${formatGhs(state.residence.weeklyRentGhs)} per cycle`}{' '}
                · Comfort +{totalComfort} · Respect +{totalStatus}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const r = onHomeAction('sleep');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <BedDouble className="w-4 h-4" /> Take Rest
            </button>
            <button
              type="button"
              onClick={() => {
                const r = onHomeAction('shower');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press min-h-[44px] px-4 rounded-xl bg-sky-100 border border-sky-300 hover:bg-sky-200 text-sky-900 font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Droplets className="w-4 h-4 text-sky-600" /> Take Shower
            </button>
            <button
              type="button"
              onClick={() => {
                const r = onHostHouseParty();
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press min-h-[44px] px-4 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <PartyPopper className="w-4 h-4" /> House Party (GH₵ 350)
            </button>
          </div>
        </div>

        {/* Furnishing Showroom */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
            <Armchair className="w-4 h-4 text-amber-600" /> Home Furniture ({ownedFurniture.length}/{FURNITURE_CATALOG.length} Bought)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {FURNITURE_CATALOG.map((item) => {
              const owned = ownedFurniture.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white border-2 border-amber-200/80 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-700 font-bold">{item.category}</span>
                      <span className="font-mono tabular-nums text-[#5C4F42] font-semibold">
                        +{item.comfortBonus} Comfort · +{item.statusBonus} Respect
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{item.name}</h3>
                    <p className="text-xs text-[#5C4F42] mt-1">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={owned}
                    onClick={() => {
                      const r = onBuyFurniture(item.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[42px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-emerald-50 disabled:border disabled:border-emerald-300 disabled:text-emerald-700 text-[#1C1611] font-extrabold text-xs font-mono tabular-nums"
                  >
                    {owned ? 'Already in Home' : `Buy Furniture · ${formatGhs(item.priceGhs)}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Property Market with Search + Category Tabs */}
        <div className="space-y-3">
          <div className="bg-white border-2 border-amber-200 rounded-2xl p-3.5 space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#1C1611]">Accra Houses & Apartments</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={houseSearch}
                  onChange={(e) => setHouseSearch(e.target.value)}
                  placeholder="Search area or house type (e.g. East Legon, Osu, Mansion)..."
                  className="w-full min-h-[42px] pl-9 pr-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611]"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'rent', label: 'Rentals' },
                    { id: 'buy', label: 'For Sale' },
                    { id: 'luxury', label: 'Luxury' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHouseTab(t.id)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border ${
                      houseTab === t.id
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProperties.map((prop) => {
              const hood = getNeighborhood(prop.neighborhoodId);
              const isCurrent = state.residence.propertyId === prop.id;
              const isOwned = state.ownedProperties.includes(prop.id);
              const lease = (state.propertyLeases || []).find((l) => l.propertyId === prop.id);
              const sellValue = Math.round(prop.buyPriceGhs * 0.9);
              const rarity = getRarityTier(prop.buyPriceGhs);

              return (
                <div
                  key={prop.id}
                  className={`bg-white ${rarity.cardBorderClass} rounded-2xl p-4 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <HouseArt propertyType={prop.type} className="w-14 h-12" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <RarityBadge priceGhs={prop.buyPriceGhs} />
                          {isCurrent && <span className="text-xs text-emerald-700 font-extrabold">Living Here</span>}
                          {isOwned && !isCurrent && <span className="text-xs text-sky-700 font-extrabold">Owned</span>}
                        </div>
                        <h3 className="text-base font-extrabold text-[#1C1611] mt-1">{prop.name}</h3>
                        <div className="text-xs text-amber-700 font-semibold">{hood.name} · {prop.type}</div>
                      </div>
                    </div>

                    <p className="text-xs text-[#5C4F42]">{prop.description}</p>
                    {lease && (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2 text-xs text-emerald-900 flex items-center justify-between">
                        <span>Tenant: <strong>{lease.tenantName}</strong></span>
                        <span className="font-mono tabular-nums font-bold">+{formatGhs(lease.rentPerCycleGhs)}/cycle</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-amber-100">
                    {!isOwned && !isCurrent && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onLeaseOrBuyProperty(prop.id, 'rent');
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press flex-1 min-h-[42px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-300 hover:bg-amber-50 text-xs font-mono font-bold text-[#1C1611]"
                      >
                        Rent {formatGhs(prop.weeklyRentGhs)}
                      </button>
                    )}

                    {!isOwned ? (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onLeaseOrBuyProperty(prop.id, 'buy');
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press flex-1 min-h-[42px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-mono font-extrabold text-[#1C1611]"
                      >
                        Buy {formatGhs(prop.buyPriceGhs)}
                      </button>
                    ) : (
                      <>
                        {!isCurrent && !lease && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onLeaseOrBuyProperty(prop.id, 'move_in');
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press flex-1 min-h-[42px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-extrabold text-[#1C1611]"
                          >
                            Move In
                          </button>
                        )}
                        {!isCurrent && !lease && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onLeaseOrBuyProperty(prop.id, 'lease_npc');
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press flex-1 min-h-[42px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1"
                          >
                            <KeyRound className="w-3.5 h-3.5" /> Rent to Tenant
                          </button>
                        )}
                        {lease && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onLeaseOrBuyProperty(prop.id, 'end_lease');
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press flex-1 min-h-[42px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-300 text-xs font-bold text-[#1C1611]"
                          >
                            Remove Tenant
                          </button>
                        )}
                        {!isCurrent && !lease && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onLeaseOrBuyProperty(prop.id, 'sell');
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press min-h-[42px] px-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-xs font-mono font-bold"
                          >
                            Sell ({formatGhs(sellValue)})
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'vehicles') {
    const fuelMult = (state.activeWorldEvents || []).reduce((acc, ev) => acc * ev.fuelPriceMultiplier, 1);
    const refuelCost = Math.round(120 * fuelMult);
    const highestBizLevel = state.businesses.reduce((m, b) => Math.max(m, b.level || 1), 0);
    const fleetBizMult = 1 + highestBizLevel * 0.12;
    const filteredDealership = VEHICLE_CATALOG.filter((v) => {
      const condMatch = dealerFilter === 'all' || v.conditionLabel === dealerFilter;
      const groupMatch = groupFilter === 'all' || v.vehicleGroup === groupFilter;
      const q = vehicleSearch.trim().toLowerCase();
      const searchOk =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q);
      return condMatch && groupMatch && searchOk;
    });

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-rose-500 to-red-600 border-2 border-rose-300 rounded-3xl p-5 shadow-lg text-white">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <Car className="w-6 h-6 text-amber-200" /> Cars, Trotros & Garage
          </h1>
          <p className="text-xs text-rose-50 mt-1">
            Buy brand-new or home-used rides in Accra. Drive yourself or put a driver on trotros, bikes, and taxis to make daily money.
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Owned Vehicles & Fleet */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Your Garage & Fleet ({state.vehicles.length})</h2>
          {state.vehicles.length === 0 ? (
            <div className="bg-white border-2 border-amber-200 rounded-2xl p-4 text-xs text-[#5C4F42]">
              You have no vehicle yet. Pick a ride below!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.vehicles.map((veh) => {
                const isActive = state.activeVehicleId === veh.id;
                const hasDriver = Boolean(veh.assignedDriverNpcId);
                const tpl = VEHICLE_CATALOG.find((v) => v.id === veh.optionId);
                const rarity = getRarityTier(tpl?.priceGhs || 20000);
                return (
                  <div
                    key={veh.id}
                    className={`bg-white ${rarity.cardBorderClass} rounded-2xl p-4 space-y-3 ${
                      isActive ? 'ring-2 ring-amber-400' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <VehicleArt category={veh.category} className="w-14 h-11" />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <RarityBadge priceGhs={tpl?.priceGhs || 20000} />
                            <span className="text-[11px] text-amber-700 font-bold">
                              {veh.conditionLabel} · {veh.category.toUpperCase()}
                            </span>
                          </div>
                          <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{veh.name}</h3>
                          <div className="text-xs text-[#5C4F42] mt-0.5 font-mono tabular-nums">
                            Fuel {Math.round(veh.fuelPercent)}% · Condition {Math.round(veh.conditionPercent)}% ·{' '}
                            {veh.insured ? 'Insured' : 'No Insurance'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const r = onMaintainVehicle(veh.id, 'activate');
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className={`game-press min-h-[40px] px-3 rounded-xl text-xs font-extrabold shrink-0 ${
                          isActive
                            ? 'bg-amber-400 text-[#1C1611]'
                            : 'bg-[#FBF6EC] border border-amber-300 text-[#1C1611]'
                        }`}
                      >
                        {isActive ? 'Driving Now' : 'Drive This'}
                      </button>
                    </div>

                    {hasDriver && (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2.5 text-xs text-emerald-900 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span>
                            Driver: <strong>{veh.assignedDriverName}</strong> (Net{' '}
                            {formatGhs(Math.max(8, veh.commercialHourlyGrossGhs * fleetBizMult - veh.driverHourlyWageGhs) * 2)}
                            /2m)
                          </span>
                          <span className="font-mono tabular-nums font-bold">Total {formatGhs(veh.totalFleetEarnedGhs)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-emerald-700 font-bold">
                          <span>Driver Payout Timer</span>
                          <span>
                            {Math.max(
                              0,
                              Math.ceil((120 - (veh.cycleProgressGameMinutes || 0)) / Math.max(1, state.speedMultiplier))
                            )}
                            s left ({Math.min(100, Math.round(((veh.cycleProgressGameMinutes || 0) / 120) * 100))}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{
                              width: `${Math.min(100, Math.round(((veh.cycleProgressGameMinutes || 0) / 120) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {veh.category !== 'bicycle' && (
                        <button
                          type="button"
                          onClick={() => {
                            const r = onMaintainVehicle(veh.id, 'refuel');
                            setFeedback({ ok: r.ok, text: r.message });
                          }}
                          className="game-press min-h-[42px] px-2 rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-amber-400 text-xs font-bold text-[#1C1611] flex items-center justify-center gap-1"
                        >
                          <Fuel className="w-3.5 h-3.5 text-amber-600" /> Fuel ({formatGhs(refuelCost)})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const r = onMaintainVehicle(veh.id, 'repair');
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press min-h-[42px] px-2 rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-sky-400 text-xs font-bold text-[#1C1611] flex items-center justify-center gap-1"
                      >
                        <Wrench className="w-3.5 h-3.5 text-sky-600" /> Fix (GH₵ 180)
                      </button>
                      {!veh.insured && veh.category !== 'bicycle' && (
                        <button
                          type="button"
                          onClick={() => {
                            const r = onMaintainVehicle(veh.id, 'insure');
                            setFeedback({ ok: r.ok, text: r.message });
                          }}
                          className="game-press min-h-[42px] px-2 rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-emerald-400 text-xs font-bold text-[#1C1611] flex items-center justify-center gap-1"
                        >
                          <Shield className="w-3.5 h-3.5 text-emerald-600" /> Insure (GH₵ 350)
                        </button>
                      )}
                      {veh.category !== 'bicycle' && (
                        <button
                          type="button"
                          onClick={() => {
                            const r = onMaintainVehicle(veh.id, hasDriver ? 'remove_driver' : 'assign_driver');
                            setFeedback({ ok: r.ok, text: r.message });
                          }}
                          className={`game-press min-h-[42px] px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 ${
                            hasDriver
                              ? 'bg-rose-100 border-rose-300 text-rose-800'
                              : 'bg-emerald-100 border-emerald-300 text-emerald-800'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" /> {hasDriver ? 'Drop Driver' : 'Put Driver'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Car Mart with Search + Filters */}
        <div className="space-y-3">
          <div className="bg-white border-2 border-rose-200 rounded-2xl p-3.5 space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#1C1611]">Spintex Showrooms & Abossey Okai Car Lots</h2>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Search cars, bikes, or trotros (e.g. Corolla, G-Wagon, Sprinter)..."
                className="w-full min-h-[42px] pl-9 pr-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1 p-1 bg-[#FBF6EC] border border-amber-200 rounded-xl overflow-x-auto">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'everyday', label: 'Everyday' },
                    { id: 'luxury', label: 'Luxury' },
                    { id: 'commercial', label: 'Commercial' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGroupFilter(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                      groupFilter === g.id ? 'bg-rose-500 text-white' : 'text-[#5C4F42]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-1 p-1 bg-[#FBF6EC] border border-amber-200 rounded-xl overflow-x-auto">
                {(['all', 'New Showroom', 'Home-Used (Second-Hand)'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setDealerFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                      dealerFilter === f ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42]'
                    }`}
                  >
                    {f === 'all' ? 'All Cond.' : f === 'New Showroom' ? 'New' : 'Home-Used'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDealership.map((opt) => {
              const rarity = getRarityTier(opt.priceGhs);
              return (
                <div
                  key={opt.id}
                  className={`bg-white ${rarity.cardBorderClass} rounded-2xl p-4 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <VehicleArt category={opt.category} className="w-14 h-11" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <RarityBadge priceGhs={opt.priceGhs} />
                          <span className="text-[11px] text-[#5C4F42] font-semibold">
                            {opt.conditionLabel === 'New Showroom' ? 'Brand New' : 'Home-Used'}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{opt.name}</h3>
                        <div className="text-[11px] text-rose-700 uppercase font-bold">
                          {opt.vehicleGroup} · {opt.category}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[#5C4F42]">{opt.description}</p>
                    <div className="text-[11px] text-[#5C4F42] font-mono tabular-nums flex flex-wrap gap-2">
                      <span className="text-amber-700 font-bold">+{opt.prestige} Respect</span>
                      {opt.commercialHourlyGrossGhs > 0 && (
                        <span className="text-emerald-700 font-bold">
                          · Driver Pays ~{formatGhs(opt.commercialHourlyGrossGhs * 2)}/2m
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onBuyVehicle(opt.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs font-mono tabular-nums shadow-[0_3px_0_0_rgba(180,83,9,0.4)]"
                  >
                    Buy · {formatGhs(opt.priceGhs)}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Boutique
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-br from-fuchsia-500 to-purple-600 border-2 border-fuchsia-300 rounded-3xl p-5 shadow-lg text-white">
        <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
          <Shirt className="w-6 h-6 text-amber-200" /> Accra Fashion & Boutique
        </h1>
        <p className="text-xs text-fuchsia-50 mt-1">
          Buy sharp Ghanaian clothes and chains. Any outfit you wear shows up right on your character!
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {BOUTIQUE_CATALOG.map((item) => {
          const owned = state.ownedBoutiqueIds.includes(item.id);
          const equipped = item.outfitValue && state.profile.appearance.outfit === item.outfitValue;
          const rarity = getRarityTier(item.priceGhs);
          return (
            <div
              key={item.id}
              className={`bg-white ${rarity.cardBorderClass} rounded-2xl p-4 flex flex-col justify-between gap-4`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-fuchsia-700 font-bold">{item.category}</span>
                  <RarityBadge priceGhs={item.priceGhs} />
                </div>
                <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{item.name}</h3>
                <p className="text-xs text-[#5C4F42] mt-1">{item.description}</p>
                <div className="text-[11px] text-emerald-700 font-bold mt-2">
                  +{item.charismaBoost} Charm · +{item.mentalBoost} Mood
                </div>
              </div>

              {owned && item.outfitValue ? (
                <button
                  type="button"
                  disabled={Boolean(equipped)}
                  onClick={() => onSetOutfit(item.outfitValue!)}
                  className="game-press w-full min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-200 disabled:text-stone-500 text-white font-extrabold text-xs"
                >
                  {equipped ? 'Wearing Now' : 'Put On Outfit'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const r = onBuyOrEquipBoutique(item.id);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs font-mono tabular-nums"
                >
                  Buy & Wear · {formatGhs(item.priceGhs)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
