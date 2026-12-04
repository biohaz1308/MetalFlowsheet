import React, { memo, useState, useEffect } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';
import { AnnotationNodeData } from '../../types/equipment';

export const AnnotationNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as AnnotationNodeData;
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(nodeData.title ?? '');

  useEffect(() => {
    setText(nodeData.title ?? '');
  }, [nodeData.title]);

  const commitText = () => {
    setIsEditing(false);
    window.dispatchEvent(
      new CustomEvent('metalflow:update-node-data', {
        detail: { id, nodeId: id, data: { title: text } },
      })
    );
  };

  const sides: { id: string; position: Position; style: React.CSSProperties }[] = [
    { id: 'right', position: Position.Right, style: { left: '100%', top: '50%' } },
    { id: 'left', position: Position.Left, style: { left: '0%', top: '50%' } },
    { id: 'bottom', position: Position.Bottom, style: { left: '50%', top: '100%' } },
    { id: 'top', position: Position.Top, style: { left: '50%', top: '0%' } },
  ];

  // Free-ending stream terminal anchor (e.g. Cyclone O/F to next stage or open exit)
  if (nodeData.isEndpoint) {
    return (
      <div
        className={`hover-handles-node group relative px-2 py-0.5 rounded-full transition-all select-none flex items-center gap-1 min-w-[16px] min-h-[16px] ${
          selected ? 'ring-2 ring-blue-500 bg-blue-50/80' : 'hover:bg-slate-100/90'
        }`}
        style={{
          color: nodeData.color || '#1E293B',
          fontSize: `${nodeData.fontSize || 11}px`,
          fontFamily: nodeData.fontFamily || 'Inter, sans-serif',
          fontWeight: nodeData.fontBold === false ? 400 : 700,
          fontStyle: nodeData.fontItalic ? 'italic' : 'normal',
          textDecoration: nodeData.fontUnderline ? 'underline' : 'none',
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setIsEditing(true);
        }}
        title="Terminal de corriente libre · Doble clic para escribir nombre (ej. O/F a Flotación) · Aparece en el Balance de Masa"
      >
        {/* Subtle anchor dot when unlabeled */}
        {!text && !isEditing && (
          <span
            className="w-2.5 h-2.5 rounded-full border border-white shadow-xs inline-block"
            style={{ backgroundColor: nodeData.color || '#374151' }}
          />
        )}

        {isEditing ? (
          <input
            type="text"
            value={text}
            autoFocus
            placeholder="Ej. O/F a Flotación"
            className="bg-white text-slate-800 border border-blue-400 rounded px-1.5 py-0.5 text-[11px] outline-none shadow-sm min-w-[100px]"
            onChange={(e) => setText(e.target.value)}
            onBlur={commitText}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitText();
              if (e.key === 'Escape') {
                setText(nodeData.title ?? '');
                setIsEditing(false);
              }
            }}
          />
        ) : (
          text && (
            <span
              className="whitespace-nowrap px-1.5 py-0.5 border border-slate-300 rounded shadow-2xs"
              style={{
                backgroundColor:
                  nodeData.backgroundColor && nodeData.backgroundColor !== 'transparent'
                    ? nodeData.backgroundColor
                    : 'rgba(255, 255, 255, 0.95)',
              }}
            >
              {text}
            </span>
          )
        )}

        {/* Center/4-side handles hidden unless hovered */}
        {sides.map((s) => (
          <React.Fragment key={s.id}>
            <Handle
              id={s.id}
              type="source"
              position={s.position}
              isConnectable={true}
              isConnectableStart={true}
              isConnectableEnd={true}
              style={{
                position: 'absolute',
                ...s.style,
                bottom: 'auto',
                right: 'auto',
                transform: 'translate(-50%, -50%)',
              }}
            />
            <Handle
              id={`${s.id}-target`}
              type="target"
              position={s.position}
              className="handle-ghost"
              isConnectable={true}
              isConnectableStart={true}
              isConnectableEnd={true}
              style={{
                position: 'absolute',
                ...s.style,
                bottom: 'auto',
                right: 'auto',
                transform: 'translate(-50%, -50%)',
              }}
            />
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div
      className={`hover-handles-node group relative px-2.5 py-1.5 rounded-md transition-all select-none shadow-2xs ${
        selected ? 'ring-2 ring-blue-500' : ''
      }`}
      style={{
        backgroundColor: nodeData.backgroundColor || 'transparent',
        borderWidth: `${nodeData.borderWidth ?? 0}px`,
        borderColor: nodeData.borderColor || 'transparent',
        borderStyle: nodeData.borderStyle || 'none',
        color: nodeData.color || '#1E40AF',
        fontSize: `${nodeData.fontSize || 12}px`,
        fontFamily: nodeData.fontFamily || 'Inter, sans-serif',
        fontWeight: nodeData.fontBold !== undefined ? (nodeData.fontBold ? 700 : 400) : nodeData.isHeader ? 700 : 600,
        fontStyle: nodeData.fontItalic ? 'italic' : 'normal',
        textDecoration: nodeData.fontUnderline ? 'underline' : 'none',
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      title="Doble clic para editar texto · Pasa el mouse encima para ver los puntos de conexión"
    >
      <NodeResizer isVisible={selected} minWidth={40} minHeight={24} />

      {isEditing ? (
        <input
          type="text"
          value={text}
          autoFocus
          className="bg-white text-slate-800 border border-blue-400 rounded px-1.5 py-0.5 text-xs outline-none shadow-sm min-w-[90px]"
          onChange={(e) => setText(e.target.value)}
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitText();
            if (e.key === 'Escape') {
              setText(nodeData.title || 'Texto');
              setIsEditing(false);
            }
          }}
        />
      ) : (
        <span className="whitespace-pre-wrap">{text}</span>
      )}

      {/* 4-Side Universal Connection Handles (HIDDEN unless mouse hovers over the box!) */}
      {sides.map((s) => (
        <React.Fragment key={s.id}>
          <Handle
            id={s.id}
            type="source"
            position={s.position}
            isConnectable={true}
            isConnectableStart={true}
            isConnectableEnd={true}
            style={{
              position: 'absolute',
              ...s.style,
              bottom: 'auto',
              right: 'auto',
              transform: 'translate(-50%, -50%)',
            }}
          />
          <Handle
            id={`${s.id}-target`}
            type="target"
            position={s.position}
            className="handle-ghost"
            isConnectable={true}
            isConnectableStart={true}
            isConnectableEnd={true}
            style={{
              position: 'absolute',
              ...s.style,
              bottom: 'auto',
              right: 'auto',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
});

AnnotationNode.displayName = 'AnnotationNode';
