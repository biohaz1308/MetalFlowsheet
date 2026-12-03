import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

/**
 * Centrifugal Slurry Pump (Bomba Centrífuga de Pulpa)
 */
export const SvgSlurryPump: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Volute casing */}
    <circle cx="38" cy="42" r="22" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Suction eye / center hub */}
    <circle cx="38" cy="42" r="6" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Tangential discharge nozzle pointing up */}
    <path d="M 60 42 L 60 14 L 48 14 L 48 30" stroke={strokeColor} strokeWidth={strokeWidth} fill={fillColor} />
    {/* Base mounting pedestal */}
    <path d="M 22 64 L 22 72 L 54 72 L 54 64" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Horizontal suction inlet stub */}
    <line x1="6" y1="42" x2="16" y2="42" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Vertical Sump Pump (Bomba Vertical de Sumidero)
 */
export const SvgVerticalPump: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 70 110" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Electric motor on top plate */}
    <rect x="25" y="8" width="20" height="20" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Floor mounting plate / sole plate */}
    <rect x="12" y="32" width="46" height="6" fill="#475569" stroke={strokeColor} strokeWidth={1.5} />
    {/* Vertical column pipe */}
    <line x1="32" y1="38" x2="32" y2="82" stroke={strokeColor} strokeWidth={3} />
    {/* Vertical discharge pipe to top */}
    <line x1="42" y1="38" x2="42" y2="84" stroke={strokeColor} strokeWidth={2} />
    <path d="M 42 38 L 42 22 L 58 22" stroke={strokeColor} strokeWidth={strokeWidth} fill="none" />
    {/* Submerged pump casing at bottom */}
    <circle cx="32" cy="94" r="12" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="32" cy="94" r="3.5" fill="#475569" />
  </svg>
);

/**
 * Belt Conveyor (Faja Transportadora) — Dynamically Stretchable!
 * Keeps head/tail pulleys perfectly circular and generates intermediate idlers as width grows.
 */
export const SvgConveyorBelt: React.FC<RenderSvgProps> = ({
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => {
  const w = Math.max(100, Math.round(width || 160));
  const h = Math.max(40, Math.round(height || 60));
  const cy = h / 2;
  const r = Math.max(7, Math.min(14, h * 0.24));
  const tailX = r + 10;
  const headX = w - r - 18;
  const topY = cy - r;
  const botY = cy + r;

  // Dynamic intermediate idler rollers every ~28px
  const span = Math.max(0, headX - tailX);
  const idlerCount = Math.max(2, Math.floor(span / 28));
  const idlers: number[] = [];
  for (let i = 1; i < idlerCount; i++) {
    idlers.push(tailX + (span * i) / idlerCount);
  }

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Mineral ore profile along top belt */}
      <path
        d={`M ${tailX + 12} ${topY} Q ${(tailX + headX) / 2} ${Math.max(2, topY - 8)} ${headX - 12} ${topY}`}
        stroke="#92400E"
        strokeWidth={3}
        fill="none"
      />
      {/* Top carrying belt line */}
      <line x1={tailX} y1={topY} x2={headX} y2={topY} stroke={strokeColor} strokeWidth={3} />
      {/* Return belt line */}
      <line x1={tailX} y1={botY} x2={headX} y2={botY} stroke={strokeColor} strokeWidth={2} />
      {/* Structural truss / stringer frame */}
      <line x1={tailX} y1={cy} x2={headX} y2={cy} stroke="#CBD5E1" strokeWidth={1.5} strokeDasharray="6 4" />
      {/* Dynamic idler roll sets */}
      {idlers.map((ix, idx) => (
        <circle
          key={idx}
          cx={ix}
          cy={topY + Math.max(4, r * 0.42)}
          r={Math.max(2.5, Math.min(4, r * 0.28))}
          fill="#94A3B8"
          stroke={strokeColor}
          strokeWidth={1}
        />
      ))}
      {/* Tail pulley (left) */}
      <circle cx={tailX} cy={cy} r={r} fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
      <circle cx={tailX} cy={cy} r={Math.max(2.5, r * 0.28)} fill="#475569" />
      {/* Head pulley / drive pulley (right) */}
      <circle cx={headX} cy={cy} r={r} fill="#CBD5E1" stroke={strokeColor} strokeWidth={strokeWidth} />
      <circle cx={headX} cy={cy} r={Math.max(2.5, r * 0.28)} fill="#475569" />
      {/* Head discharge hood / chute */}
      <path
        d={`M ${headX - 2} ${Math.max(2, topY - 6)} L ${w - 4} ${Math.max(2, topY - 6)} L ${w - 8} ${Math.min(h - 2, botY + 6)} L ${headX + 2} ${Math.min(h - 2, botY + 6)}`}
        stroke={strokeColor}
        strokeWidth={1.5}
        fill="none"
        strokeDasharray="3 2"
      />
    </svg>
  );
};

/**
 * Agitated Slurry Tank (Tanque / Acondicionador Agitado)
 */
export const SvgSlurryTank: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Agitator motor on top */}
    <rect x="36" y="6" width="18" height="14" rx="2" fill="#64748B" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Impeller shaft */}
    <line x1="45" y1="20" x2="45" y2="76" stroke={strokeColor} strokeWidth={2.5} />
    {/* Axial hydrofoil impeller blades */}
    <path d="M 30 76 L 60 76" stroke={strokeColor} strokeWidth={3} />
    <path d="M 28 72 L 34 80" stroke={strokeColor} strokeWidth={2} />
    <path d="M 62 72 L 56 80" stroke={strokeColor} strokeWidth={2} />
    {/* Cylindrical tank vessel */}
    <rect x="15" y="24" width="60" height="66" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Baffle plates on sides */}
    <line x1="20" y1="30" x2="20" y2="80" stroke="#CBD5E1" strokeWidth={1.5} />
    <line x1="70" y1="30" x2="70" y2="80" stroke="#CBD5E1" strokeWidth={1.5} />
  </svg>
);

/**
 * Distributor Box / Cajón Distribuidor
 */
export const SvgDistributorBox: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Main box */}
    <rect x="15" y="16" width="60" height="42" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Internal weir baffles */}
    <line x1="35" y1="26" x2="35" y2="58" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="55" y1="26" x2="55" y2="58" stroke={strokeColor} strokeWidth={1.5} />
    {/* Central feed plunge pipe from top */}
    <line x1="45" y1="4" x2="45" y2="24" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Multiple discharge ports */}
    <line x1="25" y1="58" x2="25" y2="68" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="45" y1="58" x2="45" y2="68" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="65" y1="58" x2="65" y2="68" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);
