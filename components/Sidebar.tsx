import React from 'react';
import { LayoutDashboard, List, Bot, Mic, Wallet, Landmark, Target } from 'lucide-react';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const NavItem: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void; }> = ({ icon, label, isActive, onClick }) => (
  <li
    className={`flex items-center p-3 my-1 rounded-lg cursor-pointer transition-colors ${
      isActive
        ? 'bg-brand-indigo text-white shadow-lg'
        : 'text-brand-muted hover:bg-slate-700 hover:text-white'
    }`}
    onClick={onClick}
  >
    {icon}
    <span className="ml-4 font-medium">{label}</span>
  </li>
);

export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {

  return (
    <div className="flex flex-col h-full p-4 bg-brand-surface text-white w-64">
      <div className="flex items-center mb-10 px-2">
        <Wallet size={32} className="text-brand-teal" />
        <h1 className="ml-3 text-2xl font-bold">S-Spend</h1>
      </div>
      <nav>
        <ul>
          <NavItem
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
            isActive={activeView === 'dashboard'}
            onClick={() => setActiveView('dashboard')}
          />
          <NavItem
            icon={<List size={20} />}
            label="Transactions"
            isActive={activeView === 'transactions'}
            onClick={() => setActiveView('transactions')}
          />
          <NavItem
            icon={<Landmark size={20} />}
            label="Loans"
            isActive={activeView === 'loans'}
            onClick={() => setActiveView('loans')}
          />
           <NavItem
            icon={<Target size={20} />}
            label="Goals"
            isActive={activeView === 'goals'}
            onClick={() => setActiveView('goals')}
          />
          <NavItem
            icon={<Bot size={20} />}
            label="Smart Assistant"
            isActive={activeView === 'assistant'}
            onClick={() => setActiveView('assistant')}
          />
          <NavItem
            icon={<Mic size={20} />}
            label="Voice Assistant"
            isActive={activeView === 'voice'}
            onClick={() => setActiveView('voice')}
          />
        </ul>
      </nav>
      <div className="mt-auto p-3 text-center text-brand-muted text-sm">
        <p>&copy; {new Date().getFullYear()} S-Spend</p>
        <p>Track smarter. Spend better.</p>
      </div>
    </div>
  );
};
