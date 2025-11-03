import React from 'react';
import { LayoutDashboard, List, Landmark, Target, Bot } from 'lucide-react';

interface BottomNavProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const NavItem: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void; }> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${isActive ? 'text-brand-teal' : 'text-brand-muted hover:text-white'}`}
  >
    {icon}
    <span className={`text-xs mt-1 transition-opacity duration-200 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
      {label}
    </span>
  </button>
);

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
  const navItems = [
    { view: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={24} /> },
    { view: 'transactions', label: 'Transact', icon: <List size={24} /> },
    { view: 'loans', label: 'Loans', icon: <Landmark size={24} /> },
    { view: 'goals', label: 'Goals', icon: <Target size={24} /> },
    { view: 'assistant', label: 'Assistant', icon: <Bot size={24} /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-brand-surface border-t border-slate-700 shadow-lg md:hidden z-40">
      <div className="flex justify-around h-full">
        {navItems.map(item => (
          <NavItem
            key={item.view}
            icon={item.icon}
            label={item.label}
            isActive={activeView === item.view}
            onClick={() => setActiveView(item.view)}
          />
        ))}
      </div>
    </nav>
  );
};
