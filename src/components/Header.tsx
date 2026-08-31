import React, { useState } from 'react';
import { 
  Settings, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Sparkles,
  Bot
} from 'lucide-react';
import { AssistantState } from '../types';

interface HeaderProps {
  isMuted: boolean;
  onToggleMute: () => void;
  speechRate: number;
  onChangeSpeechRate: (rate: number) => void;
  assistantState: AssistantState;
  apiKey: string;
  onOpenApiKeyModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isMuted,
  onToggleMute,
  speechRate,
  onChangeSpeechRate,
  assistantState,
  apiKey,
  onOpenApiKeyModal,
}) => {
  const [showAudioMenu, setShowAudioMenu] = useState<boolean>(false);
  const isKeyConfigured = Boolean(apiKey && apiKey.trim().length > 5);

  const getStatusText = () => {
    if (!isKeyConfigured) return 'Setup Required';
    if (assistantState === 'listening') return 'Listening...';
    if (assistantState === 'processing') return 'Thinking...';
    if (assistantState === 'speaking') return 'Speaking...';
    return 'J.A.R.V.I.S. ONLINE';
  };

  const getStatusDotColor = () => {
    if (!isKeyConfigured) return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]';
    if (assistantState === 'listening') return 'bg-[#00f3ff] shadow-[0_0_8px_rgba(0,243,255,0.8)] animate-ping';
    if (assistantState === 'processing') return 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)] animate-pulse';
    if (assistantState === 'speaking') return 'bg-[#ff4500] shadow-[0_0_8px_rgba(255,69,0,0.8)] animate-pulse';
    return 'bg-[#00f3ff] shadow-[0_0_8px_rgba(0,243,255,0.8)]';
  };

  return (
    <header className="w-full border-b border-white/[0.08] bg-[#0d0f12]/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: App Title and Status Indicator */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#161a22] border border-white/[0.08] flex items-center justify-center text-[#00f3ff]">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-wide text-white flex items-center gap-1.5">
                J.A.R.V.I.S.
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#00f3ff]/10 text-[#00f3ff] border border-[#00f3ff]/20">
                  v2.5
                </span>
              </h1>
            </div>
          </div>

          <div className="h-4 w-px bg-white/[0.08] hidden sm:block" />

          {/* Clean Status Indicator Dot */}
          <button
            id="header-status-indicator"
            onClick={onOpenApiKeyModal}
            className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#161a22] border border-white/[0.08] hover:border-white/[0.18] transition-colors cursor-pointer text-xs"
            title={isKeyConfigured ? 'System Ready' : 'API Key Setup Required'}
          >
            <span className={`w-2 h-2 rounded-full ${getStatusDotColor()}`} />
            <span className="text-xs text-slate-300 font-medium">
              {getStatusText()}
            </span>
          </button>
        </div>

        {/* Right: Audio Controls & Settings Gear */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Audio Mute / Controls */}
          <div className="relative">
            <div className="flex items-center bg-[#161a22] border border-white/[0.08] rounded-lg p-0.5">
              <button
                id="toggle-voice-mute"
                onClick={onToggleMute}
                title={isMuted ? 'Unmute voice synthesis' : 'Mute voice synthesis'}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  isMuted 
                    ? 'text-rose-400 hover:bg-rose-950/40' 
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                id="toggle-audio-settings"
                onClick={() => setShowAudioMenu(!showAudioMenu)}
                title="Audio Rate Settings"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  showAudioMenu 
                    ? 'text-[#00f3ff] bg-[#00f3ff]/10' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Audio Dropdown Popover */}
            {showAudioMenu && (
              <div className="absolute right-0 mt-2 w-48 p-3 rounded-lg bg-[#161a22] border border-white/[0.12] shadow-xl z-50 animate-fadeIn">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-light">
                  <span>Speech Rate</span>
                  <span className="text-[#00f3ff] font-medium">{speechRate.toFixed(1)}x</span>
                </div>
                <input
                  id="speech-rate-slider"
                  type="range"
                  min="0.7"
                  max="1.5"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => onChangeSpeechRate(parseFloat(e.target.value))}
                  className="w-full accent-[#00f3ff] cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-light mt-1">
                  <span>Slow</span>
                  <span>Normal</span>
                  <span>Fast</span>
                </div>
              </div>
            )}
          </div>

          {/* Settings Button (Gear Icon) to manage Gemini API Key */}
          <button
            id="open-settings-btn"
            onClick={onOpenApiKeyModal}
            title="Configure Gemini API Key"
            className="p-2 rounded-lg bg-[#161a22] border border-white/[0.08] hover:border-[#00f3ff]/40 hover:bg-white/[0.04] text-slate-300 hover:text-[#00f3ff] transition-all cursor-pointer shadow-sm"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
