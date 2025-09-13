import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AIState, Message, Sender, Note, Theme, AIMode, CalendarEvent } from './types.ts';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.ts';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.ts';
import { getJarvisResponse } from './services/geminiService.ts';
import JarvisOrb from './components/JarvisOrb.tsx';
import { MicIcon } from './components/icons/index.ts';
import Sidebar from './components/Sidebar.tsx';
import DashboardWidgets from './components/DashboardWidgets.tsx';
import HudBackground from './components/HudBackground.tsx';
import SystemStatus from './components/SystemStatus.tsx';
import NotesView from './components/NotesView.tsx';
import PlaceholderView from './components/PlaceholderView.tsx';
import SettingsView from './components/SettingsView.tsx';
import VisionModeView from './components/VisionModeView.tsx';
import SystemControlView from './components/SystemControlView.tsx';
import CalendarView from './components/CalendarView.tsx';

const App: React.FC = () => {
  const [aiState, setAiState] = useState<AIState>(AIState.IDLE);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeNavItem, setActiveNavItem] = useState('Search');
  const [userName, setUserName] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Settings State
  const [theme, setTheme] = useState<Theme>('classic-jarvis');
  const [aiMode, setAiMode] = useState<AIMode>('assistant');
  const [voiceSettings, setVoiceSettings] = useState({ rate: 1.1, pitch: 1 });

  // Search State
  const [textQuery, setTextQuery] = useState('');
  const [useGoogleSearch, setUseGoogleSearch] = useState(false);

  // Notes State
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  // Calendar State
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    // Load persisted state from localStorage
    try {
      const savedTheme = localStorage.getItem('jarvis-theme') as Theme | null;
      if (savedTheme) setTheme(savedTheme);

      const savedAiMode = localStorage.getItem('jarvis-ai-mode') as AIMode | null;
      if (savedAiMode) setAiMode(savedAiMode);

      const savedVoiceSettings = localStorage.getItem('jarvis-voice-settings');
      if (savedVoiceSettings) setVoiceSettings(JSON.parse(savedVoiceSettings));

      const savedNotes = localStorage.getItem('jarvis-notes');
      if (savedNotes) {
        const parsedNotes: Note[] = JSON.parse(savedNotes);
        setNotes(parsedNotes);
        if (parsedNotes.length > 0) {
          setSelectedNoteId(parsedNotes[0].id);
        }
      }

      const savedCalendarEvents = localStorage.getItem('jarvis-calendar-events');
      if (savedCalendarEvents) {
        setCalendarEvents(JSON.parse(savedCalendarEvents));
      }
      
      const savedName = localStorage.getItem('jarvis-user-name');
      if (savedName) {
        setUserName(savedName);
      }

    } catch (error) {
      console.error("Failed to load state from localStorage:", error);
    } finally {
        setIsInitialized(true);
    }
  }, []);
  
  // Persist settings changes
  useEffect(() => {
    try {
      localStorage.setItem('jarvis-theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    } catch (error) { console.error("Failed to save theme:", error); }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem('jarvis-ai-mode', aiMode); }
    catch (error) { console.error("Failed to save AI mode:", error); }
  }, [aiMode]);

  useEffect(() => {
    try { localStorage.setItem('jarvis-voice-settings', JSON.stringify(voiceSettings)); }
    catch (error) { console.error("Failed to save voice settings:", error); }
  }, [voiceSettings]);

  const saveNotes = (updatedNotes: Note[]) => {
    try { localStorage.setItem('jarvis-notes', JSON.stringify(updatedNotes)); }
    catch (error) { console.error("Failed to save notes:", error); }
  };
  
  const saveCalendarEvents = useCallback((updatedEvents: CalendarEvent[]) => {
    try { localStorage.setItem('jarvis-calendar-events', JSON.stringify(updatedEvents)); }
    catch (error) { console.error("Failed to save calendar events:", error); }
  }, []);

  const handleCreateNote = () => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      content: 'New Note',
      lastModified: Date.now(),
    };
    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    setSelectedNoteId(newNote.id);
    saveNotes(updatedNotes);
  };

  const handleUpdateNote = (noteId: string, content: string) => {
    const updatedNotes = notes.map(note =>
      note.id === noteId ? { ...note, content, lastModified: Date.now() } : note
    ).sort((a, b) => b.lastModified - a.lastModified);
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
  };

  const handleDeleteNote = (noteId: string) => {
    const updatedNotes = notes.filter(note => note.id !== noteId);
    setNotes(updatedNotes);
    if (selectedNoteId === noteId) {
      setSelectedNoteId(updatedNotes.length > 0 ? updatedNotes[0].id : null);
    }
    saveNotes(updatedNotes);
  };

  const handleCreateCalendarEvent = useCallback((eventData: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
        ...eventData,
        id: `event-${Date.now()}`,
        reminderFired: false
    };
    setCalendarEvents(prevEvents => {
      const updatedEvents = [newEvent, ...prevEvents];
      saveCalendarEvents(updatedEvents);
      return updatedEvents;
    });
  }, [saveCalendarEvents]);
  
  const handleUpdateCalendarEvent = useCallback((eventId: string, updatedData: Partial<CalendarEvent>) => {
    setCalendarEvents(prevEvents => {
      const updatedEvents = prevEvents.map(event =>
        event.id === eventId ? { ...event, ...updatedData } : event
      );
      saveCalendarEvents(updatedEvents);
      return updatedEvents;
    });
  }, [saveCalendarEvents]);

  const handleDeleteCalendarEvent = useCallback((eventId: string) => {
    setCalendarEvents(prevEvents => {
      const updatedEvents = prevEvents.filter(event => event.id !== eventId);
      saveCalendarEvents(updatedEvents);
      return updatedEvents;
    });
  }, [saveCalendarEvents]);

  const { speak, isSpeaking, stopSpeaking, isSupported: isTtsSupported } = useSpeechSynthesis(() => {
    setAiState(AIState.IDLE);
  });

  const addMessageToLog = useCallback((message: Message) => {
     setMessages(prev => [...prev, message]);
  }, []);

  // Reminder checking effect
  useEffect(() => {
    const checkReminders = () => {
      if (!isTtsSupported || isSpeaking || !userName) return;

      const now = new Date();
      
      calendarEvents.forEach(event => {
        if (event.reminder && !event.reminderFired) {
          const eventStartTime = new Date(event.start);
          const timeUntilEvent = eventStartTime.getTime() - now.getTime();

          // Fire if the event start time is in the past, but not more than 1 minute ago (grace period)
          if (timeUntilEvent <= 0 && timeUntilEvent > -60000) {
            const reminderText = `Reminder, ${userName}. You have an event scheduled now: ${event.summary}.`;
            
            const isAlreadyInLog = messages.some(m => m.text === reminderText);
            if (!isAlreadyInLog) {
              addMessageToLog({ 
                  text: reminderText, 
                  sender: Sender.AI, 
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) 
              });
            }

            speak(reminderText, voiceSettings.rate, voiceSettings.pitch);
            handleUpdateCalendarEvent(event.id, { reminderFired: true });
          }
        }
      });
    };

    const intervalId = setInterval(checkReminders, 15000); // Check every 15 seconds

    return () => clearInterval(intervalId);
  }, [calendarEvents, isTtsSupported, isSpeaking, speak, voiceSettings, userName, addMessageToLog, handleUpdateCalendarEvent, messages]);

  const handleNameSubmit = (name: string) => {
    const trimmedName = name.trim();
    if (trimmedName) {
        setUserName(trimmedName);
        try {
            localStorage.setItem('jarvis-user-name', trimmedName);
        } catch (error) {
            console.error("Failed to save user name:", error);
        }
        const welcomeMsg = `A pleasure to meet you, ${trimmedName}. All systems are online and ready to assist.`;
        const aiMessage: Message = { 
            text: welcomeMsg, 
            sender: Sender.AI, 
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) 
        };
        addMessageToLog(aiMessage);
        if (isTtsSupported) {
            setAiState(AIState.SPEAKING);
            speak(welcomeMsg, voiceSettings.rate, voiceSettings.pitch);
        }
    }
  };
  
  const handleSendMessage = useCallback(async (query: string, useGoogle: boolean, mode: AIMode) => {
    if (query.trim() === '' || !userName) return;

    stopSpeaking();
    setAiState(AIState.THINKING);
    
    const userMessage: Message = { text: query, sender: Sender.USER, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) };
    const currentMessages = [...messages, userMessage];
    addMessageToLog(userMessage);

    try {
      const response = await getJarvisResponse(query, currentMessages, useGoogle, mode, userName);
      
      const actionRegex = /\[ACTION:(.*?):(.*?)\]/;
      const actionMatch = response.text.match(actionRegex);
      let displayText = response.text;

      if (actionMatch) {
        const [, actionType, actionPayload] = actionMatch;
        displayText = response.text.replace(actionRegex, '').trim();

        // Execute action after a short delay to allow UI to update
        setTimeout(() => {
          try {
            if (actionType === 'OPEN_URL') {
              if (actionPayload.startsWith('http')) {
                window.open(actionPayload, '_blank', 'noopener,noreferrer');
              } else {
                 console.warn(`Action blocked: Invalid URL protocol for ${actionPayload}`);
              }
            } else if (actionType === 'YOUTUBE_SEARCH') {
              const searchQuery = encodeURIComponent(actionPayload);
              window.open(`https://www.youtube.com/results?search_query=${searchQuery}`, '_blank', 'noopener,noreferrer');
            }
          } catch(e) {
            console.error("Failed to execute action:", e);
          }
        }, 100);
      }
      
      const aiMessage: Message = { 
        text: displayText, 
        sender: Sender.AI, 
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }),
        sources: response.sources
      };
      addMessageToLog(aiMessage);
      
      if (isTtsSupported) {
        setAiState(AIState.SPEAKING);
        speak(displayText, voiceSettings.rate, voiceSettings.pitch);
      } else {
        setAiState(AIState.IDLE);
      }
    } catch (error) {
       console.error("Error getting response from Gemini:", error);
      const errorMessage = "I'm sorry, I encountered an error. Please try again.";
      addMessageToLog({ text: errorMessage, sender: Sender.AI, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) });
      if (isTtsSupported) {
        setAiState(AIState.SPEAKING);
        speak(errorMessage, voiceSettings.rate, voiceSettings.pitch);
      } else {
        setAiState(AIState.IDLE);
      }
    }
  }, [messages, speak, isTtsSupported, stopSpeaking, voiceSettings, userName, addMessageToLog]);

  const processTranscript = useCallback(async (transcript: string) => {
    if (transcript.trim() === '' || !userName) return;

    const lowerCaseTranscript = transcript.toLowerCase();
    
    // Custom Trigger: "Good Morning"
    if (lowerCaseTranscript.includes('good morning jarvis')) {
        const today = new Date();
        const summary = `Good morning, ${userName}. Today is ${today.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}. I am online and ready to assist you.`;
        const summaryMessage: Message = { text: summary, sender: Sender.AI, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) };
        addMessageToLog(summaryMessage);
        if (isTtsSupported) {
            setAiState(AIState.SPEAKING);
            speak(summary, voiceSettings.rate, voiceSettings.pitch);
        } else {
            setAiState(AIState.IDLE);
        }
        return;
    }

    const navCommands: { [key: string]: string[] } = {
      'Home': ['home'],
      'Apps': ['apps'],
      'Search': ['search', 'main screen'],
      'Notes': ['notes'],
      'Calendar': ['calendar', 'schedule', 'events'],
      'Settings': ['settings'],
      'Vision': ['vision'],
      'System Control': ['system control']
    };
    
    let isNavCommand = false;
    for (const navItem in navCommands) {
        if (navCommands[navItem].some(keyword => lowerCaseTranscript.includes(keyword))) {
            setActiveNavItem(navItem);
            const response = `Navigating to ${navItem}.`;
            if (isTtsSupported) {
              setAiState(AIState.SPEAKING);
              speak(response, voiceSettings.rate, voiceSettings.pitch);
            } else {
              setAiState(AIState.IDLE);
            }
            isNavCommand = true;
            break;
        }
    }

    if(isNavCommand) return;
    
    handleSendMessage(transcript, false, aiMode);
  }, [speak, isTtsSupported, handleSendMessage, aiMode, voiceSettings, userName, addMessageToLog]);

  const { startListening, stopListening, isListening, isSupported: isSttSupported } = useSpeechRecognition(processTranscript);
  
  useEffect(() => {
    if (!isInitialized) return; // Wait for localStorage check

    setMessages([]); // Clear messages on load

    if (!userName) {
        setTimeout(() => {
            const introMessage = "Greetings. I am J.A.R.V.I.S., your personal AI assistant. To personalize our interactions, may I inquire what name I should call you?";
            addMessageToLog({ text: introMessage, sender: Sender.AI, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) });
        }, 500);
    } else {
         setTimeout(() => {
            const introMessage = `Good evening, ${userName}. J.A.R.V.I.S. at your service. How may I assist you today?`;
            addMessageToLog({ text: introMessage, sender: Sender.AI, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) });
        }, 500);
    }
  }, [isInitialized, userName, addMessageToLog]);

  const handleOrbClick = () => {
    if (activeNavItem !== 'Search') {
        setActiveNavItem('Search');
        return;
    }

    if (!userName) {
        const nameNeededMessage = "Please provide your name in the text field below before we can proceed with voice commands.";
        const alreadyShown = messages.some(m => m.text === nameNeededMessage);
        if (alreadyShown) return;
        addMessageToLog({ text: nameNeededMessage, sender: Sender.AI, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
        if (isTtsSupported) {
            setAiState(AIState.SPEAKING);
            speak(nameNeededMessage, voiceSettings.rate, voiceSettings.pitch);
        }
        return;
    }
    
    if (!isSttSupported) {
      const unsupportedMessage = "I'm sorry, but my speech recognition systems are not available in this browser. Voice commands are disabled.";
      const alreadyShown = messages.some(m => m.text === unsupportedMessage);
      if (alreadyShown) return;
      addMessageToLog({ text: unsupportedMessage, sender: Sender.AI, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      if (isTtsSupported) {
        setAiState(AIState.SPEAKING);
        speak(unsupportedMessage, voiceSettings.rate, voiceSettings.pitch);
      }
      return;
    }

    if (isListening) {
      stopListening();
      setAiState(AIState.IDLE);
    } else {
      if(isSpeaking) stopSpeaking();
      setAiState(AIState.LISTENING);
      startListening();
    }
  };

  const handleTextSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textQuery.trim() === '') return;

    if (!userName) {
        const userMessage: Message = { text: textQuery, sender: Sender.USER, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) };
        addMessageToLog(userMessage);
        handleNameSubmit(textQuery);
    } else {
        handleSendMessage(textQuery, useGoogleSearch, aiMode);
    }
    setTextQuery('');
  };

  const renderMainContent = () => {
    switch (activeNavItem) {
        case 'Notes':
            return <NotesView 
                notes={notes} selectedNoteId={selectedNoteId} onSelectNote={setSelectedNoteId}
                onCreateNote={handleCreateNote} onUpdateNote={handleUpdateNote} onDeleteNote={handleDeleteNote}
            />;
        case 'Calendar':
            return <CalendarView 
                events={calendarEvents}
                onCreateEvent={handleCreateCalendarEvent}
                onDeleteEvent={handleDeleteCalendarEvent}
            />;
        case 'Settings':
            return <SettingsView 
                      currentTheme={theme} onThemeChange={setTheme}
                      currentAiMode={aiMode} onAiModeChange={setAiMode}
                      voiceSettings={voiceSettings} onVoiceSettingsChange={setVoiceSettings}
                    />;
        case 'Vision':
            return <VisionModeView userName={userName} />;
        case 'System Control':
            return <SystemControlView />;
        case 'Home':
        case 'Apps':
            return <PlaceholderView title={activeNavItem} />;
        case 'Search':
        default:
            return (
                <>
                    <HudBackground />
                    <JarvisOrb state={aiState} onClick={handleOrbClick} />
                     <div className="absolute bottom-12 flex flex-col items-center gap-4 w-full max-w-3xl px-4 z-20">
                        <form onSubmit={handleTextSearchSubmit} className="w-full flex gap-2 backdrop-blur-sm bg-black/10 p-2 rounded-xl">
                          <input
                            type="text" value={textQuery} onChange={(e) => setTextQuery(e.target.value)}
                            placeholder={!userName ? "Please enter your name to begin..." : "Ask J.A.R.V.I.S. anything..."}
                            className="flex-grow bg-[var(--bg-tertiary)]/70 border border-[var(--border-primary)] rounded-md px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] transition-all duration-300 font-mono"
                          />
                          <button type="submit" className="bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white font-bold py-2 px-5 rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] disabled:bg-[var(--bg-tertiary)] disabled:cursor-not-allowed" disabled={!textQuery.trim() || (!!userName && aiState !== AIState.IDLE)}>
                            {!userName ? 'Confirm' : 'Send'}
                          </button>
                        </form>
                        <div className="flex items-center gap-3 bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-md">
                          <input
                            type="checkbox" id="google-toggle" checked={useGoogleSearch} onChange={(e) => setUseGoogleSearch(e.target.checked)}
                            className="w-4 h-4 text-[var(--accent-primary)] bg-[var(--bg-tertiary)] border-[var(--border-primary)] rounded focus:ring-[var(--accent-secondary)] cursor-pointer"
                            disabled={!userName}
                          />
                          <label htmlFor="google-toggle" className={`text-sm text-[var(--text-secondary)] font-mono select-none ${!userName ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                            Ground response with Google Search
                          </label>
                        </div>
                        <div className="mt-2 flex flex-col items-center gap-2">
                            <button
                                onClick={handleOrbClick} disabled={!isSttSupported || !userName}
                                className={`w-16 h-16 rounded-full transition-all duration-300 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[var(--accent-secondary)]/50 ${ isListening ? 'bg-[var(--accent-danger)]/80 hover:bg-[var(--accent-danger)] animate-pulse' : 'bg-[var(--accent-primary)]/80 hover:bg-[var(--accent-secondary)]/80' } disabled:bg-[var(--bg-tertiary)]/50 disabled:cursor-not-allowed`}
                                aria-label={isListening ? "Stop listening" : "Start listening"}
                            >
                                <MicIcon className="w-8 h-8 text-white" />
                            </button>
                            <span className="text-sm font-mono text-[var(--accent-secondary)]/70 h-4">
                                {!isSttSupported && 'Voice commands unavailable'}
                                {isSttSupported && !userName && 'Enter name to enable voice'}
                                {isSttSupported && !!userName && aiState === AIState.IDLE && 'Online'}
                                {isSttSupported && !!userName && aiState === AIState.LISTENING && 'Listening...'}
                                {isSttSupported && !!userName && aiState === AIState.THINKING && 'Processing...'}
                                {isSttSupported && !!userName && aiState === AIState.SPEAKING && 'Responding...'}
                            </span>
                        </div>
                    </div>
                </>
            );
    }
  }

  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] w-screen h-screen overflow-hidden flex font-sans relative">
      <Sidebar activeItem={activeNavItem} onNavItemClick={setActiveNavItem} />
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative">
        {renderMainContent()}
      </main>
      <DashboardWidgets messages={messages} aiState={aiState} />
      <SystemStatus />
    </div>
  );
};

export default App;