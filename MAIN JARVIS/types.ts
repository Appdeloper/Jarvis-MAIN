export enum AIState {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
}

export enum Sender {
  USER = 'USER',
  AI = 'AI',
}

export interface Source {
  web?: {
    uri: string;
    title: string;
  };
}

export interface Message {
  sender: Sender;
  text: string;
  timestamp: string;
  sources?: Source[];
}

export interface Note {
  id: string;
  content: string;
  lastModified: number;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  start: string; // ISO format string
  end: string; // ISO format string
  description?: string;
  reminder?: boolean;
  reminderFired?: boolean;
}

export type Theme = 'classic-jarvis' | 'cyberpunk' | 'minimalist' | 'matrix';

export type AIMode = 'assistant' | 'coding' | 'gaming';