import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * Final Concentrate Stream Flag / Terminal (Concentrado Final)
 * Exactly as in the user's reference flowsheet:
 * A distinctive equilateral triangle symbol where process concentrate terminates.
 */
export const SvgStreamTerminalConcentrate: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Equilateral hollow triangle */}
    <polygon points="30,18 52,58 8,58" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Center accent dot or copper color fill */}
    <circle cx="30" cy="44" r="4" fill="#D97706" />
    {/* Input inlet stub at top apex */}
    <line x1="30" y1="2" x2="30" y2="18" stroke={strokeColor} strokeWidth={strokeWidth} />
    <path d="M 27 10 L 30 16 L 33 10" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
  </svg>
);

/**
 * Final Tailings Stream Flag / Terminal (Relave Final)
 * Exactly as in the user's reference flowsheet:
 * Equilateral triangle symbol where final tailings stream discharges.
 */
export const SvgStreamTerminalTailings: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Equilateral hollow triangle */}
    <polygon points="30,18 52,58 8,58" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Center accent slate */}
    <circle cx="30" cy="44" r="4" fill="#64748B" />
    {/* Input inlet stub at top apex with arrow */}
    <line x1="30" y1="2" x2="30" y2="18" stroke={strokeColor} strokeWidth={strokeWidth} />
    <path d="M 27 10 L 30 16 L 33 10" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
  </svg>
);

/**
 * Feed Inflow Arrow / Terminal (Alimentación Fresca)
 * Matches the left-most input arrow "Feed" in the user's reference flowsheet.
 */
export const SvgStreamTerminalFeed: React.FC<RenderSvgProps> = ({
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 70 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Bold horizontal arrow line */}
    <line x1="5" y1="20" x2="55" y2="20" stroke={strokeColor} strokeWidth={strokeWidth + 1} />
    {/* Arrowhead */}
    <path d="M 44 12 L 58 20 L 44 28 Z" fill={strokeColor} stroke={strokeColor} strokeWidth={1} />
  </svg>
);

/**
 * Tailings Dam / Storage Facility (Depósito / Presa de Relaves)
 */
export const SvgTailingsDam: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Dam embankment wall (trapezoidal cross-section) */}
    <path d="M 75 25 L 95 25 L 120 70 L 50 70 Z" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Tailings impoundment pond / beach behind dam */}
    <path d="M 10 38 L 75 38 L 50 70 L 10 70 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Tailings slurry surface & supernatant water pond */}
    <path d="M 15 48 Q 45 44 70 48" stroke="#0284C7" strokeWidth={2} fill="none" />
    <line x1="20" y1="56" x2="55" y2="56" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="3 2" />
    {/* Crest access road */}
    <line x1="75" y1="25" x2="95" y2="25" stroke="#475569" strokeWidth={3} />
  </svg>
);

/**
 * Water Recovery / Reclaim Barge (Sistema de Recuperación de Agua / Balsa)
 */
export const SvgWaterRecoveryBarge: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Water waves */}
    <path d="M 5 50 Q 25 45 45 50 T 85 50 T 105 50" stroke="#0284C7" strokeWidth={2} fill="none" />
    {/* Floating barge hull */}
    <path d="M 20 40 L 85 40 L 78 58 L 27 58 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Vertical turbine reclaim pumps on barge */}
    <rect x="36" y="24" width="12" height="16" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    <rect x="58" y="24" width="12" height="16" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Suction screens extending down into water */}
    <line x1="42" y1="58" x2="42" y2="72" stroke={strokeColor} strokeWidth={2} />
    <line x1="64" y1="58" x2="64" y2="72" stroke={strokeColor} strokeWidth={2} />
    {/* Flexible discharge piping toward shore */}
    <path d="M 70 28 L 95 28 L 105 18" stroke="#0284C7" strokeWidth={2.5} fill="none" />
  </svg>
);
