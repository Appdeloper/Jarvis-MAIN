import React from 'react';
import { Message } from '../../types.ts';
import ChatLog from '../ChatLog.tsx';

interface ChatWidgetProps {
  messages: Message[];
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ messages }) => {
  return (
    <div className="bg-[var(--bg-secondary)]/50 rounded-lg p-4 border border-[var(--border-primary)] flex flex-col flex-grow min-h-0">
      <h3 className="text-sm font-bold text-[var(--accent-secondary)] font-mono mb-1">JARVIS CHAT</h3>
      <p className="text-xs text-[var(--text-secondary)] mb-3">Your personal AI assistant</p>
      <div className="overflow-y-auto flex-grow -mr-2">
         <ChatLog messages={messages} />
      </div>
    </div>
  );
};

export default ChatWidget;