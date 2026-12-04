import React, { memo, useState, useRef, useEffect } from 'react';
import { Handle, Position, NodeProps, NodeResizer, useUpdateNodeInternals } from '@xyflow/react';
import { EquipmentNodeData } from '../../types/equipment';
import { EQUIPMENT_CATALOG } from '../../data/equipmentCatalog';
import { GripHorizontal } from 'lucide-react';

export const EquipmentNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as EquipmentNodeData;
  const [hoveredPort, setHoveredPort] = useState<string | null>(null);
  const updateNodeInternals = useUpdateNodeInternals();

  // Find equipment definition from catalog
  const equipmentDef = EQUIPMENT_CATALOG.find((eq) => eq.id === nodeData.equipmentId);
  const ports = nodeData.customPorts || (equipmentDef ? equipmentDef.ports : []);

  const initialW = nodeData.specs?.width ? parseInt(nodeData.specs.width) : (equipmentDef?.defaultWidth ?? 120);
  const initialH = nodeData.specs?.height ? parseInt(nodeData.specs.height) : (equipmentDef?.defaultHeight ?? 100);
  const [dimensions, setDimensions] = useState({ width: initialW, height: initialH });

  useEffect(() => {
    const w = nodeData.specs?.width ? parseInt(nodeData.specs.width) : (equipmentDef?.defaultWidth ?? 120);
    const h = nodeData.specs?.height ? parseInt(nodeData.specs.height) : (equipmentDef?.defaultHeight ?? 100);
    setDimensions({ width: w, height: h });
  }, [nodeData.specs?.width, nodeData.specs?.height, equipmentDef?.defaultWidth, equipmentDef?.defaultHeight]);

  useEffect(() => {
    updateNodeInternals(id);
  }, [id, dimensions.width, dimensions.height, nodeData.flipX, nodeData.flipY, ports.length, updateNodeInternals]);

  const width = dimensions.width;
  const height = dimensions.height;

  const flipX = !!nodeData.flipX;
  const flipY = !!nodeData.flipY;

  const hasCustomImage = !!(nodeData.customSvg || equipmentDef?.customSvg);
  const [imgAspect, setImgAspect] = useState<number | null>(hasCustomImage ? 460 / 380 : null);

  const getHandlePosition = (pos: 'left' | 'right' | 'top' | 'bottom'): Position => {
    switch (pos) {
      case 'left':
        return Position.Left;
      case 'right':
        return Position.Right;
      case 'top':
        return Position.Top;
      case 'bottom':
        return Position.Bottom;
    }
  };

  // Label Positioning & Dragging
  const showLabel = nodeData.labelPosition !== 'hidden';
  const labelText = nodeData.tag || nodeData.name || '';

  // Calculate default position offsets based on labelPosition preset
  const getDefaultLabelOffset = () => {
    switch (nodeData.labelPosition) {
      case 'bottom':
        return { x: 0, y: height + 16 };
      case 'left':
        return { x: -width / 2 - 20, y: height / 2 };
      case 'right':
        return { x: width / 2 + 20, y: height / 2 };
      case 'center':
        return { x: 0, y: height / 2 };
      case 'top':
      default:
        return { x: 0, y: -24 };
    }
  };

  const defaultOffset = getDefaultLabelOffset();
  const labelOffsetX = nodeData.labelOffsetX ?? defaultOffset.x;
  const labelOffsetY = nodeData.labelOffsetY ?? defaultOffset.y;

  const [localLabelOffset, setLocalLabelOffset] = useState({ x: labelOffsetX, y: labelOffsetY });
  const isDraggingLabel = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, startX: 0, startY: 0 });

  useEffect(() => {
    setLocalLabelOffset({ x: labelOffsetX, y: labelOffsetY });
  }, [labelOffsetX, labelOffsetY]);

  const handleLabelMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();

    isDraggingLabel.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: localLabelOffset.x,
      startY: localLabelOffset.y,
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDraggingLabel.current) return;
      moveEvent.preventDefault();
      moveEvent.stopPropagation();
      const dx = moveEvent.clientX - dragStartRef.current.x;
      const dy = moveEvent.clientY - dragStartRef.current.y;
      setLocalLabelOffset({
        x: Math.round(dragStartRef.current.startX + dx),
        y: Math.round(dragStartRef.current.startY + dy),
      });
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      if (!isDraggingLabel.current) return;
      isDraggingLabel.current = false;
      upEvent.preventDefault();
      upEvent.stopPropagation();
      window.removeEventListener('mousemove', handleMouseMove, { capture: true });
      window.removeEventListener('mouseup', handleMouseUp, { capture: true });

      const dx = upEvent.clientX - dragStartRef.current.x;
      const dy = upEvent.clientY - dragStartRef.current.y;
      const finalX = Math.round(dragStartRef.current.startX + dx);
      const finalY = Math.round(dragStartRef.current.startY + dy);

      window.dispatchEvent(
        new CustomEvent('metalflow:update-node-data', {
          detail: {
            id,
            data: {
              labelOffsetX: finalX,
              labelOffsetY: finalY,
            },
          },
        })
      );
    };

    window.addEventListener('mousemove', handleMouseMove, { capture: true });
    window.addEventListener('mouseup', handleMouseUp, { capture: true });
  };

  return (
    <div
      className={`relative group select-none transition-all ${
        selected ? 'outline outline-1.5 outline-dashed outline-blue-500 rounded-sm' : ''
      }`}
      style={{
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
        backgroundColor: 'transparent',
        transform: `rotate(${nodeData.rotation || 0}deg)`,
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={30}
        minHeight={30}
        onResize={(_, { width, height }) => {
          setDimensions({ width: Math.round(width), height: Math.round(height) });
        }}
        onResizeEnd={(_, { width, height }) => {
          const finalW = Math.round(width);
          const finalH = Math.round(height);
          setDimensions({ width: finalW, height: finalH });
          window.dispatchEvent(
            new CustomEvent('metalflow:update-node-data', {
              detail: {
                id,
                nodeId: id,
                data: {
                  specs: {
                    ...(nodeData.specs || {}),
                    width: String(finalW),
                    height: String(finalH),
                  },
                },
              },
            })
          );
        }}
        lineClassName="border-blue-500 border-dashed"
        handleClassName="h-2.5 w-2.5 bg-white border-2 border-blue-600 rounded-xs shadow-md"
      />

      {/* Free-moving Engineering Label / Tag */}
      {showLabel && labelText && (
        <div
          onMouseDown={handleLabelMouseDown}
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            transform: `translate(-50%, -50%) translate(${localLabelOffset.x}px, ${localLabelOffset.y}px)`,
            color: nodeData.labelColor || '#1E40AF',
            backgroundColor:
              nodeData.labelBgColor && nodeData.labelBgColor !== 'transparent'
                ? nodeData.labelBgColor
                : 'transparent',
            fontSize: `${nodeData.labelFontSize || 12}px`,
            fontWeight: nodeData.labelBold ? 700 : 500,
            fontStyle: nodeData.labelItalic ? 'italic' : 'normal',
            textDecoration: nodeData.labelUnderline ? 'underline' : 'none',
            fontFamily: nodeData.labelFontFamily || 'Inter, sans-serif',
          }}
          className="nodrag nopan whitespace-nowrap select-none z-30 cursor-grab active:cursor-grabbing hover:ring-1 hover:ring-blue-400 hover:bg-white/80 px-1 py-0.5 rounded transition-shadow flex items-center gap-1 group/label"
          title="Arrastra para mover el nombre del equipo libremente por el lienzo"
        >
          <GripHorizontal size={10} className="text-slate-400 opacity-0 group-hover/label:opacity-80" />
          <span>{labelText}</span>
        </div>
      )}

      {/* SVG Symbol container - with Flip (Mirror) support */}
      <div
        className="w-full h-full flex items-center justify-center bg-transparent pointer-events-none transition-transform"
        style={{
          transform: `${flipX ? 'scaleX(-1)' : ''} ${flipY ? 'scaleY(-1)' : ''}`,
        }}
      >
        {nodeData.customSvg || equipmentDef?.customSvg ? (
          <img
            src={nodeData.customSvg || equipmentDef?.customSvg}
            alt={nodeData.name}
            onLoad={(e) => {
              const img = e.currentTarget;
              if (img.naturalWidth && img.naturalHeight) {
                setImgAspect(img.naturalWidth / img.naturalHeight);
              }
            }}
            className="w-full h-full object-contain pointer-events-none"
          />
        ) : equipmentDef?.svgSymbol ? (
          equipmentDef.svgSymbol({
            width,
            height,
            fillColor: nodeData.fillColor || '#FFFFFF',
            strokeColor: nodeData.strokeColor || '#1E293B',
            strokeWidth: nodeData.strokeWidth || 2,
          })
        ) : (
          <div className="flex items-center justify-center border border-dashed border-slate-400 p-2 text-xs text-slate-500">
            {nodeData.name}
          </div>
        )}
      </div>

      {/* Connection Ports / Handles - Automatically Mirrored when flipX/flipY is active and mapped to exact image content rect */}
      {(() => {
        // Compute inner content rect matching object-contain / SVG viewBox
        const containerAspect = width / height;
        let contentW = width;
        let contentH = height;
        let contentLeft = 0;
        let contentTop = 0;

        const targetAspect = hasCustomImage
          ? (imgAspect || 460 / 380)
          : equipmentDef?.stretchable
          ? null
          : equipmentDef
          ? (equipmentDef.defaultWidth / equipmentDef.defaultHeight)
          : (width / height);

        if (targetAspect && isFinite(targetAspect) && targetAspect > 0) {
          if (containerAspect > targetAspect) {
            // Wider than content -> pillarboxed
            contentH = height;
            contentW = height * targetAspect;
            contentLeft = (width - contentW) / 2;
            contentTop = 0;
          } else {
            // Taller than content -> letterboxed
            contentW = width;
            contentH = width / targetAspect;
            contentLeft = 0;
            contentTop = (height - contentH) / 2;
          }
        }

        return ports.map((port) => {
          const xPct = flipX ? 100 - port.xPercent : port.xPercent;
          const yPct = flipY ? 100 - port.yPercent : port.yPercent;

          let pos = port.position;
          if (flipX) {
            if (pos === 'left') pos = 'right';
            else if (pos === 'right') pos = 'left';
          }
          if (flipY) {
            if (pos === 'top') pos = 'bottom';
            else if (pos === 'bottom') pos = 'top';
          }

          const handlePos = getHandlePosition(pos);
          const leftPx = contentLeft + (xPct / 100) * contentW;
          const topPx = contentTop + (yPct / 100) * contentH;

          const baseId = port.id.replace(/-source$/, '').replace(/-target$/, '');
          const legacySourceId = `${baseId}-source`;
          const legacyTargetId = `${baseId}-target`;

          const portLabel =
            port.type === 'source'
              ? `${port.name} (Salida)`
              : port.type === 'target'
              ? `${port.name} (Entrada)`
              : `${port.name} (Entrada / Salida)`;

          const commonStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${leftPx}px`,
            top: `${topPx}px`,
            bottom: 'auto',
            right: 'auto',
            transform: 'translate(-50%, -50%)',
          };

          return (
            <React.Fragment key={port.id}>
              {/* Dual Universal Handles for baseId: registered as both source and target */}
              {/* 1. Source Handle (handles edges where this nozzle is the origin) */}
              <Handle
                id={baseId}
                type="source"
                position={handlePos}
                isConnectable={true}
                isConnectableStart={true}
                isConnectableEnd={true}
                style={commonStyle}
                onMouseEnter={() => setHoveredPort(portLabel)}
                onMouseLeave={() => setHoveredPort(null)}
                title={portLabel}
              />
              {/* 2. Target Handle (handles edges where this nozzle is the destination) */}
              <Handle
                id={baseId}
                type="target"
                position={handlePos}
                isConnectable={true}
                isConnectableStart={true}
                isConnectableEnd={true}
                style={{
                  ...commonStyle,
                  pointerEvents: port.type === 'target' ? 'all' : 'none',
                }}
                onMouseEnter={() => setHoveredPort(portLabel)}
                onMouseLeave={() => setHoveredPort(null)}
                title={portLabel}
              />
              {/* Backward-compatibility alias handles for existing projects and templates */}
              <Handle
                id={legacySourceId}
                type="source"
                position={handlePos}
                isConnectable={true}
                isConnectableStart={true}
                isConnectableEnd={true}
                style={{ ...commonStyle, pointerEvents: 'none', opacity: 0 }}
              />
              <Handle
                id={legacyTargetId}
                type="target"
                position={handlePos}
                isConnectable={true}
                isConnectableStart={true}
                isConnectableEnd={true}
                style={{ ...commonStyle, pointerEvents: 'none', opacity: 0 }}
              />
            </React.Fragment>
          );
        });
      })()}

      {/* Hover tooltip showing port name */}
      {hoveredPort && (
        <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded shadow pointer-events-none z-50 whitespace-nowrap">
          {hoveredPort}
        </div>
      )}
    </div>
  );
});

EquipmentNode.displayName = 'EquipmentNode';
