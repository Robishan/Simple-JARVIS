export type AssistantState = 'idle' | 'listening' | 'processing' | 'speaking';

export interface ChatMessage {
  id: string;
  role: 'user' | 'jarvis';
  text: string;
  timestamp: string;
  actionTag?: string;
  metadata?: Record<string, unknown>;
}

export interface QuickNote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface ReminderItem {
  id: string;
  task: string;
  timeStr: string;
  completed: boolean;
}

export interface SystemStatus {
  reactorPower: number; // 0-100%
  coreTemp: number; // in °C
  shieldIntegrity: number; // 0-100%
  subsystems: {
    voiceEngine: 'ONLINE' | 'STANDBY' | 'DEGRADED';
    speechSynthesis: 'ACTIVE' | 'MUTED' | 'UNAVAILABLE';
    neuralLink: 'CONNECTED' | 'LOCAL_FALLBACK';
    arcReactor: 'OPTIMAL' | 'RECHARGING' | 'SURGE';
  };
}
