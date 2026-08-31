import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { VoiceHub } from './components/VoiceHub';
import { ChatHistoryPanel } from './components/ChatHistoryPanel';
import { ActionShortcutCards } from './components/ActionShortcutCards';
import { ApiKeyModal } from './components/ApiKeyModal';
import { NoteModal } from './components/NoteModal';
import { ReminderModal } from './components/ReminderModal';
import { 
  AssistantState, 
  ChatMessage, 
  QuickNote, 
  ReminderItem 
} from './types';
import { 
  createSpeechRecognition, 
  SpeechRecognitionWrapper, 
  speakWithJarvisVoice, 
  stopSpeaking 
} from './utils/speech';

export default function App() {
  // Core System States
  const [assistantState, setAssistantState] = useState<AssistantState>('idle');
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem('jarvis_muted') === 'true';
  });
  const [speechRate, setSpeechRate] = useState<number>(() => {
    const saved = localStorage.getItem('jarvis_speech_rate');
    return saved ? parseFloat(saved) : 1.05;
  });

  // Modal Visibility States
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState<boolean>(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState<boolean>(false);

  // Gemini API Key State
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('gemini_api_key') || '';
  });

  // Conversation & Transcription State
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'init-1',
        role: 'jarvis',
        text: 'All systems online, Sir. Gemini 2.5 Flash protocol standing by for your instructions.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [latestResponse, setLatestResponse] = useState<string>('All systems online, Sir. Ready for your command.');

  // Quick Notes & Reminders
  const [notes, setNotes] = useState<QuickNote[]>(() => {
    const saved = localStorage.getItem('jarvis_notes');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'note-1',
        title: 'Project Architecture Review',
        content: 'Review deployment endpoints and verify low-latency neural pipeline.',
        createdAt: 'Today, 09:30 AM',
      },
    ];
  });

  const [reminders, setReminders] = useState<ReminderItem[]>(() => {
    const saved = localStorage.getItem('jarvis_reminders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      { id: 'rem-1', task: 'Team Standup & Sync', timeStr: '11:00 AM', completed: false },
      { id: 'rem-2', task: 'Review Production Logs', timeStr: '03:30 PM', completed: false },
    ];
  });

  // Speech Recognition Reference
  const speechRecognitionRef = useRef<SpeechRecognitionWrapper | null>(null);

  // Persistence effects
  useEffect(() => {
    localStorage.setItem('jarvis_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('jarvis_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('jarvis_muted', isMuted ? 'true' : 'false');
  }, [isMuted]);

  useEffect(() => {
    localStorage.setItem('jarvis_speech_rate', speechRate.toString());
  }, [speechRate]);

  // Initialize Speech Recognition instance on mount
  useEffect(() => {
    speechRecognitionRef.current = createSpeechRecognition();
    return () => {
      speechRecognitionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  // Text-to-Speech playback handler
  const handleSpeakResponse = useCallback((text: string) => {
    setLatestResponse(text);
    if (isMuted) {
      setAssistantState('idle');
      return;
    }

    setAssistantState('speaking');
    speakWithJarvisVoice({
      text,
      rate: speechRate,
      pitch: 0.95,
      onStart: () => setAssistantState('speaking'),
      onEnd: () => setAssistantState('idle'),
      onError: () => setAssistantState('idle'),
    });
  }, [isMuted, speechRate]);

  // Gemini 2.5 Flash API Execution Handler
  const handleSendMessage = useCallback(async (userText: string, actionTag?: string) => {
    if (!userText.trim()) return;

    // Stop active speech playback if any
    stopSpeaking();

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userText.trim(),
      timestamp,
      actionTag,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInterimTranscript('');

    // Check if API Key is configured
    const trimmedKey = apiKey.trim();
    if (!trimmedKey) {
      setAssistantState('idle');
      setIsApiKeyModalOpen(true);
      const authRequiredMsg: ChatMessage = {
        id: `jarvis-auth-req-${Date.now()}`,
        role: 'jarvis',
        text: 'Authentication required, Sir. Please enter your Gemini API Key in Settings to activate the neural link.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, authRequiredMsg]);
      handleSpeakResponse(authRequiredMsg.text);
      return;
    }

    setAssistantState('processing');

    try {
      // Build conversation contents with previous history
      const formattedHistory: any[] = [];
      const recentMessages = messages.slice(-8);
      for (const m of recentMessages) {
        formattedHistory.push({
          role: m.role === 'jarvis' ? 'model' : 'user',
          parts: [{ text: m.text }],
        });
      }

      // Add current message
      formattedHistory.push({
        role: 'user',
        parts: [{ text: userText }],
      });

      // Call Gemini 2.5 Flash REST API directly with user API key & system prompt
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(trimmedKey)}`;
      
      const payload = {
        contents: formattedHistory,
        systemInstruction: {
          parts: [
            {
              text: 'You are J.A.R.V.I.S., a witty, formal, and highly efficient personal assistant. Keep responses short and direct.',
            },
          ],
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300,
        },
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const errorMessage = errorData?.error?.message || `API Error: ${res.status} ${res.statusText}`;
        throw new Error(errorMessage);
      }

      const data = await res.json();
      const replyText = 
        data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 
        'At your service, Sir. All systems operating at nominal capacity.';

      const jarvisMessage: ChatMessage = {
        id: `jarvis-${Date.now()}`,
        role: 'jarvis',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, jarvisMessage]);
      handleSpeakResponse(replyText);
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      const errMsgText = `Apologies, Sir. Neural transmission error: ${err.message || 'Unable to connect'}. Please verify your API key in Settings.`;
      const fallbackMsg: ChatMessage = {
        id: `jarvis-err-${Date.now()}`,
        role: 'jarvis',
        text: errMsgText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      handleSpeakResponse(errMsgText);
    }
  }, [apiKey, messages, handleSpeakResponse]);

  // Voice listening toggle (Web Speech API)
  const handleToggleListen = () => {
    if (assistantState === 'speaking') {
      stopSpeaking();
      setAssistantState('idle');
      return;
    }

    if (assistantState === 'listening') {
      speechRecognitionRef.current?.stop();
      setAssistantState('idle');
      setInterimTranscript('');
      return;
    }

    if (!speechRecognitionRef.current?.isSupported()) {
      alert('Speech Recognition is not supported on this browser. Please use Chrome or Edge.');
      return;
    }

    setAssistantState('listening');
    setInterimTranscript('Listening...');

    speechRecognitionRef.current.startListening(
      (transcript, isFinal) => {
        setInterimTranscript(transcript);
        if (isFinal) {
          setAssistantState('processing');
          handleSendMessage(transcript);
        }
      },
      (error) => {
        console.warn('Speech Recognition notice:', error);
        setAssistantState('idle');
        setInterimTranscript('');
      },
      () => {
        if (assistantState === 'listening') {
          setAssistantState('idle');
        }
      }
    );
  };

  // API Key Save / Clear Handlers
  const handleSaveApiKey = (newKey: string) => {
    const trimmed = newKey.trim();
    localStorage.setItem('gemini_api_key', trimmed);
    setApiKey(trimmed);
    
    if (trimmed) {
      const confirmMsg: ChatMessage = {
        id: `jarvis-auth-${Date.now()}`,
        role: 'jarvis',
        text: 'Authentication confirmed, Sir. Gemini 2.5 Flash neural core is fully operational.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
      handleSpeakResponse(confirmMsg.text);
    }
  };

  const handleClearApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    const clearMsg: ChatMessage = {
      id: `jarvis-auth-clear-${Date.now()}`,
      role: 'jarvis',
      text: 'API credentials cleared from local storage, Sir.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, clearMsg]);
  };

  return (
    <div className="min-h-screen bg-[#0d0f12] text-slate-100 font-sans flex flex-col selection:bg-[#00f3ff]/20 selection:text-[#00f3ff]">
      {/* 1. Minimalist Top Bar Header */}
      <Header
        isMuted={isMuted}
        onToggleMute={() => setIsMuted(!isMuted)}
        speechRate={speechRate}
        onChangeSpeechRate={setSpeechRate}
        assistantState={assistantState}
        apiKey={apiKey}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
      />

      {/* 2. Main 3-Column Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Chat History Panel (4 cols on lg) */}
        <section className="lg:col-span-4 order-2 lg:order-1 h-[560px] lg:h-[680px]">
          <ChatHistoryPanel
            messages={messages}
            assistantState={assistantState}
            onSendMessage={handleSendMessage}
            onToggleListen={handleToggleListen}
            onReplaySpeech={handleSpeakResponse}
            onClearChat={() => setMessages([])}
          />
        </section>

        {/* Center Column: Central Voice Hub (4 cols on lg) */}
        <section className="lg:col-span-4 order-1 lg:order-2 h-[560px] lg:h-[680px]">
          <VoiceHub
            state={assistantState}
            onToggleListen={handleToggleListen}
            onStopSpeaking={() => {
              stopSpeaking();
              setAssistantState('idle');
            }}
            onSendMessage={handleSendMessage}
            interimTranscript={interimTranscript}
            latestResponse={latestResponse}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted(!isMuted)}
          />
        </section>

        {/* Right Column: Action Shortcut Cards (4 cols on lg) */}
        <section className="lg:col-span-4 order-3 h-[560px] lg:h-[680px]">
          <ActionShortcutCards
            onTriggerAction={handleSendMessage}
            onOpenNotes={() => setIsNoteModalOpen(true)}
            onOpenReminders={() => setIsReminderModalOpen(true)}
            notesCount={notes.length}
            remindersCount={reminders.filter((r) => !r.completed).length}
            disabled={assistantState === 'processing'}
          />
        </section>
      </main>

      {/* 3. Interactive Modals */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        onSaveKey={handleSaveApiKey}
        onClearKey={handleClearApiKey}
      />

      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        notes={notes}
        onSaveNote={(newNote) => {
          setNotes((prev) => [
            {
              id: `note-${Date.now()}`,
              ...newNote,
              createdAt: 'Just now',
            },
            ...prev,
          ]);
        }}
        onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
      />

      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        reminders={reminders}
        onAddReminder={(newRem) => {
          setReminders((prev) => [
            {
              id: `rem-${Date.now()}`,
              ...newRem,
              completed: false,
            },
            ...prev,
          ]);
        }}
        onToggleReminder={(id) => {
          setReminders((prev) =>
            prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
          );
        }}
        onDeleteReminder={(id) => setReminders((prev) => prev.filter((r) => r.id !== id))}
      />
    </div>
  );
}
