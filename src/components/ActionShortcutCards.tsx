import React, { useState, useEffect } from 'react';
import { 
  SunMedium, 
  FileText, 
  Clock, 
  Timer, 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface ActionShortcutCardsProps {
  onTriggerAction: (prompt: string, actionTag?: string) => void;
  onOpenNotes: () => void;
  onOpenReminders: () => void;
  notesCount: number;
  remindersCount: number;
  disabled?: boolean;
}

export const ActionShortcutCards: React.FC<ActionShortcutCardsProps> = ({
  onTriggerAction,
  onOpenNotes,
  onOpenReminders,
  notesCount,
  remindersCount,
  disabled,
}) => {
  // Built-in Quick Timer widget
  const [timerSeconds, setTimerSeconds] = useState<number>(300); // 5 minutes default
  const [initialSeconds, setInitialSeconds] = useState<number>(300);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      // Play web audio chime
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
      } catch (e) {
        console.error('Audio chime error:', e);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSetTimerPreset = (secs: number) => {
    setIsTimerRunning(false);
    setInitialSeconds(secs);
    setTimerSeconds(secs);
  };

  const quickPrompts = [
    { label: "Summarize today's goals", prompt: "Give me a concise 3-point summary of my productivity goals for today." },
    { label: "Draft follow-up email", prompt: "Draft a concise, polite follow-up email to a project stakeholder." },
    { label: "Explain quantum computing", prompt: "Explain the core concept of quantum computing in two clear sentences." },
    { label: "Analyze code logic", prompt: "What are the top 3 best practices for writing clean asynchronous TypeScript code?" },
  ];

  return (
    <div className="flex flex-col space-y-3.5 h-full">
      {/* 1. Daily Briefing Card */}
      <div 
        onClick={() => !disabled && onTriggerAction('Provide a full daily executive briefing: status report, priorities, and schedule overview.', 'BRIEFING')}
        className={`surface-card-interactive p-4 cursor-pointer relative overflow-hidden group ${
          disabled ? 'opacity-50 pointer-events-none' : ''
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-[#00f3ff]/10 text-[#00f3ff] border border-[#00f3ff]/20">
              <SunMedium className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-[#00f3ff] transition-colors">
                Daily Briefing
              </h3>
              <p className="text-xs font-light text-slate-400 mt-0.5">
                Executive schedule & priority overview
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-[#00f3ff] group-hover:translate-x-0.5 transition-all mt-1" />
        </div>
      </div>

      {/* 2. Dual Actions: Draft Note & Reminders Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Draft Note */}
        <button
          id="btn-draft-note"
          onClick={onOpenNotes}
          className="surface-card-interactive p-3.5 text-left cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-1.5 rounded-md bg-white/[0.04] text-slate-300 group-hover:text-[#00f3ff] group-hover:bg-[#00f3ff]/10 transition-colors">
              <FileText className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-white/[0.04] text-slate-400">
              {notesCount}
            </span>
          </div>
          <div className="text-xs font-bold text-slate-200 group-hover:text-white">
            Draft Note
          </div>
          <div className="text-[11px] font-light text-slate-400 mt-0.5">
            Manage notes
          </div>
        </button>

        {/* Set Timer / Reminders */}
        <button
          id="btn-set-reminder"
          onClick={onOpenReminders}
          className="surface-card-interactive p-3.5 text-left cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-1.5 rounded-md bg-white/[0.04] text-slate-300 group-hover:text-[#00f3ff] group-hover:bg-[#00f3ff]/10 transition-colors">
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-white/[0.04] text-slate-400">
              {remindersCount}
            </span>
          </div>
          <div className="text-xs font-bold text-slate-200 group-hover:text-white">
            Reminders
          </div>
          <div className="text-[11px] font-light text-slate-400 mt-0.5">
            Manage alerts
          </div>
        </button>
      </div>

      {/* 3. Interactive Quick Timer Card */}
      <div className="surface-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Timer className="w-4 h-4 text-[#00f3ff]" />
            <h4 className="text-xs font-bold text-white">
              Focus Timer
            </h4>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleSetTimerPreset(60)}
              className={`px-1.5 py-0.5 text-[10px] font-medium rounded border transition-colors cursor-pointer ${
                initialSeconds === 60 
                  ? 'border-[#00f3ff]/40 bg-[#00f3ff]/10 text-[#00f3ff]' 
                  : 'border-white/[0.08] text-slate-400 hover:text-white'
              }`}
            >
              1m
            </button>
            <button
              onClick={() => handleSetTimerPreset(300)}
              className={`px-1.5 py-0.5 text-[10px] font-medium rounded border transition-colors cursor-pointer ${
                initialSeconds === 300 
                  ? 'border-[#00f3ff]/40 bg-[#00f3ff]/10 text-[#00f3ff]' 
                  : 'border-white/[0.08] text-slate-400 hover:text-white'
              }`}
            >
              5m
            </button>
            <button
              onClick={() => handleSetTimerPreset(1500)}
              className={`px-1.5 py-0.5 text-[10px] font-medium rounded border transition-colors cursor-pointer ${
                initialSeconds === 1500 
                  ? 'border-[#00f3ff]/40 bg-[#00f3ff]/10 text-[#00f3ff]' 
                  : 'border-white/[0.08] text-slate-400 hover:text-white'
              }`}
            >
              25m
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between bg-[#0d0f12] border border-white/[0.08] rounded-lg p-2.5">
          <div className="text-xl font-bold text-white tracking-wider">
            {formatTimer(timerSeconds)}
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                isTimerRunning 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                  : 'bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30'
              }`}
            >
              {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isTimerRunning ? 'Pause' : 'Start'}</span>
            </button>
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(initialSeconds);
              }}
              title="Reset timer"
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Quick Query Shortcut Chips */}
      <div className="surface-card p-4 flex-1">
        <div className="flex items-center space-x-2 mb-3">
          <Sparkles className="w-4 h-4 text-[#00f3ff]" />
          <h4 className="text-xs font-bold text-white">
            Quick Queries
          </h4>
        </div>
        <div className="space-y-2">
          {quickPrompts.map((item, idx) => (
            <button
              key={idx}
              disabled={disabled}
              onClick={() => onTriggerAction(item.prompt, 'QUERY')}
              className="w-full text-left p-2.5 rounded-lg bg-[#0d0f12] hover:bg-[#1c222d] border border-white/[0.06] hover:border-[#00f3ff]/30 text-xs font-medium text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-between group disabled:opacity-40"
            >
              <span className="truncate pr-2">{item.label}</span>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-[#00f3ff] group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
