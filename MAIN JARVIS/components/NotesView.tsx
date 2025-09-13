import React from 'react';
import { Note } from '../types.ts';
import { PlusIcon, TrashIcon } from './icons/index.ts';

interface NotesViewProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onUpdateNote: (id: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

const NotesView: React.FC<NotesViewProps> = ({
  notes,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote
}) => {
  const selectedNote = notes.find(note => note.id === selectedNoteId);

  const getNotePreview = (content: string) => {
    const firstLine = content.split('\n')[0];
    return firstLine.length > 30 ? `${firstLine.substring(0, 30)}...` : firstLine || 'Empty Note';
  };

  return (
    <div className="w-full h-full flex gap-4 p-4 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)]">
      {/* Notes List */}
      <div className="w-1/3 h-full flex flex-col border-r border-[var(--border-primary)] pr-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-orbitron text-[var(--accent-secondary)]">My Notes</h2>
          <button
            onClick={onCreateNote}
            className="p-2 rounded-md bg-[var(--accent-primary)]/50 hover:bg-[var(--accent-secondary)]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
            aria-label="Create new note"
          >
            <PlusIcon className="w-5 h-5 text-white" />
          </button>
        </div>
        <ul className="overflow-y-auto space-y-2 flex-grow">
          {notes.map(note => (
            <li
              key={note.id}
              onClick={() => onSelectNote(note.id)}
              className={`p-3 rounded-lg cursor-pointer transition-colors group ${
                note.id === selectedNoteId ? 'bg-[var(--accent-primary)]/70' : 'hover:bg-[var(--bg-tertiary)]/50'
              }`}
            >
              <p className="font-semibold text-[var(--text-primary)] truncate">{getNotePreview(note.content)}</p>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-[var(--text-secondary)]">
                  {new Date(note.lastModified).toLocaleDateString()}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteNote(note.id);
                  }}
                  className="p-1 rounded-full opacity-0 group-hover:opacity-100 hover:bg-[var(--accent-danger)]/50 transition-opacity text-[var(--text-secondary)] hover:text-white"
                  aria-label="Delete note"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
           {notes.length === 0 && (
            <p className="text-center text-[var(--text-muted)] pt-10">No notes yet. Create one!</p>
          )}
        </ul>
      </div>

      {/* Note Editor */}
      <div className="w-2/3 h-full flex flex-col">
        {selectedNote ? (
          <>
            <textarea
              key={selectedNote.id} // Re-mount textarea when note changes
              value={selectedNote.content}
              onChange={(e) => onUpdateNote(selectedNote.id, e.target.value)}
              className="w-full h-full bg-[var(--bg-tertiary)]/50 p-4 rounded-lg text-[var(--text-secondary)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] font-mono"
              placeholder="Start writing..."
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-[var(--text-muted)]">Select a note to view or create a new one.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesView;