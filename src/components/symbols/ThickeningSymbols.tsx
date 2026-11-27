import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * Conventional Thickener (Espesador Convencional)
 */
export const SvgConventionalThickener: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 150 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Bridge / Access walkway truss on top */}
    <line x1="15" y1="20" x2="135" y2="20" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="25" y1="20" x2="35" y2="28" stroke="#94A3B8" strokeWidth={1} />
    <line x1="45" y1="20" x2="55" y2="28" stroke="#94A3B8" strokeWidth={1} />
    <line x1="95" y1="20" x2="105" y2="28" stroke="#94A3B8" strokeWidth={1} />
    <line x1="115" y1="20" x2="125" y2="28" stroke="#94A3B8" strokeWidth={1} />
    {/* Center drive head & feedwell */}
    <rect x="68" y="10" width="14" height="12" fill="#475569" stroke={strokeColor} strokeWidth={1.5} />
    <rect x="62" y="24" width="26" height="20" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Center shaft & rake arms */}
    <line x1="75" y1="22" x2="75" y2="65" stroke={strokeColor} strokeWidth={2} />
    <line x1="28" y1="62" x2="75" y2="70" stroke={strokeColor} strokeWidth={2} />
    <line x1="122" y1="62" x2="75" y2="70" stroke={strokeColor} strokeWidth={2} />
    {/* Rake blades */}
    <line x1="38" y1="64" x2="38" y2="68" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="52" y1="66" x2="52" y2="70" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="98" y1="66" x2="98" y2="70" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="112" y1="64" x2="112" y2="68" stroke={strokeColor} strokeWidth={1.5} />
    {/* Cylindrical tank wall */}
    <line x1="15" y1="20" x2="15" y2="50" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="135" y1="20" x2="135" y2="50" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Conical bottom */}
    <path d="M 15 50 L 135 50 L 82 78 L 68 78 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Underflow discharge cone */}
    <rect x="68" y="78" width="14" height="8" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
    {/* Overflow perimeter launder lips */}
    <rect x="11" y="22" width="6" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1} />
    <rect x="133" y="22" width="6" height="8" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1} />
  </svg>
);

/**
 * High-Rate Thickener (Espesador de Alta Capacidad)
 * Steeper cone with flocculant feed de-aeration box.
 */
export const SvgHighRateThickener: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Bridge */}
    <line x1="15" y1="18" x2="125" y2="18" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Auto-dilution feedwell */}
    <rect x="56" y="22" width="28" height="24" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="63" y="8" width="14" height="12" fill="#475569" stroke={strokeColor} strokeWidth={1.5} />
    {/* Flocculant feed tube */}
    <path d="M 45 10 L 58 10 L 58 26" stroke="#7C3AED" strokeWidth={1.5} />
    {/* Tank & steep conical floor */}
    <path d="M 15 18 L 15 45 L 64 88 L 76 88 L 125 45 L 125 18" stroke={strokeColor} strokeWidth={strokeWidth} fill={fillColor} />
    {/* Rake arm with dewatering pickets (paletas verticales) */}
    <line x1="28" y1="52" x2="70" y2="85" stroke={strokeColor} strokeWidth={2} />
    <line x1="112" y1="52" x2="70" y2="85" stroke={strokeColor} strokeWidth={2} />
    <line x1="42" y1="48" x2="42" y2="62" stroke="#64748B" strokeWidth={1.5} />
    <line x1="98" y1="48" x2="98" y2="62" stroke="#64748B" strokeWidth={1.5} />
    {/* Underflow discharge pipe */}
    <rect x="64" y="88" width="12" height="10" fill="#334155" stroke={strokeColor} strokeWidth={1} />
  </svg>
);

/**
 * Filter Press (Filtro Prensa de Placas)
 */
export const SvgFilterPress: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Heavy headstand / feed end */}
    <rect x="12" y="15" width="12" height="52" fill="#475569" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Hydraulic closing cylinder end */}
    <rect x="106" y="15" width="12" height="52" fill="#475569" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="94" y="32" width="12" height="18" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    {/* Side guide sidebars */}
    <line x1="24" y1="22" x2="106" y2="22" stroke={strokeColor} strokeWidth={2} />
    <line x1="24" y1="60" x2="106" y2="60" stroke={strokeColor} strokeWidth={2} />
    {/* Recessed chamber filter plate pack */}
    {Array.from({ length: 11 }).map((_, i) => (
      <rect key={i} x={30 + i * 5.8} y={24} width={4} height={34} fill={fillColor} stroke={strokeColor} strokeWidth={1} />
    ))}
    {/* Filtrate collector tray / drip tray below */}
    <path d="M 24 66 L 106 66 L 98 76 L 32 76 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);

/**
 * Disc Filter (Filtro de Discos al Vacío)
 */
export const SvgDiscFilter: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 120 85" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Slurry vat / trough */}
    <path d="M 18 36 L 22 72 L 98 72 L 102 36 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Horizontal center barrel shaft */}
    <line x1="12" y1="42" x2="108" y2="42" stroke={strokeColor} strokeWidth={4} />
    {/* Rotating filter sector discs */}
    <ellipse cx="36" cy="42" rx="6" ry="24" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <ellipse cx="54" cy="42" rx="6" ry="24" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <ellipse cx="72" cy="42" rx="6" ry="24" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <ellipse cx="90" cy="42" rx="6" ry="24" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Vacuum control valve head on left */}
    <rect x="8" y="34" width="8" height="16" fill="#475569" stroke={strokeColor} strokeWidth={1} />
  </svg>
);

/**
 * Belt Filter (Filtro de Banda Horizontal)
 */
export const SvgBeltFilter: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 65" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Head drive pulley */}
    <circle cx="112" cy="34" r="14" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Tail tension pulley */}
    <circle cx="18" cy="34" r="14" fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Top rubber drainage belt & filter cloth */}
    <line x1="18" y1="20" x2="112" y2="20" stroke={strokeColor} strokeWidth={3} />
    <line x1="18" y1="48" x2="112" y2="48" stroke={strokeColor} strokeWidth={2} />
    {/* Vacuum box under top belt */}
    <rect x="30" y="24" width="70" height="12" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
    {/* Feed slurry spreader chute at tail */}
    <path d="M 22 8 L 36 8 L 32 18 L 26 18 Z" fill="#94A3B8" stroke={strokeColor} strokeWidth={1} />
    {/* Cake discharge scraper blade at head */}
    <line x1="118" y1="24" x2="126" y2="38" stroke={strokeColor} strokeWidth={2} />
  </svg>
);
