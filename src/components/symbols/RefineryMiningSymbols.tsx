import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * Refinery / Hydrometallurgical Reactor (Reactor Químico / Lixiviación / Autoclave)
 */
export const SvgRefineryReactor: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 130" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Agitator drive motor on top */}
    <rect x="41" y="4" width="18" height="14" rx="2" fill="#475569" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="45" y="18" width="10" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.2} />
    {/* Domed vessel body */}
    <path
      d="M 22 40 C 22 24, 78 24, 78 40 L 78 95 C 78 112, 22 112, 22 95 Z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth={strokeWidth}
    />
    {/* External heating/cooling jacket */}
    <path
      d="M 16 48 L 22 48 L 22 92 L 16 92 Z"
      fill="#FED7AA"
      stroke={strokeColor}
      strokeWidth={1.5}
    />
    <path
      d="M 78 48 L 84 48 L 84 92 L 78 92 Z"
      fill="#FED7AA"
      stroke={strokeColor}
      strokeWidth={1.5}
    />
    {/* Internal agitator shaft & dual turbine impellers */}
    <line x1="50" y1="26" x2="50" y2="94" stroke={strokeColor} strokeWidth={2.2} />
    <path d="M 34 62 L 66 62" stroke={strokeColor} strokeWidth={2.5} />
    <path d="M 32 88 L 68 88" stroke={strokeColor} strokeWidth={2.5} />
    {/* Internal coil hint */}
    <path d="M 28 52 Q 50 56 72 52 M 28 74 Q 50 78 72 74" stroke="#EA580C" strokeWidth={1.2} strokeDasharray="3 2" fill="none" />
    {/* Top feed & reagent nozzles */}
    <line x1="30" y1="14" x2="30" y2="30" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="70" y1="14" x2="70" y2="30" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Bottom discharge nozzle */}
    <line x1="50" y1="108" x2="50" y2="124" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Support legs */}
    <line x1="28" y1="102" x2="22" y2="124" stroke={strokeColor} strokeWidth={2.5} />
    <line x1="72" y1="102" x2="78" y2="124" stroke={strokeColor} strokeWidth={2.5} />
  </svg>
);

/**
 * Industrial Steam Boiler (Caldero Industrial)
 */
export const SvgRefineryBoiler: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Exhaust chimney / stack on right */}
    <rect x="100" y="6" width="14" height="34" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="98" y1="6" x2="116" y2="6" stroke={strokeColor} strokeWidth={2} />
    {/* Steam dome on top */}
    <path d="M 52 38 L 52 24 C 52 18, 76 18, 76 24 L 76 38" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="64" y1="19" x2="64" y2="6" stroke="#DC2626" strokeWidth={2} />
    {/* Main horizontal pressure drum */}
    <rect x="26" y="38" width="94" height="44" rx="14" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Fire tubes / internal furnace */}
    <rect x="34" y="48" width="76" height="10" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth={1.2} />
    <line x1="36" y1="65" x2="108" y2="65" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 2" />
    <line x1="36" y1="72" x2="108" y2="72" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 2" />
    {/* Front burner assembly (left) */}
    <rect x="8" y="48" width="18" height="22" rx="2" fill="#DC2626" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="17" cy="59" r="4" fill="#FDE047" />
    {/* Support saddles */}
    <path d="M 40 82 L 36 94 L 52 94 L 48 82 Z" fill="#475569" stroke={strokeColor} strokeWidth={1.2} />
    <path d="M 92 82 L 88 94 L 104 94 L 100 82 Z" fill="#475569" stroke={strokeColor} strokeWidth={1.2} />
    {/* Water inlet at bottom right */}
    <line x1="120" y1="70" x2="134" y2="70" stroke="#0284C7" strokeWidth={2} />
  </svg>
);

/**
 * CIL Tank (Tanque CIL — Carbon-in-Leach)
 */
export const SvgTankCIL: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Agitator drive bridge and motor */}
    <line x1="12" y1="22" x2="88" y2="22" stroke={strokeColor} strokeWidth={2.5} />
    <rect x="42" y="6" width="16" height="16" rx="2" fill="#475569" stroke={strokeColor} strokeWidth={1.5} />
    {/* Main large flat-bottom cylindrical CIL tank */}
    <rect x="16" y="24" width="68" height="82" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Slurry level */}
    <line x1="18" y1="36" x2="82" y2="36" stroke="#D97706" strokeWidth={1.5} strokeDasharray="3 2" />
    {/* Dual axial impellers */}
    <line x1="50" y1="22" x2="50" y2="92" stroke={strokeColor} strokeWidth={2.2} />
    <line x1="34" y1="58" x2="66" y2="58" stroke={strokeColor} strokeWidth={2.5} />
    <line x1="34" y1="88" x2="66" y2="88" stroke={strokeColor} strokeWidth={2.5} />
    {/* Interstage carbon retention screen (cylindrical mesh near right wall) */}
    <rect x="67" y="34" width="12" height="32" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} strokeDasharray="2 1" />
    {/* Air/Oxygen sparger at bottom */}
    <path d="M 4 98 L 36 98" stroke="#0891B2" strokeWidth={2} />
    <circle cx="30" cy="95" r="2" fill="#0891B2" />
    <circle cx="42" cy="95" r="2" fill="#0891B2" />
    {/* Activated carbon dots */}
    <circle cx="28" cy="70" r="2" fill="#1E293B" />
    <circle cx="38" cy="48" r="2" fill="#1E293B" />
    <circle cx="60" cy="74" r="2" fill="#1E293B" />
    {/* Badge label CIL */}
    <rect x="26" y="106" width="48" height="12" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth={1} />
    <text x="50" y="115" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#92400E" fontFamily="sans-serif">
      CIL
    </text>
  </svg>
);

/**
 * CIP Tank (Tanque CIP — Carbon-in-Pulp)
 */
export const SvgTankCIP: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Agitator drive bridge & motor */}
    <line x1="12" y1="22" x2="88" y2="22" stroke={strokeColor} strokeWidth={2.5} />
    <rect x="42" y="6" width="16" height="16" rx="2" fill="#334155" stroke={strokeColor} strokeWidth={1.5} />
    {/* Main CIP tank body */}
    <rect x="16" y="24" width="68" height="82" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Pulp level */}
    <line x1="18" y1="36" x2="82" y2="36" stroke="#2563EB" strokeWidth={1.5} strokeDasharray="3 2" />
    {/* Agitator shaft + blades */}
    <line x1="50" y1="22" x2="50" y2="90" stroke={strokeColor} strokeWidth={2.2} />
    <line x1="34" y1="84" x2="66" y2="84" stroke={strokeColor} strokeWidth={2.5} />
    {/* Kambalda / Mechanically swept interstage screen */}
    <rect x="66" y="34" width="14" height="36" rx="1" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={1.5} strokeDasharray="2 1" />
    {/* Carbon transfer airlift pipe going up */}
    <path d="M 28 96 L 28 14 L 10 14" stroke="#1E293B" strokeWidth={2} fill="none" />
    {/* Dense activated carbon granules */}
    <circle cx="38" cy="54" r="2.2" fill="#0F172A" />
    <circle cx="58" cy="64" r="2.2" fill="#0F172A" />
    <circle cx="36" cy="72" r="2.2" fill="#0F172A" />
    <circle cx="62" cy="80" r="2.2" fill="#0F172A" />
    {/* Badge label CIP */}
    <rect x="26" y="106" width="48" height="12" rx="2" fill="#DBEAFE" stroke="#2563EB" strokeWidth={1} />
    <text x="50" y="115" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1E40AF" fontFamily="sans-serif">
      CIP
    </text>
  </svg>
);

/**
 * Mining Haul Truck (Camión Minero / Camioncito de Acarreo)
 */
export const SvgHaulTruck: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 85" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Ore pile in dump bed */}
    <path d="M 18 28 Q 46 8 78 28 Z" fill="#D6D3D1" stroke="#78716C" strokeWidth={1.5} />
    {/* Dump bed / tolva with front canopy */}
    <path
      d="M 10 26 L 80 26 L 98 18 L 100 26 L 84 56 L 18 56 Z"
      fill="#FACC15"
      stroke={strokeColor}
      strokeWidth={strokeWidth}
    />
    {/* Bed ribs */}
    <line x1="34" y1="27" x2="34" y2="55" stroke={strokeColor} strokeWidth={1.2} />
    <line x1="56" y1="27" x2="56" y2="55" stroke={strokeColor} strokeWidth={1.2} />
    {/* Operator cab on right */}
    <path d="M 86 30 L 112 30 L 118 46 L 118 58 L 84 58 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Windshield */}
    <polygon points="94,34 109,34 113,44 94,44" fill="#BAE6FD" stroke={strokeColor} strokeWidth={1.2} />
    {/* Chassis bar */}
    <rect x="20" y="56" width="96" height="8" rx="1" fill="#475569" stroke={strokeColor} strokeWidth={1.2} />
    {/* Rear big tire */}
    <circle cx="38" cy="66" r="14" fill="#1E293B" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="38" cy="66" r="6" fill="#CBD5E1" />
    {/* Front big tire */}
    <circle cx="96" cy="66" r="14" fill="#1E293B" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="96" cy="66" r="6" fill="#CBD5E1" />
  </svg>
);

/**
 * Compact Utility / Mine Dump Truck (Camión TICO / Volquete Liviano)
 */
export const SvgTicoTruck: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 115 75" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Ore / Cargo mound */}
    <path d="M 14 28 Q 36 16 62 28 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth={1.2} />
    {/* Compact truck bed */}
    <rect x="10" y="28" width="56" height="22" rx="2" fill="#E0F2FE" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="28" y1="28" x2="28" y2="50" stroke={strokeColor} strokeWidth={1} />
    <line x1="46" y1="28" x2="46" y2="50" stroke={strokeColor} strokeWidth={1} />
    {/* Compact rounded TICO-style cab */}
    <path
      d="M 66 22 L 92 22 L 104 38 L 104 54 L 66 54 Z"
      fill="#38BDF8"
      stroke={strokeColor}
      strokeWidth={strokeWidth}
    />
    {/* Cab window */}
    <polygon points="72,26 89,26 98,37 72,37" fill="#FFFFFF" stroke={strokeColor} strokeWidth={1.2} />
    {/* Bumper & chassis */}
    <rect x="14" y="50" width="90" height="6" rx="1" fill="#334155" />
    {/* Compact wheels */}
    <circle cx="30" cy="58" r="10" fill="#1E293B" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="30" cy="58" r="4" fill="#E2E8F0" />
    <circle cx="84" cy="58" r="10" fill="#1E293B" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="84" cy="58" r="4" fill="#E2E8F0" />
    {/* TICO badge */}
    <text x="38" y="43" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0369A1" fontFamily="sans-serif">
      TICO
    </text>
  </svg>
);

/**
 * Mobile Track-Mounted Crusher (Lokotrack — Chancadora Móvil sobre Orugas)
 */
export const SvgLokotrack: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 170 95" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed hopper on left */}
    <path d="M 8 18 L 54 18 L 46 42 L 16 42 Z" fill="#FEF3C7" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Crusher unit & diesel engine housing in center */}
    <rect x="46" y="28" width="52" height="32" rx="2" fill="#F97316" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="54" y="34" width="20" height="14" fill={fillColor} stroke={strokeColor} strokeWidth={1.2} />
    <circle cx="84" cy="42" r="7" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    {/* Inclined folding discharge conveyor to right */}
    <path d="M 94 52 L 156 26 L 160 34 L 98 60 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="158" cy="30" r="5" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Main steel frame */}
    <rect x="18" y="58" width="90" height="10" rx="2" fill="#334155" />
    {/* Crawler tracks (orugas) */}
    <rect x="20" y="68" width="84" height="18" rx="9" fill="#1E293B" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="30" cy="77" r="5" fill="#94A3B8" />
    <circle cx="52" cy="77" r="4" fill="#94A3B8" />
    <circle cx="72" cy="77" r="4" fill="#94A3B8" />
    <circle cx="94" cy="77" r="5" fill="#94A3B8" />
    {/* Label */}
    <text x="64" y="44" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#1E293B" fontFamily="sans-serif">
      LT
    </text>
  </svg>
);

/**
 * 2-Deck Vibrating Screen (Zaranda de 2 Decks)
 */
export const SvgScreen2Deck: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 135 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="rotate(-12 65 44)">
      {/* Side box body */}
      <rect x="18" y="18" width="92" height="36" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Deck 1 (Top coarse mesh) */}
      <line x1="20" y1="30" x2="108" y2="30" stroke="#1E40AF" strokeWidth={2.2} strokeDasharray="5 3" />
      {/* Deck 2 (Bottom medium mesh) */}
      <line x1="20" y1="44" x2="108" y2="44" stroke="#0891B2" strokeWidth={2} strokeDasharray="3 2" />
      {/* Vibrator mechanism on top */}
      <circle cx="64" cy="11" r="7" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
      {/* Discharge lips for Deck 1 and Deck 2 */}
      <line x1="110" y1="30" x2="120" y2="30" stroke="#1E40AF" strokeWidth={2} />
      <line x1="110" y1="44" x2="120" y2="44" stroke="#0891B2" strokeWidth={2} />
    </g>
    {/* Springs */}
    <path d="M 22 62 L 26 70 L 20 76 L 24 82" stroke="#64748B" strokeWidth={2} fill="none" />
    <path d="M 104 46 L 108 54 L 102 60 L 106 66" stroke="#64748B" strokeWidth={2} fill="none" />
    {/* Undersize hopper */}
    <path d="M 42 66 L 84 66 L 74 84 L 52 84 Z" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
    <text x="63" y="78" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#475569" fontFamily="sans-serif">
      2 DECK
    </text>
  </svg>
);

/**
 * 3-Deck Vibrating Screen (Zaranda de 3 Decks)
 */
export const SvgScreen3Deck: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="rotate(-12 68 48)">
      {/* Side box body (taller for 3 decks) */}
      <rect x="18" y="14" width="94" height="48" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Deck 1 */}
      <line x1="20" y1="26" x2="110" y2="26" stroke="#1E40AF" strokeWidth={2.2} strokeDasharray="5 3" />
      {/* Deck 2 */}
      <line x1="20" y1="39" x2="110" y2="39" stroke="#0891B2" strokeWidth={2} strokeDasharray="4 2" />
      {/* Deck 3 */}
      <line x1="20" y1="52" x2="110" y2="52" stroke="#059669" strokeWidth={1.8} strokeDasharray="2 2" />
      {/* Vibrator mechanism */}
      <circle cx="65" cy="8" r="7" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
      {/* 3 Discharge lips */}
      <line x1="112" y1="26" x2="122" y2="26" stroke="#1E40AF" strokeWidth={2} />
      <line x1="112" y1="39" x2="122" y2="39" stroke="#0891B2" strokeWidth={2} />
      <line x1="112" y1="52" x2="122" y2="52" stroke="#059669" strokeWidth={2} />
    </g>
    {/* Springs */}
    <path d="M 22 70 L 26 78 L 20 84 L 24 90" stroke="#64748B" strokeWidth={2} fill="none" />
    <path d="M 106 54 L 110 62 L 104 68 L 108 74" stroke="#64748B" strokeWidth={2} fill="none" />
    {/* Undersize hopper */}
    <path d="M 44 74 L 86 74 L 76 94 L 54 94 Z" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
    <text x="65" y="87" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#475569" fontFamily="sans-serif">
      3 DECK
    </text>
  </svg>
);

/**
 * ZAF — High-Frequency Fine Screen (Zaranda de Alta Frecuencia)
 */
export const SvgScreenZAF: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 120 95" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed distributor box at upper left */}
    <rect x="10" y="10" width="24" height="22" rx="2" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Steeply inclined high-frequency screen panels */}
    <path d="M 26 28 L 106 62 L 98 74 L 18 40 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="24" y1="33" x2="102" y2="66" stroke="#2563EB" strokeWidth={1.8} strokeDasharray="2 2" />
    {/* Dual high-frequency vibrator motors */}
    <circle cx="52" cy="28" r="6" fill="#2563EB" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="78" cy="39" r="6" fill="#2563EB" stroke={strokeColor} strokeWidth={1.5} />
    {/* Wash spray header */}
    <line x1="65" y1="14" x2="65" y2="34" stroke="#0284C7" strokeWidth={1.8} strokeDasharray="2 2" />
    {/* Fine slurry undersize pan */}
    <path d="M 26 52 L 88 76 L 68 90 L 36 90 Z" fill="#F1F5F9" stroke={strokeColor} strokeWidth={1.5} />
    <text x="53" y="84" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#1E40AF" fontFamily="sans-serif">
      ZAF
    </text>
  </svg>
);

/**
 * Rod Mill (Molino de Barras)
 */
export const SvgRodMill: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 170 85" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed trunnion (left) */}
    <rect x="10" y="34" width="16" height="17" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Long cylindrical rod mill drum (characteristic elongated L/D ratio) */}
    <rect x="26" y="18" width="112" height="49" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Internal steel rods representation (horizontal parallel bars) */}
    <line x1="34" y1="32" x2="130" y2="32" stroke="#64748B" strokeWidth={2.2} />
    <line x1="34" y1="42" x2="130" y2="42" stroke="#64748B" strokeWidth={2.2} />
    <line x1="34" y1="52" x2="130" y2="52" stroke="#64748B" strokeWidth={2.2} />
    {/* Girth gear / corona */}
    <rect x="116" y="13" width="9" height="59" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Discharge trunnion (right, wider open overflow) */}
    <rect x="138" y="31" width="18" height="23" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Motor block */}
    <rect x="112" y="74" width="18" height="9" rx="1" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Stub pipes */}
    <line x1="0" y1="42.5" x2="10" y2="42.5" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="156" y1="42.5" x2="170" y2="42.5" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Outokumpu / Outotec TankCell Flotation Cell (Celda Outokumpu)
 */
export const SvgOutokumpuCell: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Drive motor & V-belt guard on top */}
    <rect x="38" y="6" width="34" height="12" rx="2" fill="#475569" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="49" y="18" width="12" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.2} />
    {/* Peripheral annular concentrate launder */}
    <rect x="10" y="32" width="90" height="14" rx="2" fill="#FEF3C7" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Large circular cylindrical TankCell body */}
    <rect x="18" y="42" width="74" height="64" rx="3" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Inverted central froth crowder cone (signature TankCell feature) */}
    <path d="M 38 30 L 72 30 L 62 46 L 48 46 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
    {/* Agitator shaft + FreeFlow stator/rotor */}
    <line x1="55" y1="26" x2="55" y2="88" stroke={strokeColor} strokeWidth={2.5} />
    <rect x="39" y="84" width="32" height="10" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={1.5} />
    {/* Air feed line into hollow shaft */}
    <path d="M 16 14 L 38 14" stroke="#0891B2" strokeWidth={2} />
    {/* Feed inlet left & tailings dart box right */}
    <line x1="4" y1="74" x2="18" y2="74" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="92" y="70" width="12" height="22" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
    <text x="55" y="116" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#1E40AF" fontFamily="sans-serif">
      OUTOKUMPU
    </text>
  </svg>
);

/**
 * Hydrocyclone with Cyclowash (Hidrociclón con Cyclowash)
 */
export const SvgHydrocycloneCyclowash: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 85 125" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Vortex finder overflow elbow */}
    <path d="M 42 30 L 42 10 L 18 10" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Cylindrical body */}
    <rect x="26" y="30" width="32" height="24" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Feed inlet (left) */}
    <path d="M 6 40 L 26 40" stroke={strokeColor} strokeWidth={strokeWidth + 0.5} />
    {/* Upper cone */}
    <path d="M 26 54 L 58 54 L 50 82 L 34 82 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Cyclowash tangential wash-water injection chamber (signature blue ring!) */}
    <rect x="30" y="82" width="24" height="12" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth={2} />
    <line x1="54" y1="88" x2="78" y2="88" stroke="#0284C7" strokeWidth={2.5} />
    <text x="72" y="82" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#0369A1" fontFamily="sans-serif">
      CW
    </text>
    {/* Lower cone & apex */}
    <path d="M 34 94 L 50 94 L 46 112 L 38 112 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="38" y="112" width="8" height="9" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.2} />
  </svg>
);

/**
 * Recyclone — Dual-Stage Recirculating Cyclone System
 */
export const SvgRecyclone: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 130" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Primary cyclone (top left) */}
    <path d="M 35 24 L 35 10 L 14 10" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    <path d="M 6 34 L 22 34" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="22" y="24" width="26" height="20" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <path d="M 22 44 L 48 44 L 39 74 L 31 74 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Dilution / intermediate mixing chamber */}
    <rect x="26" y="74" width="36" height="14" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.5} />
    <line x1="6" y1="81" x2="26" y2="81" stroke="#0284C7" strokeWidth={2} />
    {/* Secondary / Recyclone stage (right/bottom) */}
    <rect x="64" y="54" width="26" height="18" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <path d="M 64 72 L 90 72 L 81 114 L 73 114 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Pipe from chamber to secondary cyclone */}
    <path d="M 62 81 L 64 62" stroke={strokeColor} strokeWidth={1.8} fill="none" />
    {/* Secondary overflow recirculation loop back up */}
    <path d="M 77 54 L 77 20 L 98 20" stroke="#EA580C" strokeWidth={2} strokeDasharray="3 2" fill="none" />
    {/* Final underflow */}
    <rect x="73" y="114" width="8" height="10" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.2} />
    <text x="55" y="128" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#1E40AF" fontFamily="sans-serif">
      RECYCLONE
    </text>
  </svg>
);

/**
 * Vibrating Feeder (Alimentador Vibratorio / Feeder)
 */
export const SvgVibratingFeeder: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 120 65" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed skirt */}
    <path d="M 14 8 L 54 8 L 50 22 L 18 22 Z" fill="#F1F5F9" stroke={strokeColor} strokeWidth={1.5} />
    {/* Inclined vibrating pan trough */}
    <path d="M 14 22 L 106 32 L 104 44 L 12 34 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Vibratory electromagnetic exciter */}
    <rect x="44" y="42" width="26" height="14" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={1.5} />
    {/* Coil springs */}
    <line x1="22" y1="36" x2="22" y2="58" stroke="#475569" strokeWidth={2} strokeDasharray="2 2" />
    <line x1="94" y1="44" x2="94" y2="60" stroke="#475569" strokeWidth={2} strokeDasharray="2 2" />
  </svg>
);

/**
 * Layer Utility Symbols: Water Addition, Air Addition, Electrical Power Point, Wear Sensor, pH Sensor, Vibration Sensor
 */
export const SvgWaterAdditionPoint: React.FC<RenderSvgProps> = ({
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 50 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M 25 6 C 25 6, 36 18, 36 25 A 11 11 0 1 1 14 25 C 14 18, 25 6, 25 6 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth={strokeWidth} />
    <line x1="25" y1="36" x2="25" y2="52" stroke="#0284C7" strokeWidth={2.5} />
    <path d="M 19 46 L 25 56 L 31 46 Z" fill="#0284C7" />
    <text x="25" y="28" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0369A1" fontFamily="sans-serif">H2O</text>
  </svg>
);

export const SvgAirAdditionPoint: React.FC<RenderSvgProps> = ({
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 54 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="27" cy="22" r="15" fill="#ECFEFF" stroke="#0891B2" strokeWidth={strokeWidth} />
    <text x="27" y="25" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0E7490" fontFamily="sans-serif">AIR</text>
    <line x1="27" y1="37" x2="27" y2="52" stroke="#0891B2" strokeWidth={2.2} strokeDasharray="3 2" />
    <path d="M 21 46 L 27 56 L 33 46 Z" fill="#0891B2" />
  </svg>
);

export const SvgElectricalPowerPoint: React.FC<RenderSvgProps> = ({
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 65" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="44" height="44" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth={strokeWidth} />
    <polygon points="33,14 20,32 29,32 26,46 40,28 31,28" fill="#D97706" stroke="#92400E" strokeWidth={1} />
    <text x="30" y="61" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#B45309" fontFamily="sans-serif">MCC / kW</text>
  </svg>
);

export const SvgWearSensor: React.FC<RenderSvgProps> = ({
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 68" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="30,6 52,22 44,46 16,46 8,22" fill="#FEE2E2" stroke="#DC2626" strokeWidth={strokeWidth} />
    <text x="30" y="28" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#991B1B" fontFamily="sans-serif">WEAR</text>
    <text x="30" y="38" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#DC2626" fontFamily="sans-serif">mm</text>
    <line x1="30" y1="46" x2="30" y2="62" stroke="#DC2626" strokeWidth={2} strokeDasharray="2 2" />
    <circle cx="30" cy="62" r="3.5" fill="#DC2626" />
  </svg>
);

export const SvgPhSensor: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#DC2626',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="28" r="18" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="12" y1="28" x2="48" y2="28" stroke={strokeColor} strokeWidth={1.5} />
    <text x="30" y="24" textAnchor="middle" fontSize="10" fontWeight="bold" fill={strokeColor} fontFamily="sans-serif">pH</text>
    <text x="30" y="39" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#475569" fontFamily="sans-serif">AIT</text>
    <line x1="30" y1="46" x2="30" y2="64" stroke={strokeColor} strokeWidth={2} />
    <circle cx="30" cy="64" r="3.5" fill={strokeColor} />
  </svg>
);

export const SvgVibrationSensor: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#DC2626',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="28" r="18" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <path d="M 16 28 L 21 20 L 26 36 L 31 18 L 36 34 L 40 26 L 44 28" stroke={strokeColor} strokeWidth={2} fill="none" />
    <line x1="30" y1="46" x2="30" y2="64" stroke={strokeColor} strokeWidth={2} />
    <circle cx="30" cy="64" r="3.5" fill={strokeColor} />
  </svg>
);
