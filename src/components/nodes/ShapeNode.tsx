import React, { memo, useState, useEffect } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';
import { Check, Star, ArrowRight, MessageSquare } from 'lucide-react';
import { ShapeNodeData } from '../../types/equipment';

export const ShapeNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const shapeData = data as unknown as ShapeNodeData;
  const [isEditing, setIsEditing] = useState(false);

  const isBracket =
    shapeData.shapeType?.includes('bracket') ||
    shapeData.shapeType?.includes('parenthesis') ||
    shapeData.shapeType === 'curly_bracket_left' ||
    shapeData.shapeType === 'curly_bracket_right' ||
    shapeData.shapeType === 'curly_bracket_top' ||
    shapeData.shapeType === 'curly_bracket_bottom';

  // Brackets should never show 'CAVEX' or 'CLUSTER'
  const getInitialLabel = () => {
    const raw = shapeData.text || shapeData.label || '';
    if (isBracket && (raw.toUpperCase() === 'CAVEX' || raw.toUpperCase() === 'CLUSTER')) {
      return '';
    }
    return raw;
  };

  const [label, setLabel] = useState(getInitialLabel);
  const [dimensions, setDimensions] = useState({
    width: shapeData.width || 120,
    height: shapeData.height || 80,
  });

  useEffect(() => {
    const raw = shapeData.text || shapeData.label || '';
    if (isBracket && (raw.toUpperCase() === 'CAVEX' || raw.toUpperCase() === 'CLUSTER')) {
      setLabel('');
    } else {
      setLabel(raw);
    }
  }, [shapeData.text, shapeData.label, isBracket]);

  useEffect(() => {
    if (shapeData.width && shapeData.height) {
      setDimensions({
        width: shapeData.width,
        height: shapeData.height,
      });
    }
  }, [shapeData.width, shapeData.height]);

  const isTransparent =
    !shapeData.fillColor ||
    shapeData.fillColor === 'transparent' ||
    shapeData.fillColor === 'none' ||
    shapeData.fillColor.toLowerCase().includes('rgba(0, 0, 0, 0)') ||
    shapeData.fillColor.toLowerCase().includes('rgba(0,0,0,0)');

  const fillColor = isTransparent ? 'transparent' : (shapeData.fillColor || '#F8FAFC');
  const strokeColor = shapeData.strokeColor || '#334155';
  const strokeWidth = shapeData.strokeWidth || 2;
  const strokeStyle = shapeData.strokeStyle || 'solid';

  const renderShapeContent = () => {
    switch (shapeData.shapeType) {
      case 'curly_bracket_left':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 40 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 36,2 C 16,2 14,35 6,48 C 2,50 2,50 6,52 C 14,65 16,98 36,98"
                fill="none"
                stroke={strokeColor || '#DC2626'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pl-6 pr-2 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'curly_bracket_right':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 40 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 4,2 C 24,2 26,35 34,48 C 38,50 38,50 34,52 C 26,65 24,98 4,98"
                fill="none"
                stroke={strokeColor || '#DC2626'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pr-6 pl-2 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'curly_bracket_top':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 2,36 C 2,16 35,14 48,6 C 50,2 50,2 52,6 C 65,14 98,16 98,36"
                fill="none"
                stroke={strokeColor || '#DC2626'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pt-4 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'curly_bracket_bottom':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 2,4 C 2,24 35,26 48,34 C 50,38 50,38 52,34 C 65,26 98,24 98,4"
                fill="none"
                stroke={strokeColor || '#DC2626'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pb-4 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'bracket_left':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 30 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 26,4 L 6,4 L 6,96 L 26,96"
                fill="none"
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <div className="relative z-10 pl-5 pr-1 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'bracket_right':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 30 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 4,4 L 24,4 L 24,96 L 4,96"
                fill="none"
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <div className="relative z-10 pr-5 pl-1 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'parenthesis_left':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 30 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 26,2 C 4,25 4,75 26,98"
                fill="none"
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="round"
              />
            </svg>
            <div className="relative z-10 pl-5 pr-1 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'parenthesis_right':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 30 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 4,2 C 26,25 26,75 4,98"
                fill="none"
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 3}
                strokeLinecap="round"
              />
            </svg>
            <div className="relative z-10 pr-5 pl-1 max-w-full">{renderLabel()}</div>
          </div>
        );

      case 'pill':
        return (
          <div
            className={`w-full h-full rounded-full flex items-center justify-center relative px-3 py-1 shadow-xs ${
              isTransparent ? 'pointer-events-none' : ''
            }`}
            style={{
              backgroundColor: isTransparent ? 'transparent' : (shapeData.fillColor || '#2563EB'),
              borderColor: strokeColor || '#1D4ED8',
              borderWidth: `${strokeWidth}px`,
              borderStyle: strokeStyle,
            }}
          >
            <div className={isTransparent ? 'pointer-events-auto' : ''}>
              {renderLabel()}
            </div>
          </div>
        );

      case 'rounded_rectangle':
        return (
          <div
            className={`w-full h-full rounded-2xl flex items-center justify-center relative p-2 shadow-xs ${
              isTransparent ? 'pointer-events-none' : ''
            }`}
            style={{
              backgroundColor: isTransparent ? 'transparent' : fillColor,
              borderColor: strokeColor,
              borderWidth: `${strokeWidth}px`,
              borderStyle: strokeStyle,
            }}
          >
            <div className={isTransparent ? 'pointer-events-auto' : ''}>
              {renderLabel()}
            </div>
          </div>
        );

      case 'callout':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" className="absolute inset-0">
              <path
                d="M 10 10 L 110 10 C 114 10 116 12 116 16 L 116 54 C 116 58 114 60 110 60 L 50 60 L 30 75 L 35 60 L 10 60 C 6 60 4 58 4 54 L 4 16 C 4 12 6 10 10 10 Z"
                fill={isTransparent ? 'none' : (fillColor || '#FEF3C7')}
                stroke={strokeColor || '#D97706'}
                strokeWidth={strokeWidth}
              />
            </svg>
            <div className="relative z-10 p-2 pb-5">{renderLabel()}</div>
          </div>
        );

      case 'circle':
        return (
          <div
            className={`w-full h-full rounded-full flex items-center justify-center relative p-1 ${
              isTransparent ? 'pointer-events-none' : ''
            }`}
            style={{
              backgroundColor: isTransparent ? 'transparent' : fillColor,
              borderColor: strokeColor,
              borderWidth: `${strokeWidth}px`,
              borderStyle: strokeStyle,
            }}
          >
            <div className={isTransparent ? 'pointer-events-auto' : ''}>
              {renderLabel()}
            </div>
          </div>
        );

      case 'triangle':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
              <polygon
                points="50,5 95,95 5,95"
                fill={isTransparent ? 'none' : fillColor}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeStyle === 'dashed' ? '4 3' : strokeStyle === 'dotted' ? '2 2' : undefined}
              />
            </svg>
            <div className="relative z-10 pt-4">{renderLabel()}</div>
          </div>
        );

      case 'diamond':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
              <polygon
                points="50,5 95,50 50,95 5,50"
                fill={isTransparent ? 'none' : fillColor}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeStyle === 'dashed' ? '4 3' : strokeStyle === 'dotted' ? '2 2' : undefined}
              />
            </svg>
            <div className="relative z-10">{renderLabel()}</div>
          </div>
        );

      case 'check':
        return (
          <div
            className="w-full h-full flex flex-col items-center justify-center rounded-lg relative"
            style={{
              backgroundColor: fillColor || '#ECFDF5',
              borderColor: strokeColor || '#059669',
              borderWidth: `${strokeWidth}px`,
              borderStyle: strokeStyle,
            }}
          >
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
              <Check size={22} className="text-emerald-600 stroke-[3]" />
              <span className="text-xs">{label || 'Aprobado'}</span>
            </div>
          </div>
        );

      case 'star':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
              <polygon
                points="50,5 64,36 98,36 70,57 81,91 50,70 19,91 30,57 2,36 36,36"
                fill={fillColor || '#FEF08A'}
                stroke={strokeColor || '#CA8A04'}
                strokeWidth={strokeWidth}
              />
            </svg>
            <div className="relative z-10">{renderLabel()}</div>
          </div>
        );

      case 'arrow_right':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 120 60" preserveAspectRatio="none" className="absolute inset-0">
              <path
                d="M 10 20 L 70 20 L 70 5 L 110 30 L 70 55 L 70 40 L 10 40 Z"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth}
              />
            </svg>
            <div className="relative z-10 pr-4">{renderLabel()}</div>
          </div>
        );

      case 'text':
        return (
          <div
            className={`w-full h-full flex items-center justify-center relative p-1 rounded transition-all ${
              selected ? 'ring-1.5 ring-blue-500 bg-blue-50/20 shadow-xs' : 'hover:bg-slate-50/40'
            }`}
            style={{
              backgroundColor:
                fillColor && fillColor !== 'transparent' && fillColor !== '#FFFFFF' && fillColor !== '#F8FAFC'
                  ? fillColor
                  : 'transparent',
              borderColor:
                strokeColor && strokeColor !== 'transparent' && strokeWidth > 0
                  ? strokeColor
                  : 'transparent',
              borderWidth: strokeWidth ? `${strokeWidth}px` : '0px',
              borderStyle: strokeStyle,
            }}
          >
            {renderLabel()}
          </div>
        );

      // --- STICKY NOTES & BRAINSTORMING ---
      case 'sticky_note':
      case 'sticky_note_blue':
      case 'sticky_note_green':
      case 'sticky_note_pink': {
        const isYellow = shapeData.shapeType === 'sticky_note';
        const isBlue = shapeData.shapeType === 'sticky_note_blue';
        const isGreen = shapeData.shapeType === 'sticky_note_green';
        const isPink = shapeData.shapeType === 'sticky_note_pink';

        const defaultBg = isBlue ? '#BAE6FD' : isGreen ? '#BBF7D0' : isPink ? '#FBCFE8' : '#FEF08A';
        const defaultBorder = isBlue ? '#0284C7' : isGreen ? '#16A34A' : isPink ? '#DB2777' : '#EAB308';
        const defaultFold = isBlue ? '#7DD3FC' : isGreen ? '#86EFAC' : isPink ? '#F472B6' : '#FDE047';
        const defaultText = isBlue ? '#0369A1' : isGreen ? '#15803D' : isPink ? '#9D174D' : '#713F12';

        // Ensure real post-it colors even if previous shape had white/slate default
        const bg =
          !shapeData.fillColor ||
          shapeData.fillColor === '#FFFFFF' ||
          shapeData.fillColor === '#F8FAFC' ||
          shapeData.fillColor === 'transparent'
            ? defaultBg
            : shapeData.fillColor;

        const border =
          !shapeData.strokeColor || shapeData.strokeColor === '#334155'
            ? defaultBorder
            : shapeData.strokeColor;

        const fold =
          bg === '#BAE6FD'
            ? '#7DD3FC'
            : bg === '#BBF7D0'
            ? '#86EFAC'
            : bg === '#FBCFE8'
            ? '#F472B6'
            : bg === '#FEF08A'
            ? '#FDE047'
            : defaultFold;
        const currentTextColor = shapeData.textColor || defaultText;

        return (
          <div
            className="w-full h-full relative drop-shadow-md select-none cursor-pointer"
            onDoubleClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
          >
            {/* Post-it Paper Background with Folded Corner */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 pointer-events-none"
            >
              {/* Note body with clipped bottom-right corner */}
              <path
                d="M 2,2 L 98,2 L 98,75 L 75,98 L 2,98 Z"
                fill={bg}
                stroke={border}
                strokeWidth={shapeData.strokeWidth || 1.5}
                strokeLinejoin="round"
              />
              {/* Folded paper flap */}
              <path
                d="M 75,75 L 98,75 L 75,98 Z"
                fill={fold}
                stroke={border}
                strokeWidth={shapeData.strokeWidth || 1.5}
                strokeLinejoin="round"
              />
            </svg>

            {/* Note text / writing surface */}
            <div className="relative z-10 p-3 pb-6 w-full h-full flex flex-col overflow-hidden">
              {isEditing ? (
                <textarea
                  value={label}
                  autoFocus
                  placeholder="Escribe tu nota aquí..."
                  className="w-full h-full bg-transparent border-none outline-none resize-none font-medium text-xs leading-relaxed"
                  style={{
                    color: currentTextColor,
                    fontSize: `${shapeData.fontSize || 12}px`,
                    fontWeight: shapeData.bold ? 700 : 500,
                    textAlign: shapeData.textAlign || 'left',
                  }}
                  onChange={(e) => setLabel(e.target.value)}
                  onBlur={() => {
                    setIsEditing(false);
                    shapeData.label = label;
                    shapeData.text = label;
                    window.dispatchEvent(
                      new CustomEvent('metalflow:update-node-data', {
                        detail: {
                          nodeId: id,
                          data: { label, text: label },
                        },
                      })
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setIsEditing(false);
                      shapeData.label = label;
                      shapeData.text = label;
                      window.dispatchEvent(
                        new CustomEvent('metalflow:update-node-data', {
                          detail: {
                            nodeId: id,
                            data: { label, text: label },
                          },
                        })
                      );
                    }
                  }}
                />
              ) : (
                <div
                  className="w-full h-full whitespace-pre-wrap overflow-hidden font-medium text-xs leading-relaxed cursor-text"
                  style={{
                    color: currentTextColor,
                    fontSize: `${shapeData.fontSize || 12}px`,
                    fontWeight: shapeData.bold ? 700 : 500,
                    textAlign: shapeData.textAlign || 'left',
                  }}
                  title="Doble clic para escribir o editar esta nota"
                >
                  {label ? (
                    label
                  ) : (
                    <span className="opacity-45 italic select-none">Doble clic para escribir nota...</span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'lightning':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="35,2 10,55 28,55 20,98 52,42 32,42"
                fill={fillColor || '#FACC15'}
                stroke={strokeColor || '#CA8A04'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pt-2">{renderLabel()}</div>
          </div>
        );

      // --- DIAGRAMA DE FLUJO (FLOWCHART) ---
      case 'flow_decision':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="50,2 98,50 50,98 2,50"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeDasharray={strokeStyle === 'dashed' ? '4 3' : strokeStyle === 'dotted' ? '2 2' : undefined}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-4">{renderLabel()}</div>
          </div>
        );

      case 'flow_document':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 80" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 2,2 L 98,2 L 98,66 C 75,54 50,78 25,66 C 15,62 8,64 2,66 Z"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-3 pb-3">{renderLabel()}</div>
          </div>
        );

      case 'flow_database':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 80 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 2,20 L 2,80 C 2,94 78,94 78,80 L 78,20 Z"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
              <ellipse
                cx="40"
                cy="20"
                rx="38"
                ry="14"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
            </svg>
            <div className="relative z-10 pt-4 px-2">{renderLabel()}</div>
          </div>
        );

      case 'flow_predefined':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <rect
                x="2"
                y="2"
                width="96"
                height="66"
                rx="2"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
              <line x1="15" y1="2" x2="15" y2="68" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
              <line x1="85" y1="2" x2="85" y2="68" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
            </svg>
            <div className="relative z-10 px-6">{renderLabel()}</div>
          </div>
        );

      case 'flow_data':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="20,2 98,2 80,68 2,68"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-6">{renderLabel()}</div>
          </div>
        );

      case 'flow_delay':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 2,2 L 60,2 C 85,2 98,18 98,35 C 98,52 85,68 60,68 L 2,68 Z"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pr-6 pl-2">{renderLabel()}</div>
          </div>
        );

      case 'flow_manual_input':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="2,22 98,2 98,68 2,68"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-3 pt-3">{renderLabel()}</div>
          </div>
        );

      case 'flow_connector':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <circle
                cx="30"
                cy="30"
                r="27"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
            </svg>
            <div className="relative z-10">{renderLabel()}</div>
          </div>
        );

      case 'flow_sum':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <circle
                cx="30"
                cy="30"
                r="27"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
              <line x1="30" y1="3" x2="30" y2="57" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
              <line x1="3" y1="30" x2="57" y2="30" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
            </svg>
            <div className="relative z-10">{renderLabel()}</div>
          </div>
        );

      case 'flow_or':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <circle
                cx="30"
                cy="30"
                r="27"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
              <line x1="11" y1="11" x2="49" y2="49" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
              <line x1="11" y1="49" x2="49" y2="11" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
            </svg>
            <div className="relative z-10">{renderLabel()}</div>
          </div>
        );

      case 'flow_offpage':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 80 80" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="2,2 78,2 78,50 40,78 2,50"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pb-4 px-2">{renderLabel()}</div>
          </div>
        );

      case 'flow_display':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 22,2 L 85,2 C 96,18 96,52 85,68 L 22,68 L 2,35 Z"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pl-5 pr-4">{renderLabel()}</div>
          </div>
        );

      case 'flow_internal_storage':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <rect
                x="2"
                y="2"
                width="96"
                height="66"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
              />
              <line x1="16" y1="2" x2="16" y2="68" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
              <line x1="2" y1="16" x2="98" y2="16" stroke={strokeColor || '#334155'} strokeWidth={strokeWidth || 2} />
            </svg>
            <div className="relative z-10 pt-4 pl-4">{renderLabel()}</div>
          </div>
        );

      // --- FIGURAS GEOMÉTRICAS Y BLOQUES ---
      case 'cloud':
        return (
          <div className="w-full h-full relative flex items-center justify-center drop-shadow-xs">
            <svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <path
                d="M 25,60 C 15,60 5,52 5,40 C 5,30 14,22 24,22 C 26,12 36,4 48,4 C 58,4 66,9 71,17 C 76,12 84,9 92,9 C 105,9 115,19 115,31 C 118,34 120,38 120,43 C 120,52 112,60 102,60 C 102,60 100,60 98,60 C 95,68 86,74 76,74 C 70,74 65,71 61,66 C 57,71 50,74 42,74 C 32,74 24,67 25,60 Z"
                fill={fillColor || '#F0F9FF'}
                stroke={strokeColor || '#0284C7'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-5">{renderLabel()}</div>
          </div>
        );

      case 'pentagon':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="50,2 98,37 80,98 20,98 2,37"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pt-2 px-3">{renderLabel()}</div>
          </div>
        );

      case 'hexagon':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 86" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="25,2 75,2 98,43 75,84 25,84 2,43"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-4">{renderLabel()}</div>
          </div>
        );

      case 'octagon':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="30,2 70,2 98,30 98,70 70,98 30,98 2,70 2,30"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-4">{renderLabel()}</div>
          </div>
        );

      case 'cross':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="35,2 65,2 65,35 98,35 98,65 65,65 65,98 35,98 35,65 2,65 2,35 35,35"
                fill={fillColor || '#FFFFFF'}
                stroke={strokeColor || '#334155'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10">{renderLabel()}</div>
          </div>
        );

      case 'arrow_block_right':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="2,18 60,18 60,2 98,30 60,58 60,42 2,42"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pr-5 pl-2">{renderLabel()}</div>
          </div>
        );

      case 'arrow_block_left':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="98,18 40,18 40,2 2,30 40,58 40,42 98,42"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pl-5 pr-2">{renderLabel()}</div>
          </div>
        );

      case 'arrow_block_up':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="18,98 18,40 2,40 30,2 58,40 42,40 42,98"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pt-5 pb-2">{renderLabel()}</div>
          </div>
        );

      case 'arrow_block_down':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="18,2 42,2 42,60 58,60 30,98 2,60 18,60"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pb-5 pt-2">{renderLabel()}</div>
          </div>
        );

      case 'arrow_block_double_h':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="2,30 25,5 25,18 75,18 75,5 98,30 75,55 75,42 25,42 25,55"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 px-5">{renderLabel()}</div>
          </div>
        );

      case 'arrow_block_double_v':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 60 100" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="30,2 55,25 42,25 42,75 55,75 30,98 5,75 18,75 18,25 5,25"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 py-5">{renderLabel()}</div>
          </div>
        );

      case 'chevron':
        return (
          <div className="w-full h-full relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none">
              <polygon
                points="2,2 75,2 98,30 75,58 2,58 25,30"
                fill={fillColor || '#E2E8F0'}
                stroke={strokeColor || '#1E293B'}
                strokeWidth={strokeWidth || 2}
                strokeLinejoin="round"
              />
            </svg>
            <div className="relative z-10 pl-6 pr-4">{renderLabel()}</div>
          </div>
        );

      case 'rectangle':
      default:
        const isTransparentFill = !fillColor || fillColor === 'transparent' || fillColor === 'none';
        return (
          <div
            className={`w-full h-full rounded-md flex items-center justify-center relative p-2 ${
              isTransparentFill ? 'pointer-events-none' : ''
            }`}
            style={{
              backgroundColor: fillColor,
              borderColor: strokeColor,
              borderWidth: `${strokeWidth}px`,
              borderStyle: strokeStyle,
            }}
          >
            <div className={isTransparentFill ? 'pointer-events-auto' : ''}>
              {renderLabel()}
            </div>
          </div>
        );
    }
  };

  const renderLabel = () => {
    if (isEditing) {
      return (
        <input
          type="text"
          value={label}
          autoFocus
          className="bg-white border border-blue-500 rounded px-1.5 py-0.5 text-xs outline-none text-slate-800 font-semibold text-center max-w-[90%] shadow-xs"
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => {
            setIsEditing(false);
            shapeData.label = label;
            shapeData.text = label;
            window.dispatchEvent(
              new CustomEvent('metalflow:update-node-data', {
                detail: {
                  nodeId: id,
                  data: { label, text: label },
                },
              })
            );
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setIsEditing(false);
              shapeData.label = label;
              shapeData.text = label;
              window.dispatchEvent(
                new CustomEvent('metalflow:update-node-data', {
                  detail: {
                    nodeId: id,
                    data: { label, text: label },
                  },
                })
              );
            }
          }}
        />
      );
    }

    const defaultTextColor = shapeData.shapeType === 'pill' ? '#FFFFFF' : '#1E293B';
    const alignClass =
      shapeData.textAlign === 'left' ? 'text-left' : shapeData.textAlign === 'right' ? 'text-right' : 'text-center';

    return (
      <span
        onDoubleClick={() => setIsEditing(true)}
        className={`text-xs font-semibold whitespace-pre-wrap select-none block px-1 ${alignClass}`}
        style={{
          color: shapeData.textColor || defaultTextColor,
          backgroundColor:
            shapeData.textBgColor && shapeData.textBgColor !== 'transparent'
              ? shapeData.textBgColor
              : 'transparent',
          borderRadius:
            shapeData.textBgColor && shapeData.textBgColor !== 'transparent' ? '3px' : undefined,
          fontSize: `${shapeData.fontSize || 12}px`,
          fontFamily: shapeData.fontFamily || 'Inter, sans-serif',
          fontWeight: shapeData.bold !== false ? (shapeData.bold ? 700 : 600) : 400,
          fontStyle: shapeData.italic ? 'italic' : 'normal',
          textDecoration: shapeData.underline ? 'underline' : 'none',
        }}
        title="Doble clic para editar texto"
      >
        {label || (shapeData.shapeType === 'text' ? 'Texto' : shapeData.shapeType === 'rectangle' ? 'Área de Proceso' : shapeData.shapeType === 'pill' ? 'Proceso' : '')}
      </span>
    );
  };

  return (
    <div
      className={`hover-handles-node group relative select-none ${
        selected ? 'outline outline-1.5 outline-dashed outline-blue-500 rounded-sm' : ''
      }`}
      style={{
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
      }}
    >
      {renderShapeContent()}

      <NodeResizer
        isVisible={selected}
        minWidth={15}
        minHeight={15}
        onResize={(_, { width, height }) => {
          setDimensions({ width: Math.round(width), height: Math.round(height) });
        }}
        onResizeEnd={(_, { width, height }) => {
          const finalW = Math.round(width);
          const finalH = Math.round(height);
          setDimensions({ width: finalW, height: finalH });
          shapeData.width = finalW;
          shapeData.height = finalH;
          window.dispatchEvent(
            new CustomEvent('metalflow:update-node-data', {
              detail: {
                id,
                nodeId: id,
                data: {
                  width: finalW,
                  height: finalH,
                },
              },
            })
          );
        }}
        lineClassName="border-blue-500 border-dashed z-20"
        handleClassName="h-3 w-3 bg-white border-2 border-blue-600 rounded-xs shadow-md z-30 pointer-events-auto"
      />

      {/* Connection Handles on 4 sides (both source & target for incoming/outgoing lines) */}
      <Handle
        id="top-target"
        type="target"
        position={Position.Top}
        style={{
          left: '50%',
          top: '0%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />
      <Handle
        id="top-source"
        type="source"
        position={Position.Top}
        style={{
          left: '50%',
          top: '0%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />

      <Handle
        id="bottom-target"
        type="target"
        position={Position.Bottom}
        style={{
          left: '50%',
          top: '100%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />
      <Handle
        id="bottom-source"
        type="source"
        position={Position.Bottom}
        style={{
          left: '50%',
          top: '100%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />

      <Handle
        id="left-target"
        type="target"
        position={Position.Left}
        style={{
          left: '0%',
          top: '50%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />
      <Handle
        id="left-source"
        type="source"
        position={Position.Left}
        style={{
          left: '0%',
          top: '50%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />

      <Handle
        id="right-target"
        type="target"
        position={Position.Right}
        style={{
          left: '100%',
          top: '50%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />
      <Handle
        id="right-source"
        type="source"
        position={Position.Right}
        style={{
          left: '100%',
          top: '50%',
          bottom: 'auto',
          right: 'auto',
          transform: 'translate(-50%, -50%)',
        }}
      />
    </div>
  );
});

ShapeNode.displayName = 'ShapeNode';
