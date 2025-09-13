import React, { useEffect, useRef } from 'react';
import { Message, Sender } from '../types.ts';
import { JarvisIcon } from './icons/JarvisIcon.tsx';
import { LinkIcon } from './icons/LinkIcon.tsx';

interface ChatLogProps {
  messages: Message[];
}

const ChatLog: React.FC<ChatLogProps> = ({ messages }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="w-full flex-grow flex flex-col gap-4 pr-2">
      {messages.map((msg, index) => (
        <div
          key={index}
          className={`flex items-start gap-3 max-w-full animate-fade-in ${
            msg.sender === Sender.USER ? 'self-end flex-row-reverse' : 'self-start'
          }`}
        >
          {msg.sender === Sender.AI && (
            <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center bg-[var(--accent-ai-message)] border-2 border-[var(--accent-secondary)]">
              <JarvisIcon className="w-5 h-5 text-[var(--accent-secondary)]" />
            </div>
          )}
          <div className="flex flex-col">
            <div
              className={`rounded-lg text-[var(--text-primary)] flex flex-col ${
                msg.sender === Sender.USER
                  ? 'bg-[var(--accent-user-message)]/80'
                  : 'bg-[var(--accent-ai-message)]/80 backdrop-blur-sm'
              }`}
            >
               <div className="px-3 py-2">
                <p className="whitespace-pre-wrap text-sm">{msg.text}</p>
              </div>
              
              {msg.sources && msg.sources.length > 0 && (
                <div className={`px-3 pt-2 pb-1 border-t text-xs border-black/20`}>
                  <h4 className="font-bold text-[var(--text-secondary)] mb-1 flex items-center gap-1.5">
                      <LinkIcon className="w-3.5 h-3.5" />
                      Sources
                  </h4>
                  <ul className="space-y-1">
                      {msg.sources.map((source, i) => (
                          source.web && (
                              <li key={i} className="truncate">
                                  <a 
                                      href={source.web.uri} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-[var(--accent-secondary)] hover:text-[var(--accent-tertiary)] hover:underline transition-colors"
                                      title={source.web.title}
                                  >
                                      {i+1}. {source.web.title}
                                  </a>
                              </li>
                          )
                      ))}
                  </ul>
                </div>
              )}
            </div>
            <span className={`text-xs text-[var(--text-muted)] mt-1 ${msg.sender === Sender.USER ? 'text-right' : 'text-left'}`}>
              {msg.timestamp}
            </span>
          </div>
        </div>
      ))}
      <div ref={endOfMessagesRef} />
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default ChatLog;