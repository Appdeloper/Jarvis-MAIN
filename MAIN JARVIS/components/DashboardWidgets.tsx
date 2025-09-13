import React from 'react';
import { Message, AIState } from '../types.ts';
import SystemInfoWidget from './widgets/SystemInfoWidget.tsx';
import UsageWidget from './widgets/UsageWidget.tsx';
import AudioVisualizerWidget from './widgets/AudioVisualizerWidget.tsx';
import ChatWidget from './widgets/ChatWidget.tsx';
import SystemInternalsWidget from './widgets/SystemInternalsWidget.tsx';

interface DashboardWidgetsProps {
  messages: Message[];
  aiState: AIState;
}

const DashboardWidgets: React.FC<DashboardWidgetsProps> = ({ messages, aiState }) => {
  return (
    <aside className="w-80 h-full bg-[var(--bg-secondary)]/50 backdrop-blur-sm p-4 flex flex-col gap-4 border-l border-[var(--border-primary)] overflow-y-auto">
      <SystemInfoWidget />
      <UsageWidget />
      <SystemInternalsWidget />
      <AudioVisualizerWidget aiState={aiState} />
      <ChatWidget messages={messages} />
    </aside>
  );
};

export default DashboardWidgets;