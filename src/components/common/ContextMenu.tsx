import React, { useEffect, useRef } from 'react';
import { Copy, Trash2, MessageSquare, Type, Layers } from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  targetType: 'canvas' | 'node' | 'edge';
  targetId?: string;
  onClose: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onAddComment?: () => void;
  onAddText?: () => void;
  onBringToFront?: () => void;
  onSendToBack?: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  targetType,
  onClose,
  onCopy,
  onPaste,
  onDuplicate,
  onDelete,
  onAddComment,
  onAddText,
  onBringToFront,
  onSendToBack,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as HTMLElement)) {
        onClose();
      }
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      style={{ left: `${x}px`, top: `${y}px` }}
      className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 py-1.5 w-48 text-xs select-none animate-in fade-in zoom-in-95 duration-100"
    >
      {targetType === 'edge' && onAddComment && (
        <>
          <button
            onClick={() => {
              onAddComment();
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-blue-50 text-blue-700 flex items-center gap-2 font-medium"
          >
            <MessageSquare size={14} />
            <span>Agregar comentario</span>
          </button>
          <div className="my-1 border-t border-slate-100" />
        </>
      )}

      {(targetType === 'node' || targetType === 'edge') && (
        <>
          <button
            onClick={() => {
              onCopy();
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center justify-between text-slate-700"
          >
            <span className="flex items-center gap-2">
              <Copy size={13} /> Copiar
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Ctrl+C</span>
          </button>
          <button
            onClick={() => {
              onDuplicate();
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center justify-between text-slate-700"
          >
            <span>Duplicar</span>
            <span className="text-[10px] text-slate-400 font-mono">Ctrl+D</span>
          </button>
        </>
      )}

      <button
        onClick={() => {
          onPaste();
          onClose();
        }}
        className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center justify-between text-slate-700"
      >
        <span>Pegar</span>
        <span className="text-[10px] text-slate-400 font-mono">Ctrl+V</span>
      </button>

      {targetType === 'canvas' && onAddText && (
        <button
          onClick={() => {
            onAddText();
            onClose();
          }}
          className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center gap-2 text-slate-700"
        >
          <Type size={13} />
          <span>Insertar texto</span>
        </button>
      )}

      {targetType === 'node' && (onBringToFront || onSendToBack) && (
        <>
          <div className="my-1 border-t border-slate-100" />
          {onBringToFront && (
            <button
              onClick={() => {
                onBringToFront();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center justify-between text-slate-700"
            >
              <span className="flex items-center gap-2">
                <Layers size={13} className="text-blue-600" /> Traer al Frente
              </span>
            </button>
          )}
          {onSendToBack && (
            <button
              onClick={() => {
                onSendToBack();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center justify-between text-slate-700"
            >
              <span className="flex items-center gap-2">
                <Layers size={13} className="text-slate-400" /> Enviar al Fondo
              </span>
            </button>
          )}
        </>
      )}

      {(targetType === 'node' || targetType === 'edge') && (
        <>
          <div className="my-1 border-t border-slate-100" />
          <button
            onClick={() => {
              onDelete();
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 flex items-center justify-between font-medium"
          >
            <span className="flex items-center gap-2">
              <Trash2 size={13} /> Eliminar
            </span>
            <span className="text-[10px] text-red-400 font-mono">Supr</span>
          </button>
        </>
      )}
    </div>
  );
};
