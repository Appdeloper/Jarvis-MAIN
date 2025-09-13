import React, { useState, useMemo } from 'react';
import { CalendarEvent } from '../types.ts';
import { CalendarIcon, PlusIcon, TrashIcon, BellIcon } from './icons/index.ts';

interface CalendarViewProps {
  events: CalendarEvent[];
  onCreateEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (eventId: string) => void;
}

const ChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const AddEventForm: React.FC<{ selectedDate: Date, onCreateEvent: (event: Omit<CalendarEvent, 'id'>) => void, onCancel: () => void }> = ({ selectedDate, onCreateEvent, onCancel }) => {
    const [summary, setSummary] = useState('');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [description, setDescription] = useState('');
    const [reminder, setReminder] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!summary.trim()) return;

        const [startHour, startMinute] = startTime.split(':').map(Number);
        const startDate = new Date(selectedDate);
        startDate.setHours(startHour, startMinute);

        const [endHour, endMinute] = endTime.split(':').map(Number);
        const endDate = new Date(selectedDate);
        endDate.setHours(endHour, endMinute);

        onCreateEvent({
            summary,
            start: startDate.toISOString(),
            end: endDate.toISOString(),
            description,
            reminder
        });
        onCancel(); // Close form after creation
    };

    return (
        <form onSubmit={handleSubmit} className="bg-[var(--bg-tertiary)]/80 p-4 rounded-lg mb-4 space-y-3 animate-fade-in">
            <input
                type="text" placeholder="Event Title" value={summary} onChange={e => setSummary(e.target.value)}
                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-secondary)]"
                required
            />
            <div className="flex gap-2 text-sm">
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-1/2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-secondary)]" />
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-1/2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-secondary)]" />
            </div>
            <textarea
                placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)}
                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-secondary)] resize-none h-20"
            ></textarea>
            <div className="flex items-center gap-2">
                <input 
                    type="checkbox" 
                    id="reminder-checkbox" 
                    checked={reminder} 
                    onChange={e => setReminder(e.target.checked)} 
                    className="w-4 h-4 text-[var(--accent-primary)] bg-[var(--bg-secondary)] border-[var(--border-primary)] rounded focus:ring-[var(--accent-secondary)] cursor-pointer"
                />
                <label htmlFor="reminder-checkbox" className="text-sm text-[var(--text-secondary)] select-none cursor-pointer">
                    Set voice reminder for start time
                </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onCancel} className="px-3 py-1 rounded-md text-xs bg-[var(--bg-tertiary)] hover:bg-opacity-50 text-[var(--text-secondary)]">Cancel</button>
                <button type="submit" className="px-3 py-1 rounded-md text-xs bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white">Save</button>
            </div>
            <style>{`.animate-fade-in { animation: fade-in 0.3s ease-out; } @keyframes fade-in { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </form>
    );
};


const CalendarView: React.FC<CalendarViewProps> = ({ events, onCreateEvent, onDeleteEvent }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isAddingEvent, setIsAddingEvent] = useState(false);

  const { year, month } = useMemo(() => ({
    year: viewDate.getFullYear(),
    month: viewDate.getMonth(),
  }), [viewDate]);

  const { daysInMonth, firstDayOfMonth, monthName, today } = useMemo(() => {
    const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(viewDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      daysInMonth: new Date(year, month + 1, 0).getDate(),
      firstDayOfMonth: new Date(year, month, 1).getDay(),
      monthName,
      today
    };
  }, [year, month, viewDate]);

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push({ key: `blank-${i}`, day: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ key: `${year}-${month}-${day}`, day, date: new Date(year, month, day) });
    }
    return days;
  }, [firstDayOfMonth, daysInMonth, year, month]);
  
  const eventDates = useMemo(() => {
     return new Set(events.map(event => new Date(event.start).toDateString()));
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => new Date(event.start).toDateString() === selectedDate.toDateString())
                 .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }, [events, selectedDate]);

  const handlePrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const formatEventTime = (isoString: string) => {
    try {
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
        return 'Invalid Time';
    }
  }

  return (
    <div className="w-full h-full flex gap-6 p-4 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)]">
      <div className="w-[55%] flex flex-col font-mono">
        <div className="flex items-center justify-between mb-4">
          <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-[var(--bg-tertiary)] transition-colors"><ChevronLeftIcon className="w-6 h-6 text-[var(--text-secondary)]" /></button>
          <h2 className="text-xl font-orbitron text-center text-[var(--accent-secondary)]">{monthName} {year}</h2>
          <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-[var(--bg-tertiary)] transition-colors"><ChevronRightIcon className="w-6 h-6 text-[var(--text-secondary)]" /></button>
        </div>
        <div className="grid grid-cols-7 text-center text-xs text-[var(--text-muted)] mb-2 py-2 border-b border-[var(--border-primary)]/50">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => <div key={day}>{day}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 flex-grow content-start">
          {calendarDays.map(({ key, day, date }) => (
            <div
              key={key}
              onClick={() => {
                if (date) {
                    setSelectedDate(date);
                    setIsAddingEvent(false);
                }
              }}
              className={`relative flex items-center justify-center aspect-square rounded-lg transition-colors duration-200 ${date ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {date && (
                <div className={`w-full h-full flex items-center justify-center rounded-lg border-2
                  ${selectedDate.toDateString() === date.toDateString() ? 'border-[var(--accent-secondary)] bg-[var(--accent-primary)]/30' : 'border-transparent'}
                  ${today.toDateString() === date.toDateString() ? 'bg-[var(--accent-primary)]/50' : ''}
                  hover:bg-[var(--bg-tertiary)]
                `}>
                  <span className={`
                    ${today.toDateString() === date.toDateString() ? 'text-white font-bold' : 'text-[var(--text-secondary)]'}
                  `}>{day}</span>
                  {eventDates.has(date.toDateString()) && (
                      <div className="absolute bottom-1.5 w-1.5 h-1.5 bg-[var(--accent-tertiary)] rounded-full"></div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="w-[45%] flex flex-col border-l border-[var(--border-primary)]/50 pl-6">
        <div className="flex justify-between items-center mb-4 shrink-0">
            <h2 className="text-2xl font-orbitron text-[var(--accent-secondary)]">
            Agenda: {selectedDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
            </h2>
            <button
                onClick={() => setIsAddingEvent(!isAddingEvent)}
                className="p-2 rounded-md bg-[var(--accent-primary)]/50 hover:bg-[var(--accent-secondary)]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                aria-label="Add new event"
            >
                <PlusIcon className="w-5 h-5 text-white" />
            </button>
        </div>
        
        {isAddingEvent && <AddEventForm selectedDate={selectedDate} onCreateEvent={onCreateEvent} onCancel={() => setIsAddingEvent(false)} />}
        
        {filteredEvents.length > 0 ? (
          <ul className="space-y-3 overflow-y-auto pr-2 -mr-2">
            {filteredEvents.map((event) => (
              <li key={event.id} className="bg-[var(--bg-tertiary)]/60 p-4 rounded-lg border-l-4 border-[var(--accent-primary)] group">
                <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-2 flex-grow">
                        {/* FIX: Wrap BellIcon in a span to apply the title attribute, which is not a valid prop for the SVG component. */}
                        {event.reminder && <span className="shrink-0" title="Reminder is set"><BellIcon className="w-4 h-4 text-[var(--accent-tertiary)]" /></span>}
                        <h3 className="font-bold text-lg text-[var(--text-primary)]">{event.summary}</h3>
                    </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <p className="font-mono text-sm bg-[var(--bg-secondary)]/80 px-2 py-1 rounded">
                        {formatEventTime(event.start)} - {formatEventTime(event.end)}
                    </p>
                    <button
                        onClick={() => onDeleteEvent(event.id)}
                        className="p-1 rounded-full opacity-0 group-hover:opacity-100 hover:bg-[var(--accent-danger)]/50 transition-opacity text-[var(--text-secondary)] hover:text-white"
                        aria-label="Delete event"
                    >
                        <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {event.description && <p className="text-sm text-[var(--text-secondary)] mt-1">{event.description}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex-grow flex items-center justify-center">
            {!isAddingEvent && (
                <div className="text-center">
                    <CalendarIcon className="w-16 h-16 mb-4 opacity-30 text-[var(--accent-secondary)]" />
                    <p className="text-[var(--text-muted)]">No events scheduled for this day.</p>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarView;