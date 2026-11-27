import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

export const SvgReagentPrepTank: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 90 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Agitator motor */}
    <rect x="36" y="8" width="18" height="14" rx="2" fill="#7C3AED" stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="45" y1="22" x2="45" y2="72" stroke={strokeColor} strokeWidth={2} />
    {/* Propeller blades */}
    <line x1="32" y1="72" x2="58" y2="72" stroke={strokeColor} strokeWidth={3} />
    {/* Dry powder reagent feed hopper */}
    <path d="M 16 12 L 32 12 L 28 26 L 20 26 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
    {/* Cylindrical tank */}
    <rect x="15" y="26" width="60" height="60" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Dosing suction line at bottom */}
    <path d="M 75 75 L 86 75" stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);

export const SvgDosingPump: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Drive motor */}
    <rect x="10" y="24" width="24" height="22" rx="2" fill="#475569" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Diaphragm / stroke mechanism box */}
    <rect x="34" y="28" width="14" height="14" fill="#CBD5E1" stroke={strokeColor} strokeWidth={1.5} />
    {/* Liquid reagent reagent dosing head */}
    <rect x="48" y="16" width="16" height="38" rx="2" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Top discharge check valve */}
    <circle cx="56" cy="12" r="4" fill="#7C3AED" stroke={strokeColor} strokeWidth={1} />
    {/* Bottom suction check valve */}
    <circle cx="56" cy="58" r="4" fill="#7C3AED" stroke={strokeColor} strokeWidth={1} />
  </svg>
);

export const SvgReagentAdditionPoint: React.FC<RenderSvgProps> = ({
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 50 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Dosing quill / injection nozzle arrow pointing downward into process line */}
    <line x1="25" y1="8" x2="25" y2="44" stroke="#7C3AED" strokeWidth={strokeWidth + 1} />
    <path d="M 18 36 L 25 48 L 32 36 Z" fill="#7C3AED" stroke="#7C3AED" strokeWidth={1} />
    <circle cx="25" cy="8" r="5" fill="#DDD6FE" stroke="#7C3AED" strokeWidth={1.5} />
  </svg>
);
