import React, { useState } from 'react';
import { X, Plus, Trash2, FileText, Check } from 'lucide-react';
import { QuickNote } from '../types';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: QuickNote[];
  onSaveNote: (note: { title: string; content: string }) => void;
  onDeleteNote: (id: string) => void;
}

export const NoteModal: React.FC<NoteModalProps> = ({
  isOpen,
  onClose,
  notes,
  onSaveNote,
  onDeleteNote,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    onSaveNote({
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
    });
    setTitle('');
    setContent('');
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-lg surface-card shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#161a22]">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-[#00f3ff]/10 text-[#00f3ff]">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Draft Notes & Logs
              </h3>
              <p className="text-[11px] font-light text-slate-400">
                Personal quick-access scratchpad
              </p>
            </div>
          </div>
          <button
            id="close-note-modal"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isAdding ? (
            <form onSubmit={handleSubmit} className="p-4 rounded-lg bg-[#0d0f12] border border-[#00f3ff]/30 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title..."
                  className="w-full bg-[#161a22] border border-white/[0.08] focus:border-[#00f3ff]/50 rounded-md px-3 py-1.5 text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/30"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Content</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type your notes here..."
                  rows={3}
                  className="w-full bg-[#161a22] border border-white/[0.08] focus:border-[#00f3ff]/50 rounded-md px-3 py-1.5 text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/30 resize-none"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded-md border border-white/[0.08] text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-md bg-[#00f3ff] text-[#0d0f12] text-xs font-semibold hover:bg-[#00f3ff]/90 flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Note</span>
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2 px-3 rounded-lg border border-dashed border-white/[0.15] hover:border-[#00f3ff]/50 hover:bg-[#00f3ff]/5 text-slate-300 hover:text-[#00f3ff] text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Note</span>
            </button>
          )}

          {/* Notes list */}
          <div className="space-y-2.5">
            {notes.length === 0 && !isAdding ? (
              <div className="text-center py-8 text-slate-500 text-xs font-light">
                No notes created yet.
              </div>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="p-3.5 rounded-lg bg-[#0d0f12] border border-white/[0.06] hover:border-white/[0.12] transition-colors flex items-start justify-between group"
                >
                  <div className="space-y-1 pr-2">
                    <h4 className="text-xs font-bold text-slate-200">{note.title}</h4>
                    <p className="text-xs font-light text-slate-400 whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                    <span className="text-[10px] text-slate-500 font-light block mt-1">
                      {note.createdAt}
                    </span>
                  </div>
                  <button
                    onClick={() => onDeleteNote(note.id)}
                    title="Delete Note"
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
