import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * Hydrocyclone (Hidrociclón)
 * Matches the reference flowsheet:
 * - Cylindrical chamber with tangential inlet nozzle
 * - Top vortex finder elbow (Overflow O/F)
 * - Conical body with apex spigot (Underflow U/F)
 */
export const SvgHydrocyclone: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 70 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Vortex finder overflow elbow (at top) */}
    <path d="M 35 32 L 35 12 L 15 12" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    <circle cx="15" cy="12" r="3" fill="#64748B" />
    {/* Cylindrical section */}
    <rect x="20" y="32" width="30" height="26" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Tangential feed inlet nozzle (from left) */}
    <path d="M 6 42 L 20 42" stroke={strokeColor} strokeWidth={strokeWidth + 0.5} />
    <rect x="4" y="38" width="6" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1} />
    {/* Conical body */}
    <path d="M 20 58 L 50 58 L 39 104 L 31 104 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Apex / Spigot nozzle (Underflow) */}
    <rect x="31" y="104" width="8" height="12" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="35" y1="116" x2="35" y2="120" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Dewatering Cyclone (Hidrociclón de Desaguado)
 * As seen in the reference flowsheet: compact steep-angle cyclone.
 */
export const SvgDewateringCyclone: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 65 110" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Overflow pipe up and right */}
    <path d="M 32 30 L 32 10 L 48 10" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Feed nozzle */}
    <path d="M 4 40 L 18 40" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Cylinder */}
    <rect x="18" y="30" width="28" height="24" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Cone */}
    <path d="M 18 54 L 46 54 L 36 96 L 28 96 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Spigot */}
    <rect x="28" y="96" width="8" height="10" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);

/**
 * Cyclone Battery / Cluster (Batería de Ciclones)
 * Radial manifold distributor with multiple cyclones.
 */
export const SvgCycloneBattery: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Central distributor turret */}
    <circle cx="55" cy="40" r="16" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="55" cy="40" r="5" fill="#475569" />
    {/* Cyclone 1 (left) */}
    <g transform="translate(10, 20) scale(0.65)">
      <rect x="20" y="30" width="26" height="20" fill={fillColor} stroke={strokeColor} strokeWidth={2} />
      <path d="M 20 50 L 46 50 L 37 85 L 29 85 Z" fill={fillColor} stroke={strokeColor} strokeWidth={2} />
    </g>
    {/* Cyclone 2 (right) */}
    <g transform="translate(50, 20) scale(0.65)">
      <rect x="20" y="30" width="26" height="20" fill={fillColor} stroke={strokeColor} strokeWidth={2} />
      <path d="M 20 50 L 46 50 L 37 85 L 29 85 Z" fill={fillColor} stroke={strokeColor} strokeWidth={2} />
    </g>
    {/* Overflow collection pipe on top */}
    <path d="M 35 15 L 75 15 L 75 8" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Central feed header from bottom or left */}
    <line x1="15" y1="40" x2="39" y2="40" stroke={strokeColor} strokeWidth={strokeWidth + 1} />
    {/* Underflow launder pan below */}
    <path d="M 25 85 L 85 85 L 75 105 L 35 105 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="55" y1="105" x2="55" y2="115" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Spiral Classifier (Clasificador Espiral)
 */
export const SvgSpiralClassifier: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Inclined tank trough */}
    <path d="M 15 50 L 110 20 L 115 35 L 20 65 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Rotating helical spiral screw */}
    <line x1="25" y1="55" x2="108" y2="28" stroke={strokeColor} strokeWidth={3} />
    <path d="M 35 60 Q 42 45 49 57 Q 56 42 63 54 Q 70 39 77 51 Q 84 36 91 48 Q 98 33 105 45" stroke="#64748B" strokeWidth={2} fill="none" />
    {/* Drive motor at high discharge end */}
    <rect x="112" y="12" width="12" height="16" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Overflow weir box at low end */}
    <path d="M 10 50 L 25 50 L 25 68 L 10 68 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);
