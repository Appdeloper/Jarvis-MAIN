
import React from 'react';
import { HomeIcon, AppsIcon, SearchIcon, NotesIcon, SettingsIcon, EyeIcon, ChipIcon, CalendarIcon } from './icons/index.ts';
import { JarvisIcon } from './icons/JarvisIcon.tsx';

interface NavItemProps {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    notification?: boolean;
    onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, notification, onClick }) => (
  <li 
    onClick={onClick}
    className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors duration-200 ${active ? 'bg-[var(--accent-primary)]/50 text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]/50 hover:text-[var(--text-primary)]'}`}
  >
    {icon}
    <span className="ml-4 font-medium">{label}</span>
    {notification && <div className="ml-auto w-2 h-2 rounded-full bg-[var(--accent-secondary)]"></div>}
  </li>
);

interface SidebarProps {
    activeItem: string;
    onNavItemClick: (item: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeItem, onNavItemClick }) => {
  const navItems = [
      { id: "Search", icon: <SearchIcon className="w-6 h-6" />, notification: true },
      { id: "Notes", icon: <NotesIcon className="w-6 h-6" />, notification: true },
      { id: "Calendar", icon: <CalendarIcon className="w-6 h-6" />, notification: false },
      { id: "Vision", icon: <EyeIcon className="w-6 h-6" />, notification: false },
      { id: "Apps", icon: <AppsIcon className="w-6 h-6" />, notification: false },
      { id: "System Control", icon: <ChipIcon className="w-6 h-6" />, notification: false },
      { id: "Settings", icon: <SettingsIcon className="w-6 h-6" />, notification: true },
  ];

  return (
    <aside className="w-64 h-full bg-[var(--bg-secondary)]/50 backdrop-blur-sm p-4 flex flex-col border-r border-[var(--border-primary)]">
      <div className="flex items-center gap-3 mb-10 p-2">
        <JarvisIcon className="w-10 h-10 text-[var(--accent-secondary)]" />
        <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-wider font-orbitron">J.A.R.V.I.S.</h1>
            <p className="text-xs text-[var(--accent-secondary)]/70">AI Assistant</p>
        </div>
      </div>
      <nav>
        <ul className="space-y-2">
            {navItems.map(item => (
                 <NavItem 
                    key={item.id}
                    icon={item.icon} 
                    label={item.id} 
                    active={activeItem === item.id}
                    onClick={() => onNavItemClick(item.id)}
                    notification={item.notification}
                />
            ))}
        </ul>
      </nav>
      <div className="mt-auto text-xs text-center text-[var(--text-muted)]">
        <p>J.A.R.V.I.S. v3.0</p>
        <p>&copy; {new Date().getFullYear()} Stark Industries</p>
      </div>
    </aside>
  );
};

export default Sidebar;