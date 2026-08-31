import React, { useState } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Square, 
  Volume2, 
  VolumeX, 
  Sparkles,
  RefreshCw,
  CornerDownLeft
} from 'lucide-react';
import { AssistantState } from '../types';

interface VoiceHubProps {
  state: AssistantState;
  onToggleListen: () => void;
  onStopSpeaking: () => void;
  onSendMessage: (text: string) => void;
  interimTranscript: string;
  latestResponse?: string;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const VoiceHub: React.FC<VoiceHubProps> = ({
  state,
  onToggleListen,
  onStopSpeaking,
  onSendMessage,
  interimTranscript,
  latestResponse,
  isMuted,
  onToggleMute,
}) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || state === 'processing') return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  // Determine core visual styling and glow
  const isListening進 = state === 'listening';
  const isSpeaking = state === 'speaking';
  const isProcessing = state === 'processing';

  const getSubtitleText = () => {
    if (isListening進) {
      return interimTranscript || 'Listening... Speak now';
    }
    if (isProcessing) {
      return 'Processing neural transmission...';
    }
    if (isSpeaking) {
      return latestResponse || 'Speaking response...';
    }
    return latestResponse ? `"${latestResponse.slice(0, 100)}${latestResponse.length > 100 ? '...' : ''}"` : 'Tap the core or start speaking';
  };

  return (
    <div className="surface-card p-6 sm:p-8 flex flex-col items-center justify-between relative overflow-hidden h-full min-h-[440px]">
      {/* Background ambient radial glow */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          isListening進 
            ? 'opacity-30 bg-[radial-gradient(circle_at_center,rgba(0,243,255,0.4)_0%,transparent_70%)]' 
            : isSpeaking 
            ? 'opacity-25 bg-[radial-gradient(circle_at_center,rgba(255,69,0,0.35)_0%,transparent_70%)]' 
            : 'opacity-15 bg-[radial-gradient(circle_at_center,rgba(0,243,255,0.25)_0%,transparent_70%)]'
        }`}
      />

      {/* Top micro status bar */}
      <div className="w-full flex items-center justify-between text-xs text-slate-400 z-10">
        <span className="flex items-center gap-1.5 font-medium">
          <span className={`w-1.5 h-1.5 rounded-full ${
            isListening進 ? 'bg-[#00f3ff] animate-ping' : isSpeaking ? 'bg-[#ff4500]' : 'bg-emerald-400'
          }`} />
          Voice Matrix
        </span>

        {isSpeaking && (
          <button
            onClick={onStopSpeaking}
            className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 bg-rose-950/30 px-2 py-0.5 rounded border border-rose-800/40 cursor-pointer transition-colors"
          >
            <Square className="w-3 h-3 fill-rose-400" />
            <span>Stop Speaking</span>
          </button>
        )}
      </div>

      {/* Central Animated Circular Orb Core */}
      <div className="my-auto py-6 flex flex-col items-center justify-center relative z-10">
        {/* Outer Ring Micro-interactions */}
        <div className="relative flex items-center justify-center">
          {/* Animated concentric rings */}
          <div 
            className={`absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full border border-white/[0.06] transition-all duration-500 pointer-events-none ${
              isListening進 
                ? 'border-[#00f3ff]/40 animate-spin-slow scale-110' 
                : isSpeaking 
                ? 'border-[#ff4500]/30 animate-spin-reverse' 
                : 'animate-spin-slow opacity-60'
            }`}
          />

          <div 
            className={`absolute w-44 h-44 sm:w-50 sm:h-50 rounded-full border border-dashed transition-all duration-300 pointer-events-none ${
              isListening進 
                ? 'border-[#00f3ff]/60 scale-105 animate-spin-reverse' 
                : isSpeaking 
                ? 'border-[#ff4500]/40' 
                : 'border-white/[0.04]'
            }`}
          />

          {/* Interactive Core Button */}
          <button
            id="central-voice-orb"
            onClick={onToggleListen}
            title={isListening進 ? 'Click to stop listening' : 'Click to speak to J.A.R.V.I.S.'}
            className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center transition-all duration-300 cursor-pointer relative group ${
              isListening進 
                ? 'bg-gradient-to-b from-[#00f3ff]/20 to-[#00f3ff]/5 border-2 border-[#00f3ff] animate-orb-listening text-[#00f3ff]' 
                : isSpeaking 
                ? 'bg-gradient-to-b from-[#ff4500]/20 to-[#ff4500]/5 border-2 border-[#ff4500] animate-orb-speaking text-[#ff4500]' 
                : isProcessing 
                ? 'bg-gradient-to-b from-purple-500/20 to-purple-500/5 border-2 border-purple-400 text-purple-300' 
                : 'bg-gradient-to-b from-[#1c222d] to-[#12151b] border border-[#00f3ff]/30 text-[#00f3ff] hover:border-[#00f3ff] animate-orb-breathe'
            }`}
          >
            {/* Core Icon */}
            {isProcessing ? (
              <RefreshCw className="w-8 h-8 sm:w-10 sm:h-10 animate-spin text-purple-400" />
            ) : isListening進 ? (
              <Mic className="w-8 h-8 sm:w-10 sm:h-10 animate-pulse text-[#00f3ff]" />
            ) : isSpeaking ? (
              <Volume2 className="w-8 h-8 sm:w-10 sm:h-10 animate-bounce text-[#ff4500]" />
            ) : (
              <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-[#00f3ff] group-hover:scale-110 transition-transform duration-200" />
            )}

            <span className="text-[11px] font-medium tracking-wide mt-2 text-slate-300">
              {isListening進 ? 'Listening' : isProcessing ? 'Thinking' : isSpeaking ? 'Speaking' : 'Click to Speak'}
            </span>
          </button>
        </div>

        {/* Subtitle text showing live transcription or current system state */}
        <div className="mt-8 text-center max-w-sm px-4">
          <p 
            id="voice-hub-subtitle"
            className={`text-sm leading-relaxed transition-all duration-200 ${
              isListening進 
                ? 'text-[#00f3ff] font-medium' 
                : isProcessing 
                ? 'text-purple-300 italic' 
                : isSpeaking 
                ? 'text-slate-200' 
                : 'text-slate-400'
            }`}
          >
            {getSubtitleText()}
          </p>
        </div>
      </div>

      {/* Bottom Command Text Input Bar */}
      <div className="w-full z-10 pt-4 border-t border-white/[0.06]">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            id="voice-hub-text-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message or press the orb to speak..."
            disabled={state === 'processing'}
            className="w-full bg-[#0d0f12] border border-white/[0.08] focus:border-[#00f3ff]/50 rounded-lg px-3.5 py-2.5 pr-20 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/30 transition-colors"
          />
          <div className="absolute right-1.5 flex items-center space-x-1">
            <button
              type="button"
              id="voice-hub-mic-btn"
              onClick={onToggleListen}
              title="Voice Input"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                isListening進 
                  ? 'bg-[#00f3ff] text-[#0d0f12]' 
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              type="submit"
              id="voice-hub-send-btn"
              disabled={!inputText.trim() || state === 'processing'}
              className="p-1.5 rounded-md bg-[#00f3ff]/10 hover:bg-[#00f3ff]/20 text-[#00f3ff] disabled:opacity-30 transition-colors cursor-pointer"
            >
              <CornerDownLeft className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
