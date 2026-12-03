import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

export const SvgGyratoryCrusher: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Upper hopper / feed bowl */}
    <path d="M 20 10 L 80 10 L 70 40 L 30 40 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Main crushing chamber (inverted trapezoid) */}
    <path d="M 25 40 L 75 40 L 65 95 L 35 95 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Mantle / crushing core (cone inside) */}
    <path d="M 50 45 L 60 88 L 40 88 Z" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="50" y1="20" x2="50" y2="45" stroke={strokeColor} strokeWidth={2} />
    {/* Spider arm at top */}
    <line x1="20" y1="10" x2="80" y2="10" stroke={strokeColor} strokeWidth={strokeWidth + 1} />
    <circle cx="50" cy="10" r="4" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
    {/* Lower discharge chute */}
    <path d="M 38 95 L 62 95 L 56 115 L 44 115 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Hydraulic eccentric base */}
    <rect x="42" y="112" width="16" height="6" fill="#64748B" stroke={strokeColor} strokeWidth={1} />
  </svg>
);

export const SvgJawCrusher: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Heavy main frame */}
    <path d="M 20 20 L 90 20 L 75 90 L 35 90 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Fixed jaw (left vertical corrugated plate) */}
    <line x1="33" y1="20" x2="42" y2="90" stroke={strokeColor} strokeWidth={strokeWidth + 1} strokeDasharray="3 2" />
    {/* Swing jaw (moving inclined jaw) */}
    <path d="M 72 25 L 52 88" stroke={strokeColor} strokeWidth={strokeWidth + 1} />
    {/* Flywheel / eccentric drive wheel */}
    <circle cx="80" cy="35" r="16" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="80" cy="35" r="5" fill="#475569" />
    {/* Toggle plate */}
    <line x1="56" y1="75" x2="75" y2="78" stroke={strokeColor} strokeWidth={2} />
    {/* Discharge slot at bottom */}
    <path d="M 40 90 L 52 90 L 52 98 L 40 98 Z" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);

export const SvgConeCrusher: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed bowl hopper */}
    <path d="M 25 15 L 75 15 L 68 35 L 32 35 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Adjustment ring / spring package frame */}
    <rect x="22" y="35" width="56" height="12" rx="2" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Spring indicators */}
    <line x1="28" y1="36" x2="28" y2="46" stroke={strokeColor} strokeWidth={2} />
    <line x1="72" y1="36" x2="72" y2="46" stroke={strokeColor} strokeWidth={2} />
    {/* Main bowl liner */}
    <path d="M 28 47 L 72 47 L 64 88 L 36 88 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Crushing head / cone (mantle) */}
    <path d="M 50 50 L 60 84 L 40 84 Z" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
    {/* Drive pinion shaft housing */}
    <rect x="64" y="80" width="26" height="10" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="90" cy="85" r="4" fill="#475569" stroke={strokeColor} strokeWidth={1} />
    {/* Discharge chute */}
    <path d="M 38 88 L 62 88 L 56 105 L 44 105 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

export const SvgHpgrCrusher: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Feed chute */}
    <path d="M 35 10 L 75 10 L 68 30 L 42 30 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Main frame box */}
    <rect x="15" y="28" width="80" height="52" rx="3" fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeDasharray="4 2" />
    {/* Fixed roll (left) */}
    <circle cx="42" cy="54" r="18" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="42" cy="54" r="5" fill="#64748B" />
    {/* Floating roll (right) */}
    <circle cx="68" cy="54" r="18" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    <circle cx="68" cy="54" r="5" fill="#64748B" />
    {/* Hydraulic press cylinders (pushing right roll) */}
    <rect x="86" y="50" width="16" height="8" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
    {/* Discharge chute */}
    <path d="M 40 80 L 70 80 L 64 96 L 46 96 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

export const SvgVibratingScreen: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Inclined screen deck box */}
    <g transform="rotate(-12 60 40)">
      <rect x="20" y="22" width="80" height="26" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Top screen deck (dotted/dashed) */}
      <line x1="22" y1="30" x2="98" y2="30" stroke={strokeColor} strokeWidth={2} strokeDasharray="4 3" />
      {/* Bottom screen deck */}
      <line x1="22" y1="38" x2="98" y2="38" stroke={strokeColor} strokeWidth={1.5} strokeDasharray="3 2" />
      {/* Vibrator exciter motor on top */}
      <circle cx="60" cy="14" r="8" fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
      <line x1="56" y1="14" x2="64" y2="14" stroke={strokeColor} strokeWidth={2} />
    </g>
    {/* Isolation support springs */}
    <path d="M 22 55 L 26 62 L 20 68 L 24 74" stroke="#64748B" strokeWidth={2} fill="none" />
    <path d="M 98 42 L 102 49 L 96 55 L 100 61" stroke="#64748B" strokeWidth={2} fill="none" />
    {/* Undersize discharge chute */}
    <path d="M 45 62 L 75 62 L 68 76 L 52 76 Z" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);

export const SvgBananaScreen: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Multi-slope multi-deck banana curved screen body */}
    <path
      d="M 15 20 Q 40 45 65 52 T 115 58 L 118 72 Q 70 65 42 58 T 10 32 Z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth={strokeWidth}
    />
    {/* Banana screen decks */}
    <path d="M 18 24 Q 45 47 70 54 T 112 60" stroke={strokeColor} strokeWidth={1.5} strokeDasharray="3 2" fill="none" />
    {/* Dual eccentric vibration drive */}
    <circle cx="60" cy="22" r="10" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    <circle cx="76" cy="24" r="10" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    {/* Support springs */}
    <line x1="20" y1="42" x2="20" y2="78" stroke="#64748B" strokeWidth={2} strokeDasharray="2 2" />
    <line x1="105" y1="68" x2="105" y2="82" stroke="#64748B" strokeWidth={2} strokeDasharray="2 2" />
  </svg>
);

export const SvgApronFeeder: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => {
  const w = Math.max(90, Math.round(width || 120));
  const h = Math.max(42, Math.round(height || 60));
  const cy = h * 0.54;
  const r = Math.max(7, Math.min(13, h * 0.22));
  const tailX = r + 10;
  const headX = w - r - 10;
  const span = Math.max(10, headX - tailX);
  const rollerCount = Math.max(2, Math.floor(span / 22));
  const rollers: number[] = [];
  for (let i = 1; i < rollerCount; i++) {
    rollers.push(tailX + (span * i) / rollerCount);
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Skirtboards / guide hopper */}
      <path d={`M ${tailX - 8} 6 L ${headX - 8} 6 L ${headX - 12} ${cy - r} L ${tailX - 4} ${cy - r} Z`} fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
      {/* Steel flights / heavy pans */}
      <rect x={tailX} y={cy - r - 2} width={span} height={6} fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
      <rect x={tailX} y={cy + r - 4} width={span} height={6} fill="#94A3B8" stroke={strokeColor} strokeWidth={1.5} />
      {/* Carrier rollers */}
      {rollers.map((rx, idx) => (
        <circle key={idx} cx={rx} cy={cy} r={Math.max(3, r * 0.42)} fill="#CBD5E1" stroke={strokeColor} strokeWidth={1} />
      ))}
      {/* Tail & Head sprockets */}
      <circle cx={tailX} cy={cy} r={r} fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
      <circle cx={headX} cy={cy} r={r} fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    </svg>
  );
};

export const SvgOreBin: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Rectangular upper silo / bin */}
    <rect x="20" y="15" width="60" height="55" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Lower conical hopper bottom */}
    <path d="M 20 70 L 80 70 L 60 105 L 40 105 Z" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Discharge gate / chute */}
    <rect x="42" y="105" width="16" height="8" fill="#64748B" stroke={strokeColor} strokeWidth={1.5} />
    {/* Structural support legs */}
    <line x1="18" y1="70" x2="18" y2="115" stroke={strokeColor} strokeWidth={2.5} />
    <line x1="82" y1="70" x2="82" y2="115" stroke={strokeColor} strokeWidth={2.5} />
    {/* Mineral level indicator */}
    <path d="M 25 45 Q 50 35 75 45" stroke="#92400E" strokeWidth={1.5} strokeDasharray="3 2" fill="none" />
  </svg>
);

export const SvgStockpile: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 130 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Stockpile cone (mound of crushed ore) */}
    <path d="M 15 65 L 65 15 L 115 65 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Underground reclaim tunnel */}
    <rect x="35" y="65" width="60" height="12" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
    {/* Reclaim feeder chutes */}
    <rect x="48" y="62" width="10" height="5" fill="#475569" />
    <rect x="72" y="62" width="10" height="5" fill="#475569" />
    {/* Ground baseline */}
    <line x1="5" y1="65" x2="125" y2="65" stroke={strokeColor} strokeWidth={2} />
    {/* Hatching for ore texture */}
    <line x1="50" y1="35" x2="56" y2="42" stroke="#94A3B8" strokeWidth={1} />
    <line x1="72" y1="38" x2="78" y2="45" stroke="#94A3B8" strokeWidth={1} />
    <line x1="58" y1="50" x2="65" y2="58" stroke="#94A3B8" strokeWidth={1} />
  </svg>
);

export const SvgGrizzly: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 110 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Inclined grizzly bar rack */}
    <g transform="rotate(-15 55 35)">
      <line x1="20" y1="20" x2="90" y2="20" stroke={strokeColor} strokeWidth={3} />
      <line x1="20" y1="27" x2="90" y2="27" stroke={strokeColor} strokeWidth={3} />
      <line x1="20" y1="34" x2="90" y2="34" stroke={strokeColor} strokeWidth={3} />
      <line x1="20" y1="41" x2="90" y2="41" stroke={strokeColor} strokeWidth={3} />
      {/* Transverse cross support beams */}
      <rect x="30" y="16" width="6" height="30" fill="#475569" />
      <rect x="75" y="16" width="6" height="30" fill="#475569" />
    </g>
    {/* Chute collecting undersize */}
    <path d="M 35 48 L 75 48 L 65 65 L 45 65 Z" fill={fillColor} stroke={strokeColor} strokeWidth={1.5} />
  </svg>
);
