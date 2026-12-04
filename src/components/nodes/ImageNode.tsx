import React, { memo, useState, useEffect } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';
import { ImageNodeData } from '../../types/equipment';

export const ImageNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as ImageNodeData;

  const [dimensions, setDimensions] = useState({
    width: nodeData.width || 240,
    height: nodeData.height || 160,
  });

  useEffect(() => {
    if (nodeData.width && nodeData.height) {
      setDimensions({ width: nodeData.width, height: nodeData.height });
    }
  }, [nodeData.width, nodeData.height]);

  const opacity = typeof nodeData.opacity === 'number' ? nodeData.opacity : 1;
  const fit = nodeData.fit || 'contain';
  const rotation = nodeData.rotation || 0;
  const borderWidth = nodeData.borderWidth ?? 0;
  const borderColor = nodeData.borderColor || '#CBD5E1';
  const borderRadius = nodeData.borderRadius ?? 4;

  return (
    <div
      className={`hover-handles-node relative group select-none transition-shadow ${
        selected ? 'outline outline-2 outline-dashed outline-blue-500 rounded-sm' : ''
      }`}
      style={{
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
        backgroundColor: 'transparent',
        transform: `rotate(${rotation}deg)`,
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={50}
        minHeight={50}
        onResize={(_, { width, height }) => {
          setDimensions({ width: Math.round(width), height: Math.round(height) });
        }}
        onResizeEnd={(_, { width, height }) => {
          window.dispatchEvent(
            new CustomEvent('metalflow:update-node-data', {
              detail: {
                id,
                data: {
                  width: Math.round(width),
                  height: Math.round(height),
                },
              },
            })
          );
        }}
        lineClassName="border-blue-500 border-dashed"
        handleClassName="h-3 w-3 bg-white border-2 border-blue-600 rounded-sm shadow-md"
      />

      {/* Connection Handles (Top, Bottom, Left, Right) */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        isConnectable={true}
        style={{ top: 0, left: '50%', transform: 'translate(-50%, -50%)' }}
        title="Conexión Superior"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        isConnectable={true}
        style={{ bottom: 0, left: '50%', transform: 'translate(-50%, 50%)' }}
        title="Conexión Inferior"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        isConnectable={true}
        style={{ top: '50%', left: 0, transform: 'translate(-50%, -50%)' }}
        title="Conexión Izquierda"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        isConnectable={true}
        style={{ top: '50%', right: 0, transform: 'translate(50%, -50%)' }}
        title="Conexión Derecha"
      />

      {/* Image Content Container */}
      <div
        className="w-full h-full overflow-hidden flex items-center justify-center pointer-events-none"
        style={{
          opacity,
          borderRadius: `${borderRadius}px`,
          border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        }}
      >
        {nodeData.src ? (
          <img
            src={nodeData.src}
            alt={nodeData.name || 'Imagen adjunta'}
            className="w-full h-full select-none"
            style={{
              objectFit: fit,
              pointerEvents: 'none',
            }}
            draggable={false}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 text-xs border border-dashed border-slate-300 p-2 text-center">
            <span>Sin imagen</span>
          </div>
        )}
      </div>

      {/* Optional Caption */}
      {nodeData.showCaption !== false && nodeData.caption && (
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-center whitespace-nowrap pointer-events-none text-[11px] font-semibold text-slate-800 bg-white/90 px-2 py-0.5 rounded shadow-xs border border-slate-200"
        >
          {nodeData.caption}
        </div>
      )}
    </div>
  );
});

ImageNode.displayName = 'ImageNode';
