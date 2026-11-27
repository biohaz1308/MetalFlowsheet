import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

export const SvgMagneticSeparator: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Rotating drum */}
    <circle cx="55" cy="42" r="24" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Internal stationary permanent magnet arc */}
    <path d="M 40 42 A 15 15 0 0 1 70 42" stroke="#EF4444" strokeWidth={5} fill="none" />
    {/* Tank / vat body (concurrent or counter-rotation) */}
    <path d="M 20 30 L 25 70 L 85 70 L 90 30" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Splitter plate between magnetics and non-magnetics */}
    <line x1="55" y1="70" x2="55" y2="86" stroke={strokeColor} strokeWidth={2} />
    {/* Magnetic discharge chute */}
    <path d="M 25 70 L 40 86" stroke={strokeColor} strokeWidth={1.5} />
    {/* Non-magnetic tails chute */}
    <path d="M 85 70 L 70 86" stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);

export const SvgSpiralConcentrator: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 70 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Central structural column pipe */}
    <rect x="31" y="10" width="8" height="100" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    {/* Helical spiral troughs (3-4 turns) */}
    <path d="M 12 25 Q 35 35 58 28" stroke={strokeColor} strokeWidth={strokeWidth + 1} fill="none" />
    <path d="M 12 45 Q 35 55 58 48" stroke={strokeColor} strokeWidth={strokeWidth + 1} fill="none" />
    <path d="M 12 65 Q 35 75 58 68" stroke={strokeColor} strokeWidth={strokeWidth + 1} fill="none" />
    <path d="M 12 85 Q 35 95 58 88" stroke={strokeColor} strokeWidth={strokeWidth + 1} fill="none" />
    {/* Feed box at top */}
    <rect x="22" y="8" width="26" height="12" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Discharge splitters box at bottom */}
    <path d="M 15 105 L 55 105 L 50 118 L 20 118 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

export const SvgShakingTable: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Head motion mechanism box */}
    <rect x="8" y="24" width="20" height="24" rx="2" fill="#475569" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="28" y1="36" x2="36" y2="36" stroke={strokeColor} strokeWidth={3} />
    {/* Rhomboid shaking deck with riffles */}
    <path d="M 36 20 L 115 15 L 122 55 L 42 60 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Longitudinal riffles */}
    <line x1="42" y1="26" x2="85" y2="23" stroke="#64748B" strokeWidth={1.5} />
    <line x1="44" y1="34" x2="95" y2="30" stroke="#64748B" strokeWidth={1.5} />
    <line x1="46" y1="42" x2="105" y2="38" stroke="#64748B" strokeWidth={1.5} />
    <line x1="48" y1="50" x2="115" y2="45" stroke="#64748B" strokeWidth={1.5} />
  </svg>
);

export const SvgCentrifugalConcentrator: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Stationary housing cone */}
    <path d="M 15 20 L 75 20 L 60 75 L 30 75 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Inner spinning ribbed rotor bowl */}
    <path d="M 24 25 L 66 25 L 54 68 L 36 68 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
    {/* Fluidization water jacket inlet */}
    <path d="M 4 50 L 20 50" stroke="#0284C7" strokeWidth={2} />
    {/* High speed drive motor below */}
    <rect x="34" y="75" width="22" height="18" fill="#475569" stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);

export const SvgMineralJig: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* U-tube / Hutch vessel */}
    <path d="M 15 20 L 45 20 L 45 55 L 55 55 L 55 20 L 85 20 L 85 68 L 50 82 L 15 68 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Screen deck with ragging */}
    <line x1="16" y1="36" x2="44" y2="36" stroke={strokeColor} strokeWidth={2} strokeDasharray="3 2" />
    {/* Pulsating diaphragm / plunger mechanism */}
    <rect x="60" y="30" width="20" height="8" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
    <line x1="70" y1="12" x2="70" y2="30" stroke={strokeColor} strokeWidth={2} />
    {/* Hutch concentrate spigot */}
    <rect x="45" y="82" width="10" height="6" fill="#334155" stroke={strokeColor} strokeWidth={1} />
  </svg>
);
