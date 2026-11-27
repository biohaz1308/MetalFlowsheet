import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * SAG Mill (Molino SAG)
 * Inspired directly by the user's reference flowsheet:
 * A distinctive large-diameter mill with conical trunnion ends and drive gear ring.
 */
export const SvgSagMill: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 140 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Left feed trunnion bearing */}
    <rect x="10" y="50" width="16" height="20" rx="1" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Left conical feed head */}
    <path d="M 26 50 L 46 20 L 46 100 L 26 70 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Main cylindrical shell (large diameter, short length) */}
    <rect x="46" y="15" width="48" height="90" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Center bull gear / ring gear (corona dentada) */}
    <rect x="65" y="10" width="10" height="100" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Ring gear gear teeth markings */}
    <line x1="65" y1="18" x2="75" y2="18" stroke={strokeColor} strokeWidth={1} />
    <line x1="65" y1="35" x2="75" y2="35" stroke={strokeColor} strokeWidth={1} />
    <line x1="65" y1="60" x2="75" y2="60" stroke={strokeColor} strokeWidth={1} />
    <line x1="65" y1="85" x2="75" y2="85" stroke={strokeColor} strokeWidth={1} />
    <line x1="65" y1="102" x2="75" y2="102" stroke={strokeColor} strokeWidth={1} />
    {/* Right conical discharge head */}
    <path d="M 94 20 L 114 50 L 114 70 L 94 100 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Right discharge trunnion bearing */}
    <rect x="114" y="50" width="16" height="20" rx="1" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Feed spout / chute on left */}
    <path d="M 0 55 L 10 55 L 10 65 L 0 65" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Discharge spout on right */}
    <path d="M 130 55 L 140 55 L 140 70" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
  </svg>
);

/**
 * Ball Mill (Molino de Bolas)
 * Authentic horizontal mill with length > diameter, conical heads, and trunnions.
 */
export const SvgBallMill: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 150 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Left feed trunnion */}
    <rect x="12" y="36" width="16" height="18" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Left conical head */}
    <path d="M 28 36 L 44 20 L 44 70 L 28 54 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Cylindrical drum body */}
    <rect x="44" y="20" width="62" height="50" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Girth gear / corona */}
    <rect x="88" y="16" width="8" height="58" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="88" y1="26" x2="96" y2="26" stroke={strokeColor} strokeWidth={1} />
    <line x1="88" y1="45" x2="96" y2="45" stroke={strokeColor} strokeWidth={1} />
    <line x1="88" y1="64" x2="96" y2="64" stroke={strokeColor} strokeWidth={1} />
    {/* Right conical discharge head */}
    <path d="M 106 20 L 122 36 L 122 54 L 106 70 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Right discharge trunnion */}
    <rect x="122" y="36" width="16" height="18" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Drive motor / pinion sketch */}
    <rect x="84" y="78" width="16" height="10" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
    {/* Feed & discharge stub lines */}
    <line x1="0" y1="45" x2="12" y2="45" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="138" y1="45" x2="150" y2="45" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Regrind Mill (Molino de Remolienda)
 * As seen in the reference flowsheet: horizontal mill with trunnions and drive motor.
 */
export const SvgRegrindMill: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 140 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed trunnion */}
    <rect x="12" y="32" width="14" height="16" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Left cone */}
    <path d="M 26 32 L 40 18 L 40 62 L 26 48 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Main body */}
    <rect x="40" y="18" width="56" height="44" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Right cone */}
    <path d="M 96 18 L 110 32 L 110 48 L 96 62 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Discharge trunnion */}
    <rect x="110" y="32" width="14" height="16" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Drive ring gear */}
    <rect x="80" y="14" width="7" height="52" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Motor block at bottom */}
    <rect x="75" y="68" width="18" height="10" rx="1" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
    <line x1="0" y1="40" x2="12" y2="40" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="124" y1="40" x2="140" y2="40" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Vertimill / Tower Mill (Molino Vertical)
 */
export const SvgVertimill: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 130" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Drive motor & gearbox on top */}
    <rect x="35" y="6" width="20" height="16" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="30" y="22" width="30" height="10" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    {/* Main vertical grinding chamber */}
    <rect x="20" y="32" width="50" height="70" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Internal double helical screw (indicative center line) */}
    <line x1="45" y1="32" x2="45" y2="100" stroke={strokeColor} strokeWidth={2.5} />
    <path d="M 30 45 Q 45 40 60 50 Q 45 60 30 65 Q 45 70 60 75 Q 45 85 30 90" stroke="#94A3B8" strokeWidth={1.5} fill="none" />
    {/* Lower conical base */}
    <path d="M 20 102 L 70 102 L 55 120 L 35 120 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Discharge overflow pipe at top side */}
    <path d="M 70 42 L 86 42 L 86 52" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Feed inlet pipe at lower side */}
    <path d="M 4 92 L 20 92" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
  </svg>
);

/**
 * Cyclone Feed Sump / Cajón de Bomba
 * Direct match to the sump/pumpbox in the user's reference diagram!
 * Hopper body with lower discharge leading to slurry pump.
 */
export const SvgCycloneFeedSump: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Upper rectangular sump box */}
    <path d="M 15 15 L 65 15 L 55 55 L 25 55 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Liquid / slurry level indicator */}
    <line x1="22" y1="30" x2="58" y2="30" stroke="#374151" strokeWidth={1.5} strokeDasharray="3 2" />
    {/* Lower suction elbow to pump */}
    <path d="M 35 55 L 35 72 L 50 72" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Integrated centrifugal pump casing */}
    <circle cx="62" cy="72" r="14" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="62" cy="72" r="4" fill="#475569" />
    {/* Tangential pump discharge upward */}
    <path d="M 76 72 L 76 60" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
  </svg>
);

/**
 * Trommel Screen (Trommel de descarga de molino)
 */
export const SvgTrommel: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Conical cylindrical perforated cage */}
    <path d="M 15 20 L 75 14 L 75 56 L 15 50 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Internal spiral flights */}
    <line x1="30" y1="18" x2="30" y2="52" stroke={strokeColor} strokeWidth={1.5} strokeDasharray="2 2" />
    <line x1="45" y1="16" x2="45" y2="54" stroke={strokeColor} strokeWidth={1.5} strokeDasharray="2 2" />
    <line x1="60" y1="15" x2="60" y2="55" stroke={strokeColor} strokeWidth={1.5} strokeDasharray="2 2" />
    {/* Undersize collection hopper */}
    <path d="M 20 54 L 70 57 L 55 68 L 35 68 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);
