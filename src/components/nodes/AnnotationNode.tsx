import React, { memo, useState } from 'react';
import { NodeProps, NodeResizer } from '@xyflow/react';
import { AnnotationNodeData } from '../../types/equipment';

export const AnnotationNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as AnnotationNodeData;
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(nodeData.title || 'Texto');

  return (
    <div
      className={`relative px-2 py-1 rounded transition-all select-none ${
        selected ? 'ring-2 ring-blue-500' : ''
      }`}
      style={{
        backgroundColor: nodeData.backgroundColor || 'transparent',
        borderWidth: `${nodeData.borderWidth ?? 0}px`,
        borderColor: nodeData.borderColor || 'transparent',
        borderStyle: nodeData.borderStyle || 'none',
        color: nodeData.color || '#1E40AF',
        fontSize: `${nodeData.fontSize || 12}px`,
        fontWeight: nodeData.isHeader ? 700 : 500,
      }}
      onDoubleClick={() => setIsEditing(true)}
    >
      <NodeResizer isVisible={selected} minWidth={30} minHeight={20} />

      {isEditing ? (
        <input
          type="text"
          value={text}
          autoFocus
          className="bg-white text-slate-800 border border-blue-400 rounded px-1 text-xs outline-none shadow-sm"
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            setIsEditing(false);
            nodeData.title = text;
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setIsEditing(false);
              nodeData.title = text;
            }
          }}
        />
      ) : (
        <span className="whitespace-pre-wrap">{text}</span>
      )}
    </div>
  );
});

AnnotationNode.displayName = 'AnnotationNode';
