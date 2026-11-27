import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Plus, Trash2, GripHorizontal, User } from 'lucide-react';
import { LineComment } from '../../types/equipment';

interface DraggableCommentsDialogProps {
  isOpen: boolean;
  edgeId: string;
  edgeLabel: string;
  streamColor: string;
  comments: LineComment[];
  onClose: () => void;
  onAddComment: (edgeId: string, comment: LineComment) => void;
  onDeleteComment: (edgeId: string, commentId: string) => void;
  initialPosition?: { x: number; y: number };
}

export const DraggableCommentsDialog: React.FC<DraggableCommentsDialogProps> = ({
  isOpen,
  edgeId,
  edgeLabel,
  streamColor,
  comments,
  onClose,
  onAddComment,
  onDeleteComment,
  initialPosition = { x: 350, y: 120 },
}) => {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: initialPosition.x,
    posY: initialPosition.y,
  });

  const [newText, setNewText] = useState('');
  const [author, setAuthor] = useState('Metalurgista');

  // Close when clicking outside of the comments dialog or pressing Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: PointerEvent) => {
      if (isDraggingRef.current) return;
      if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    // Use capture: true so React Flow or other canvas stopPropagation calls do not block the event
    const timer = setTimeout(() => {
      document.addEventListener('pointerdown', handleClickOutside, true);
      window.addEventListener('keydown', handleKeyDown, true);
    }, 150);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', handleClickOutside, true);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose]);

  // Constrain initial position inside the canvas area (never overlaps sidebar or topbar)
  useEffect(() => {
    const canvasEl = document.querySelector('.flowsheet-canvas');
    if (canvasEl) {
      const rect = canvasEl.getBoundingClientRect();
      const initialX = Math.round(rect.left + Math.max(20, (rect.width - 370) / 2));
      const initialY = Math.round(rect.top + 30);
      setPosition({ x: initialX, y: initialY });
    } else {
      setPosition(initialPosition);
    }
  }, [edgeId]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    isDraggingRef.current = true;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };

    const canvasEl = document.querySelector('.flowsheet-canvas');
    const canvasBounds = canvasEl
      ? canvasEl.getBoundingClientRect()
      : {
          left: 336,
          top: 56,
          right: window.innerWidth - 320,
          bottom: window.innerHeight,
        };

    const dialogWidth = 370;
    const dialogHeight = 280;

    // Strict clamping within the drawing canvas
    const minX = canvasBounds.left + 8;
    const maxX = Math.max(minX, canvasBounds.right - dialogWidth - 8);
    const minY = canvasBounds.top + 8;
    const maxY = Math.max(minY, canvasBounds.bottom - dialogHeight - 8);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - dragRef.current.startX;
      const dy = moveEvent.clientY - dragRef.current.startY;
      setPosition({
        x: Math.max(minX, Math.min(maxX, dragRef.current.posX + dx)),
        y: Math.max(minY, Math.min(maxY, dragRef.current.posY + dy)),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 50);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;

    const newComment: LineComment = {
      id: `comm_${Date.now()}`,
      author: author.trim() || 'Metalurgista',
      text: newText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onAddComment(edgeId, newComment);
    setNewText('');
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dialogRef}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      className="fixed z-50 w-92 bg-white rounded-xl shadow-2xl border border-slate-300 overflow-hidden flex flex-col text-xs select-none animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Draggable Header */}
      <div
        onMouseDown={handleMouseDown}
        className="px-3 py-2.5 bg-slate-900 text-white flex items-center justify-between cursor-move hover:bg-slate-800 transition-colors"
        title="Arrastra para mover este cuadro de comentarios a cualquier lugar"
      >
        <div className="flex items-center gap-2">
          <GripHorizontal size={14} className="text-slate-400" />
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: streamColor }} />
          <span className="font-bold text-xs truncate max-w-[180px]">
            {edgeLabel || 'Línea de Proceso'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded-full font-bold">
            {comments.length}
          </span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Subheader info */}
      <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
        <span>Notas técnicas independientes</span>
        <span className="italic text-[10px]">Arrastrable libremente</span>
      </div>

      {/* Comments List */}
      <div className="max-h-56 overflow-y-auto p-3 space-y-2 bg-slate-50/50">
        {comments.length === 0 ? (
          <div className="text-center py-4 text-slate-400 italic text-[11px]">
            No hay comentarios en esta conexión aún.
          </div>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className="bg-white border border-slate-200 rounded-lg p-2.5 relative group shadow-2xs"
            >
              <div className="flex items-center justify-between text-[10px] mb-1">
                <span className="font-bold text-blue-700 flex items-center gap-1">
                  <User size={10} />
                  {c.author}
                </span>
                <span className="text-slate-400 font-mono">{c.timestamp}</span>
              </div>
              <p className="text-slate-800 text-xs leading-relaxed pr-4 select-text">{c.text}</p>
              <button
                onClick={() => onDeleteComment(edgeId, c.id)}
                className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                title="Eliminar comentario"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleAdd} className="p-3 bg-white border-t border-slate-200">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder="Autor"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-24 shrink-0 bg-slate-50 border border-slate-300 rounded px-2 py-1.5 text-[11px] text-slate-800 outline-none focus:border-blue-500 font-medium"
          />
          <input
            type="text"
            placeholder="Nota técnica (ej. 65% sólidos)..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="flex-1 min-w-0 bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 shrink-0 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold flex items-center justify-center shadow-xs transition-colors"
            title="Guardar comentario"
          >
            <Plus size={14} />
          </button>
        </div>
      </form>
    </div>
  );
};
