import React from 'react';
import { RenderSvgProps } from '../../types/equipment';

export const SvgFlowmeter: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* ISA instrument balloon circle */}
    <circle cx="30" cy="30" r="18" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Horizontal divider line in instrument bubble */}
    <line x1="12" y1="30" x2="48" y2="30" stroke={strokeColor} strokeWidth={1.5} />
    {/* Text abbreviation: FT (Flow Transmitter) */}
    <text x="30" y="24" textAnchor="middle" fontSize="10" fontWeight="bold" fill={strokeColor} fontFamily="sans-serif">
      FIT
    </text>
    {/* Mounting lead line to process pipe */}
    <line x1="30" y1="48" x2="30" y2="65" stroke={strokeColor} strokeWidth={strokeWidth} />
    {/* Flanged spool piece in line */}
    <circle cx="30" cy="65" r="4" fill="#64748B" />
  </svg>
);

export const SvgDensimeter: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Instrument balloon circle */}
    <circle cx="30" cy="30" r="18" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="12" y1="30" x2="48" y2="30" stroke={strokeColor} strokeWidth={1.5} />
    <text x="30" y="24" textAnchor="middle" fontSize="10" fontWeight="bold" fill={strokeColor} fontFamily="sans-serif">
      DIT
    </text>
    <line x1="30" y1="48" x2="30" y2="65" stroke={strokeColor} strokeWidth={strokeWidth} strokeDasharray="3 2" />
    <circle cx="30" cy="65" r="4" fill="#D97706" />
  </svg>
);

export const SvgParticleSizeAnalyzer: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="30" r="18" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <line x1="12" y1="30" x2="48" y2="30" stroke={strokeColor} strokeWidth={1.5} />
    <text x="30" y="24" textAnchor="middle" fontSize="9" fontWeight="bold" fill={strokeColor} fontFamily="sans-serif">
      PSI
    </text>
    <line x1="30" y1="48" x2="30" y2="65" stroke={strokeColor} strokeWidth={strokeWidth} />
    <rect x="25" y="60" width="10" height="8" fill="#475569" stroke={strokeColor} strokeWidth={1} />
  </svg>
);

export const SvgControlValve: React.FC<RenderSvgProps> = ({
  fillColor = '#FFFFFF',
  strokeColor = '#1E293B',
  strokeWidth = 2,
  width,
  height,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Diaphragm pneumatic actuator dome on top */}
    <path d="M 18 16 C 18 8, 42 8, 42 16 Z" fill="#E2E8F0" stroke={strokeColor} strokeWidth={1.5} />
    <line x1="16" y1="16" x2="44" y2="16" stroke={strokeColor} strokeWidth={2} />
    <line x1="30" y1="16" x2="30" y2="38" stroke={strokeColor} strokeWidth={2} />
    {/* Valve body: two opposing triangles */}
    <polygon points="12,28 30,38 12,48" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
    <polygon points="48,28 30,38 48,48" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
  </svg>
);
