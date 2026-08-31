import React, { useRef, useEffect, useState } from 'react';
import { 
  Send, 
  Mic, 
  Trash2, 
  Volume2, 
  Bot, 
  User, 
  CornerDownLeft,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { ChatMessage, AssistantState } from '../types';

interface ChatHistoryPanelProps {
  messages: ChatMessage[];
  assistantState: AssistantState;
  onSendMessage: (text: string) => void;
  onToggleListen: () => void;
  onReplaySpeech: (text: string) => void;
  onClearChat: () => void;
}

export const ChatHistoryPanel: React.FC<ChatHistoryPanelProps> = ({
  messages,
  assistantState,
  onSendMessage,
  onToggleListen,
  onReplaySpeech,
  onClearChat,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, assistantState]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || assistantState === 'processing') return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="surface-card flex flex-col h-full min-h-[520px] max-h-[780px] overflow-hidden">
      {/* Panel Header */}
      <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between bg-[#161a22]/80">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-[#00f3ff]" />
          <h2 className="text-sm font-bold text-white tracking-wide">
            Conversation Log
          </h2>
          <span className="text-[11px] font-light text-slate-400 px-1.5 py-0.5 rounded bg-white/[0.04]">
            {messages.length}
          </span>
        </div>

        {messages.length > 0 && (
          <button
            id="clear-chat-history-btn"
            onClick={onClearChat}
            title="Clear Chat History"
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer text-xs flex items-center gap-1 font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="text-[11px] font-light hidden sm:inline">Clear</span>
          </button>
        )}
      </div>

      {/* Scrollable Messages Container */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <Bot className="w-8 h-8 mb-2 text-slate-600" />
            <p className="text-sm font-medium">No messages yet.</p>
            <p className="text-xs font-light text-slate-500 mt-1">Speak or type a command to begin.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isJarvis = msg.role === 'jarvis';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isJarvis ? 'items-start' : 'items-end'}`}
              >
                <div className="flex items-center space-x-1.5 mb-1 px-1">
                  <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                    {isJarvis ? (
                      <>
                        <Bot className="w-3 h-3 text-[#00f3ff]" />
                        <span className="font-medium">J.A.R.V.I.S.</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3 text-slate-400" />
                        <span className="font-medium">You</span>
                      </>
                    )}
                  </span>
                  <span className="text-[10px] text-slate-500 font-light">
                    {msg.timestamp}
                  </span>
                </div>

                <div
                  className={`max-w-[90%] rounded-lg p-3 text-sm font-medium leading-relaxed ${
                    isJarvis
                      ? 'bg-[#1c222d] border border-white/[0.08] text-slate-200'
                      : 'bg-[#00f3ff]/10 border border-[#00f3ff]/20 text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {isJarvis && (
                    <div className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-end">
                      <button
                        onClick={() => onReplaySpeech(msg.text)}
                        title="Replay speech aloud"
                        className="p-1 rounded text-slate-400 hover:text-[#00f3ff] hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Processing Indicator */}
        {assistantState === 'processing' && (
          <div className="flex flex-col items-start animate-fadeIn">
            <div className="flex items-center space-x-1.5 mb-1 px-1">
              <Bot className="w-3 h-3 text-purple-400 animate-spin" />
              <span className="text-[10px] font-medium text-purple-400">
                J.A.R.V.I.S. is synthesizing...
              </span>
            </div>
            <div className="bg-[#1c222d] border border-purple-500/20 rounded-lg p-3 text-xs text-purple-300 flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce delay-100" />
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce delay-200" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Inline Chat Input */}
      <div className="p-3 border-t border-white/[0.08] bg-[#161a22]/60">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            id="chat-panel-text-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a command..."
            disabled={assistantState === 'processing'}
            className="w-full bg-[#0d0f12] border border-white/[0.08] focus:border-[#00f3ff]/40 rounded-lg px-3 py-2 pr-16 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/20 transition-colors"
          />
          <div className="absolute right-1.5 flex items-center space-x-1">
            <button
              type="button"
              id="chat-panel-mic-btn"
              onClick={onToggleListen}
              title="Voice Input"
              className={`p-1 rounded transition-colors cursor-pointer ${
                assistantState === 'listening' 
                  ? 'bg-[#00f3ff] text-[#0d0f12]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
            <button
              type="submit"
              id="chat-panel-send-btn"
              disabled={!inputText.trim() || assistantState === 'processing'}
              className="p-1 rounded bg-[#00f3ff]/10 hover:bg-[#00f3ff]/20 text-[#00f3ff] disabled:opacity-30 transition-colors cursor-pointer"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
