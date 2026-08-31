import React, { useState } from 'react';
import { X, Plus, Trash2, Clock, CheckCircle2, Circle } from 'lucide-react';
import { ReminderItem } from '../types';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: ReminderItem[];
  onAddReminder: (reminder: { task: string; timeStr: string }) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
}) => {
  const [task, setTask] = useState('');
  const [timeStr, setTimeStr] = useState('Today at 18:00');
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;
    onAddReminder({
      task: task.trim(),
      timeStr: timeStr.trim() || 'Today',
    });
    setTask('');
    setTimeStr('Today at 18:00');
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
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Active Reminders & Alerts
              </h3>
              <p className="text-[11px] font-light text-slate-400">
                Scheduled notifications and priority tasks
              </p>
            </div>
          </div>
          <button
            id="close-reminder-modal"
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
                <label className="block text-xs font-medium text-slate-300 mb-1">Task / Alert</label>
                <input
                  type="text"
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  placeholder="e.g., Review project deliverables..."
                  className="w-full bg-[#161a22] border border-white/[0.08] focus:border-[#00f3ff]/50 rounded-md px-3 py-1.5 text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/30"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Time / Schedule</label>
                <input
                  type="text"
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  placeholder="e.g., Today at 18:00"
                  className="w-full bg-[#161a22] border border-white/[0.08] focus:border-[#00f3ff]/50 rounded-md px-3 py-1.5 text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/30"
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
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Reminder</span>
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2 px-3 rounded-lg border border-dashed border-white/[0.15] hover:border-[#00f3ff]/50 hover:bg-[#00f3ff]/5 text-slate-300 hover:text-[#00f3ff] text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Reminder</span>
            </button>
          )}

          {/* Reminders List */}
          <div className="space-y-2">
            {reminders.length === 0 && !isAdding ? (
              <div className="text-center py-8 text-slate-500 text-xs font-light">
                No reminders scheduled.
              </div>
            ) : (
              reminders.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-lg bg-[#0d0f12] border transition-colors flex items-center justify-between group ${
                    item.completed 
                      ? 'border-white/[0.04] opacity-60' 
                      : 'border-white/[0.08] hover:border-white/[0.14]'
                  }`}
                >
                  <div className="flex items-center space-x-3 pr-2">
                    <button
                      onClick={() => onToggleReminder(item.id)}
                      className="text-slate-400 hover:text-[#00f3ff] transition-colors cursor-pointer"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                    <div>
                      <div className={`text-xs font-medium ${item.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {item.task}
                      </div>
                      <div className="text-[10px] text-slate-400 font-light flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-[#00f3ff]/60" />
                        <span>{item.timeStr}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteReminder(item.id)}
                    title="Delete Reminder"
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
