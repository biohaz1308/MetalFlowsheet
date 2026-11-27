import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * Hydrofloat Cell (Celda Hydrofloat)
 * Exact match to the "Hydrofloat Cells" in the user's reference diagram!
 * Features:
 * - Large cylindrical vessel
 * - Conical bottom with coarse tails discharge
 * - Top inclined cover and overflow launder for concentrate
 * - Central drive motor / feed pipe
 */
export const SvgHydrofloatCell: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 130" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Motor & agitator drive on top */}
    <rect x="46" y="8" width="18" height="14" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Slanted top cover / froth launder roof */}
    <path d="M 18 36 L 92 26 L 94 40 L 18 48 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Concentrate discharge lip on right */}
    <path d="M 92 26 L 104 26 L 104 36 L 94 40" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Main cylindrical tank */}
    <rect x="22" y="44" width="66" height="42" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Slurry / froth interface line */}
    <line x1="24" y1="56" x2="86" y2="56" stroke="#D97706" strokeWidth={1.5} strokeDasharray="3 2" />
    {/* Lower conical bottom for coarse tails */}
    <path d="M 22 86 L 88 86 L 60 118 L 50 118 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Underflow discharge valve / nozzle */}
    <rect x="50" y="118" width="10" height="8" fill="#475569" stroke={strokeColor} strokeWidth={1.5} />
    {/* Central feed well shaft */}
    <line x1="55" y1="22" x2="55" y2="75" stroke={strokeColor} strokeWidth={2} />
    {/* Fluidized bed perforated distribution plate */}
    <line x1="32" y1="96" x2="78" y2="96" stroke="#64748B" strokeWidth={1.5} strokeDasharray="2 2" />
  </svg>
);

/**
 * Bank of Flotation Cells (Banco de Celdas)
 * Exactly as in the user's reference diagram ("Existing Concentrator"):
 * 3 conical/cylindrical cells cascaded in series with top froth concentrate lip and tailings discharge.
 */
export const SvgFlotationBank: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 160 85" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Cell 1 */}
    <g transform="translate(10, 10)">
      <path d="M 5 15 L 42 15 L 36 45 L 11 45 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      <path d="M 11 45 L 36 45 L 28 62 L 19 62 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Drive motor */}
      <rect x="18" y="4" width="11" height="11" rx="1" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
      <line x1="23.5" y1="15" x2="23.5" y2="40" stroke={strokeColor} strokeWidth={1.5} />
      {/* Froth lip */}
      <path d="M 40 18 L 47 18 L 47 25" stroke={strokeColor} strokeWidth={1.5} fill="none" />
    </g>

    {/* Cell 2 */}
    <g transform="translate(56, 10)">
      <path d="M 5 15 L 42 15 L 36 45 L 11 45 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      <path d="M 11 45 L 36 45 L 28 62 L 19 62 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Drive motor */}
      <rect x="18" y="4" width="11" height="11" rx="1" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
      <line x1="23.5" y1="15" x2="23.5" y2="40" stroke={strokeColor} strokeWidth={1.5} />
      {/* Froth lip */}
      <path d="M 40 18 L 47 18 L 47 25" stroke={strokeColor} strokeWidth={1.5} fill="none" />
    </g>

    {/* Cell 3 */}
    <g transform="translate(102, 10)">
      <path d="M 5 15 L 42 15 L 36 45 L 11 45 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      <path d="M 11 45 L 36 45 L 28 62 L 19 62 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Drive motor */}
      <rect x="18" y="4" width="11" height="11" rx="1" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
      <line x1="23.5" y1="15" x2="23.5" y2="40" stroke={strokeColor} strokeWidth={1.5} />
      {/* Concentrate collection launder connecting right */}
      <path d="M 40 18 L 52 18 L 52 28" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    </g>

    {/* Inter-cell connection boxes */}
    <rect x="49" y="38" width="10" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1} />
    <rect x="95" y="38" width="10" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1} />

    {/* Overall concentrate common trough line on top */}
    <path d="M 47 25 L 152 25" stroke="#D97706" strokeWidth={1.5} strokeDasharray="3 2" />
  </svg>
);

/**
 * Single Mechanical Flotation Cell (Celda de Flotación Mecánica)
 */
export const SvgMechanicalCell: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Motor on top */}
    <rect x="42" y="8" width="16" height="16" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Air inlet hose to shaft */}
    <path d="M 30 16 L 42 16" stroke="#0891B2" strokeWidth={2} />
    {/* Agitator shaft */}
    <line x1="50" y1="24" x2="50" y2="78" stroke={strokeColor} strokeWidth={2.5} />
    {/* Rotor impeller blades */}
    <rect x="36" y="78" width="28" height="8" rx="1" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Upper froth launders on left & right */}
    <path d="M 12 36 L 24 36 L 24 48 L 12 48 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <path d="M 76 36 L 88 36 L 88 48 L 76 48 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Main tank cell body */}
    <path d="M 24 36 L 76 36 L 70 82 L 30 82 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Conical sump / dart valve bottom */}
    <path d="M 30 82 L 70 82 L 58 102 L 42 102 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="44" y="102" width="12" height="6" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
    {/* Froth bubbles representation */}
    <circle cx="36" cy="42" r="3" fill="#FEF08A" stroke="#D97706" strokeWidth={1} />
    <circle cx="50" cy="40" r="3.5" fill="#FEF08A" stroke="#D97706" strokeWidth={1} />
    <circle cx="64" cy="42" r="3" fill="#FEF08A" stroke="#D97706" strokeWidth={1} />
  </svg>
);

/**
 * Column Flotation Cell (Celda Columna)
 */
export const SvgColumnCell: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 70 140" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Internal wash water spray header at top */}
    <path d="M 10 26 L 60 26" stroke="#0284C7" strokeWidth={2} strokeDasharray="2 2" />
    <line x1="35" y1="12" x2="35" y2="26" stroke="#0284C7" strokeWidth={2} />
    {/* Top overflow launder */}
    <path d="M 12 18 L 58 18 L 58 30 L 12 30 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Concentrate discharge lip */}
    <path d="M 58 24 L 68 24 L 68 34" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Tall cylindrical column body */}
    <rect x="18" y="30" width="34" height="85" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Feed inlet at 1/3 height from top */}
    <path d="M 4 52 L 18 52" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Air sparger at bottom */}
    <rect x="22" y="105" width="26" height="5" fill="#0891B2" stroke={strokeColor} strokeWidth={1} />
    <path d="M 6 107 L 22 107" stroke="#0891B2" strokeWidth={2} />
    {/* Conical bottom */}
    <path d="M 18 115 L 52 115 L 40 134 L 30 134 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Tailings nozzle */}
    <line x1="35" y1="134" x2="35" y2="140" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Flash Flotation Cell (Celda Flash)
 */
export const SvgFlashCell: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 95" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Top heavy motor */}
    <rect x="36" y="6" width="18" height="14" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="45" y1="20" x2="45" y2="58" stroke={strokeColor} strokeWidth={2} />
    {/* Compact conic body */}
    <path d="M 18 28 L 72 28 L 62 65 L 28 65 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Heavy steep conical bottom for cyclone U/F grit */}
    <path d="M 28 65 L 62 65 L 52 88 L 38 88 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="38" y="88" width="14" height="6" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Flash concentrate launder */}
    <path d="M 72 32 L 84 32 L 84 42" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
  </svg>
);
