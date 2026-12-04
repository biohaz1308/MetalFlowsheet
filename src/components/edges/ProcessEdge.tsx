import React, { memo, useState, useRef, useEffect, useMemo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getSmoothStepPath,
  Position,
  useReactFlow,
} from '@xyflow/react';
import { MessageSquare, GripHorizontal, Move } from 'lucide-react';
import { ProcessEdgeData } from '../../types/equipment';
import { STREAM_TYPES } from '../../data/equipmentCatalog';

// Helper to construct smooth rounded orthogonal SVG path through arbitrary points
function pointsToSvgPath(points: [number, number][], borderRadius = 8): string {
  const pts: [number, number][] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prev = pts[pts.length - 1];
    const curr = points[i];
    if (Math.abs(curr[0] - prev[0]) > 0.5 || Math.abs(curr[1] - prev[1]) > 0.5) {
      pts.push(curr);
    }
  }

  if (pts.length < 2) return '';
  if (pts.length === 2) {
    return `M ${pts[0][0]},${pts[0][1]} L ${pts[1][0]},${pts[1][1]}`;
  }

  let d = `M ${pts[0][0]},${pts[0][1]}`;

  for (let i = 1; i < pts.length - 1; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const pNext = pts[i + 1];

    const v1x = pCurr[0] - pPrev[0];
    const v1y = pCurr[1] - pPrev[1];
    const len1 = Math.hypot(v1x, v1y);

    const v2x = pNext[0] - pCurr[0];
    const v2y = pNext[1] - pCurr[1];
    const len2 = Math.hypot(v2x, v2y);

    const r = Math.min(borderRadius, len1 / 2, len2 / 2);

    const startX = pCurr[0] - (v1x / len1) * r;
    const startY = pCurr[1] - (v1y / len1) * r;

    const endX = pCurr[0] + (v2x / len2) * r;
    const endY = pCurr[1] + (v2y / len2) * r;

    d += ` L ${startX},${startY} Q ${pCurr[0]},${pCurr[1]} ${endX},${endY}`;
  }

  const last = pts[pts.length - 1];
  d += ` L ${last[0]},${last[1]}`;
  return d;
}

// Helper to calculate the midpoint of an orthogonal polyline along its length
function getPolylineMidpoint(points: [number, number][]): [number, number] {
  if (points.length === 0) return [0, 0];
  if (points.length === 1) return points[0];

  let totalLength = 0;
  const segLengths: number[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    segLengths.push(len);
    totalLength += len;
  }

  if (totalLength === 0) return points[0];

  let targetDist = totalLength / 2;
  for (let i = 0; i < points.length - 1; i++) {
    const len = segLengths[i];
    if (targetDist <= len) {
      const ratio = len > 0 ? targetDist / len : 0;
      return [
        points[i][0] + (points[i + 1][0] - points[i][0]) * ratio,
        points[i][1] + (points[i + 1][1] - points[i][1]) * ratio,
      ];
    }
    targetDist -= len;
  }

  return points[points.length - 1];
}

// Generate orthogonal points strictly routing through custom waypoint (wx, wy)
function getCustomWaypointPoints(
  sx: number,
  sy: number,
  sourcePos: Position,
  tx: number,
  ty: number,
  targetPos: Position,
  wx: number,
  wy: number
): [number, number][] {
  const isSourceVertical = sourcePos === Position.Top || sourcePos === Position.Bottom;
  const isTargetVertical = targetPos === Position.Top || targetPos === Position.Bottom;

  if (isSourceVertical && !isTargetVertical) {
    // e.g. Top -> Left (like Fines < 150 um)
    return [
      [sx, sy],
      [sx, wy],
      [wx, wy],
      [wx, ty],
      [tx, ty],
    ];
  } else if (!isSourceVertical && isTargetVertical) {
    // e.g. Right -> Top or Left -> Bottom
    return [
      [sx, sy],
      [wx, sy],
      [wx, wy],
      [tx, wy],
      [tx, ty],
    ];
  } else if (isSourceVertical && isTargetVertical) {
    // Both vertical (e.g. Top -> Bottom)
    return [
      [sx, sy],
      [sx, wy],
      [tx, wy],
      [tx, ty],
    ];
  } else {
    // Both horizontal (e.g. Right -> Left like Concentrate)
    return [
      [sx, sy],
      [wx, sy],
      [wx, ty],
      [tx, ty],
    ];
  }
}

export const ProcessEdge: React.FC<EdgeProps> = memo(({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
  selected,
}) => {
  const edgeData = (data as unknown as ProcessEdgeData) || {
    streamType: 'slurry',
    color: '#374151',
    strokeWidth: 2,
    dashStyle: 'solid',
    animated: false,
    comments: [],
  };

  const streamConfig = STREAM_TYPES[edgeData.streamType] || STREAM_TYPES.slurry;
  const strokeColor = edgeData.color || streamConfig.color;
  const strokeWidth = edgeData.strokeWidth || streamConfig.strokeWidth;
  const comments = edgeData.comments || [];

  const { getZoom } = useReactFlow();

  const isSourceVertical = sourcePosition === Position.Top || sourcePosition === Position.Bottom;
  const isTargetVertical = targetPosition === Position.Top || targetPosition === Position.Bottom;

  // Custom step waypoint (centerX / centerY)
  const customCenterX = edgeData.customCenterX;
  const customCenterY = edgeData.customCenterY;
  const isDraggingWaypoint = useRef(false);

  // Waypoint position state
  const [localWaypoint, setLocalWaypoint] = useState({
    x: customCenterX ?? ((sourceX + targetX) / 2),
    y: customCenterY ?? ((sourceY + targetY) / 2),
  });

  // Check if waypoint has been customized by user
  const isCustomized = customCenterX !== undefined || customCenterY !== undefined || isDraggingWaypoint.current;

  // Calculate default step path
  const [defaultPath, defLabelX, defLabelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 8,
    centerX: customCenterX,
    centerY: customCenterY,
  });

  // Polyline coordinates when customized
  const customPoints = useMemo(() => {
    return getCustomWaypointPoints(
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      localWaypoint.x,
      localWaypoint.y
    );
  }, [sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, localWaypoint.x, localWaypoint.y]);

  // Calculate orthogonal path passing through (localWaypoint.x, localWaypoint.y) when customized
  const edgePath = isCustomized ? pointsToSvgPath(customPoints, 8) : defaultPath;

  // Path midpoint for label positioning: if customized, compute exact geometric midpoint along polyline
  const [customMidX, customMidY] = useMemo(() => {
    return isCustomized ? getPolylineMidpoint(customPoints) : [defLabelX, defLabelY];
  }, [isCustomized, customPoints, defLabelX, defLabelY]);

  const labelX = customMidX;
  const labelY = customMidY;

  // Exact anchor coordinates for the interactive waypoint handle so it never floats away from the line
  const waypointHandlePos = useMemo(() => {
    if (!isSourceVertical && !isTargetVertical) {
      // Horizontal routing: waypoint handle is anchored on the vertical step segment
      return { x: localWaypoint.x, y: (sourceY + targetY) / 2 };
    } else if (isSourceVertical && isTargetVertical) {
      // Vertical routing: waypoint handle is anchored on the horizontal step segment
      return { x: (sourceX + targetX) / 2, y: localWaypoint.y };
    } else {
      // Mixed routing: corner inflection point (wx, wy)
      return { x: localWaypoint.x, y: localWaypoint.y };
    }
  }, [isSourceVertical, isTargetVertical, sourceX, sourceY, targetX, targetY, localWaypoint]);

  useEffect(() => {
    if (!isDraggingWaypoint.current) {
      setLocalWaypoint({
        x: customCenterX ?? defLabelX,
        y: customCenterY ?? defLabelY,
      });
    }
  }, [customCenterX, customCenterY, defLabelX, defLabelY]);

  // Default label offset: -16px vertically so the label sits cleanly ABOVE the line
  const defaultOffsetY = -16;
  const offsetX = edgeData.labelOffsetX ?? 0;
  const offsetY = edgeData.labelOffsetY ?? defaultOffsetY;

  const [localOffset, setLocalOffset] = useState({ x: offsetX, y: offsetY });
  const isDraggingLabel = useRef(false);
  const hasDraggedLabelRef = useRef(false);
  const labelDragStartRef = useRef({ x: 0, y: 0, startX: 0, startY: 0 });

  useEffect(() => {
    setLocalOffset({ x: offsetX, y: offsetY });
  }, [offsetX, offsetY]);

  const getDashArray = () => {
    if (edgeData.dashStyle === 'dashed') return '6,4';
    if (edgeData.dashStyle === 'dotted') return '2,4';
    return undefined;
  };

  const openDraggableComments = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasDraggedLabelRef.current) return;
    window.dispatchEvent(
      new CustomEvent('metalflow:open-comments', {
        detail: {
          edgeId: id,
          edgeLabel: edgeData.label || streamConfig.label,
          label: edgeData.label || streamConfig.label,
          streamColor: strokeColor,
          color: strokeColor,
          comments,
        },
      })
    );
  };

  // Dragging the waypoint to reroute the orthogonal bend
  const handleWaypointMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();

    const zoom = getZoom() || 1;
    isDraggingWaypoint.current = true;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = localWaypoint.x;
    const startY = localWaypoint.y;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      moveEvent.stopPropagation();
      const dx = (moveEvent.clientX - startClientX) / zoom;
      const dy = (moveEvent.clientY - startClientY) / zoom;
      setLocalWaypoint({
        x: Math.round(startX + dx),
        y: Math.round(startY + dy),
      });
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      isDraggingWaypoint.current = false;
      upEvent.preventDefault();
      upEvent.stopPropagation();
      window.removeEventListener('mousemove', handleMouseMove, true);
      window.removeEventListener('mouseup', handleMouseUp, true);

      // Prevent immediate canvas click from deselecting the edge
      const suppressClick = (clickEvt: MouseEvent) => {
        clickEvt.preventDefault();
        clickEvt.stopPropagation();
        window.removeEventListener('click', suppressClick, true);
      };
      window.addEventListener('click', suppressClick, true);

      const dx = (upEvent.clientX - startClientX) / zoom;
      const dy = (upEvent.clientY - startClientY) / zoom;
      const finalX = Math.round(startX + dx);
      const finalY = Math.round(startY + dy);

      window.dispatchEvent(
        new CustomEvent('metalflow:update-edge-data', {
          detail: {
            edgeId: id,
            data: {
              customCenterX: finalX,
              customCenterY: finalY,
            },
          },
        })
      );
    };

    window.addEventListener('mousemove', handleMouseMove, true);
    window.addEventListener('mouseup', handleMouseUp, true);
  };

  const handleResetWaypoint = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(
      new CustomEvent('metalflow:update-edge-data', {
        detail: {
          edgeId: id,
          data: {
            customCenterX: undefined,
            customCenterY: undefined,
          },
        },
      })
    );
  };

  // Dragging the label & comment badge away from the line
  const handleLabelMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();

    const zoom = getZoom() || 1;
    isDraggingLabel.current = true;
    hasDraggedLabelRef.current = false;
    labelDragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: localOffset.x,
      startY: localOffset.y,
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDraggingLabel.current) return;
      const dx = (moveEvent.clientX - labelDragStartRef.current.x) / zoom;
      const dy = (moveEvent.clientY - labelDragStartRef.current.y) / zoom;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        hasDraggedLabelRef.current = true;
      }
      setLocalOffset({
        x: Math.round(labelDragStartRef.current.startX + dx),
        y: Math.round(labelDragStartRef.current.startY + dy),
      });
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      if (!isDraggingLabel.current) return;
      isDraggingLabel.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);

      const dx = (upEvent.clientX - labelDragStartRef.current.x) / zoom;
      const dy = (upEvent.clientY - labelDragStartRef.current.y) / zoom;
      const finalX = Math.round(labelDragStartRef.current.startX + dx);
      const finalY = Math.round(labelDragStartRef.current.startY + dy);

      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        hasDraggedLabelRef.current = true;
        window.dispatchEvent(
          new CustomEvent('metalflow:update-edge-label-pos', {
            detail: {
              edgeId: id,
              labelOffsetX: finalX,
              labelOffsetY: finalY,
            },
          })
        );
      }

      // Keep hasDraggedLabelRef true briefly so mouseup click does not trigger any dialog
      setTimeout(() => {
        hasDraggedLabelRef.current = false;
      }, 300);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const hasLabelOrComments = !!edgeData.label || comments.length > 0;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth: selected ? strokeWidth + 1.5 : strokeWidth,
          strokeDasharray: getDashArray(),
          filter: selected ? 'drop-shadow(0 0 3px rgba(37, 99, 235, 0.5))' : undefined,
        }}
        className={edgeData.animated ? 'animate-flow-dash' : ''}
      />

      {/* Interactive Waypoint / Bend Handle when edge is selected */}
      {selected && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${waypointHandlePos.x}px, ${waypointHandlePos.y}px)`,
              pointerEvents: 'all',
              zIndex: 1000,
            }}
            onMouseDown={handleWaypointMouseDown}
            onDoubleClick={handleResetWaypoint}
            className="nodrag nopan w-[7px] h-[7px] rounded-full bg-blue-600 border-[1.5px] border-white shadow-xs cursor-grab active:cursor-grabbing hover:scale-150 hover:bg-blue-700 transition-all relative before:absolute before:-inset-2.5 before:content-['']"
            title="Punto de inflexión de la corriente: Arrastra para modificar por dónde pasa la línea (Doble clic para restablecer)"
          />
        </EdgeLabelRenderer>
      )}

      {/* Stream Label and Comments Badge */}
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX + localOffset.x}px,${labelY + localOffset.y}px)`,
            pointerEvents: 'all',
            zIndex: 900,
          }}
          className={`nodrag nopan flex items-center gap-1 select-none group cursor-grab active:cursor-grabbing ${
            hasLabelOrComments ? 'visible' : 'hover:opacity-100'
          }`}
          onMouseDown={handleLabelMouseDown}
          onDoubleClick={openDraggableComments}
          onClick={(e) => e.stopPropagation()}
          title="Arrastra para mover la etiqueta; doble clic para abrir notas técnicas"
        >
          {/* Subtle drag handle on hover */}
          <div className="opacity-0 group-hover:opacity-60 text-slate-400 p-0.5 pointer-events-none">
            <GripHorizontal size={10} />
          </div>

          {/* Stream text label */}
          {edgeData.label && (
            <div
              style={{
                fontFamily: edgeData.labelFontFamily || 'Inter, sans-serif',
                fontSize: `${edgeData.labelFontSize || 11}px`,
                fontWeight: edgeData.labelBold === false ? 400 : 600,
                fontStyle: edgeData.labelItalic ? 'italic' : 'normal',
                textDecoration: edgeData.labelUnderline ? 'underline' : 'none',
                color: edgeData.labelColor || '#1E293B',
                backgroundColor:
                  edgeData.labelBgColor && edgeData.labelBgColor !== 'transparent'
                    ? edgeData.labelBgColor
                    : '#FFFFFF',
              }}
              className="px-2 py-0.5 rounded shadow-xs border border-slate-300 whitespace-nowrap hover:border-blue-500 hover:shadow transition-all cursor-pointer"
              onDoubleClick={openDraggableComments}
              onClick={(e) => e.stopPropagation()}
              title="Doble clic para ver o agregar notas técnicas"
            >
              {edgeData.label}
            </div>
          )}

          {/* Comment badge button - opens movable independent comments dialog ONLY on double-click */}
          <button
            type="button"
            onDoubleClick={openDraggableComments}
            onClick={(e) => e.stopPropagation()}
            className={`flex items-center justify-center rounded-full transition-all shadow-xs cursor-pointer ${
              comments.length > 0
                ? 'w-5 h-5 bg-blue-600 text-white hover:bg-blue-700'
                : 'w-4 h-4 bg-slate-100 text-slate-500 hover:bg-blue-500 hover:text-white opacity-0 group-hover:opacity-100'
            }`}
            title={comments.length > 0 ? `${comments.length} notas técnicas (Doble clic para abrir)` : 'Doble clic para agregar comentario'}
          >
            <MessageSquare size={10} className="pointer-events-none" />
            {comments.length > 0 && <span className="text-[9px] font-bold ml-0.5 pointer-events-none">{comments.length}</span>}
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
});

ProcessEdge.displayName = 'ProcessEdge';
