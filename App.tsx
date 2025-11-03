import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TransactionsPage } from './components/TransactionsPage';
import { SmartAssistant } from './components/SmartAssistant';
import { VoiceAssistant } from './components/VoiceAssistant';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { LoansPage } from './components/LoansPage';
import { GoalsPage } from './components/GoalsPage';
import { BottomNav } from './components/BottomNav';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddLoanModal } from './components/AddLoanModal';
import { AddGoalModal } from './components/AddGoalModal';
import { Transaction, Loan, Goal, TransactionType, LoanType } from './types';


const App: React.FC = () => {
  return (
    <FinanceProvider>
      <AppUI />
    </FinanceProvider>
  );
};

const AppUI: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const { pendingAIItem, setPendingAIItem } = useFinance();

  const [transactionModal, setTransactionModal] = useState<{isOpen: boolean, initialData?: Partial<Transaction>}>({isOpen: false});
  const [loanModal, setLoanModal] = useState<{isOpen: boolean, initialData?: Partial<Loan>}>({isOpen: false});
  const [goalModal, setGoalModal] = useState<{isOpen: boolean, initialData?: Partial<Goal>}>({isOpen: false});

  useEffect(() => {
    if (pendingAIItem) {
      const { type, data } = pendingAIItem;
      // Close all modals before opening a new one
      setTransactionModal({isOpen: false});
      setLoanModal({isOpen: false});
      setGoalModal({isOpen: false});
      
      // Use a timeout to ensure state updates propagate before opening the new modal
      setTimeout(() => {
        if (type === 'transaction') {
            setTransactionModal({ isOpen: true, initialData: {
                ...data,
                type: data.amount > 0 ? TransactionType.INCOME : TransactionType.EXPENSE, // Default type based on amount
            } });
        } else if (type === 'loan') {
            setLoanModal({ isOpen: true, initialData: {
                ...data,
                type: LoanType.LENT, // Default to lent
            } });
        } else if (type === 'goal') {
            setGoalModal({ isOpen: true, initialData: data });
        }
        setPendingAIItem(null); // Reset after processing
      }, 50);
    }
  }, [pendingAIItem, setPendingAIItem]);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'transactions':
        return <TransactionsPage onAddTransaction={() => setTransactionModal({ isOpen: true })} />;
      case 'loans':
        return <LoansPage onAddLoan={() => setLoanModal({ isOpen: true })} />;
      case 'goals':
        return <GoalsPage onAddGoal={() => setGoalModal({ isOpen: true })} />;
      case 'assistant':
        return <SmartAssistant />;
      case 'voice':
        return <VoiceAssistant />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <div className="flex h-screen bg-brand-bg font-sans">
        {/* Sidebar for Desktop */}
        <div className="hidden md:flex md:flex-shrink-0">
            <Sidebar activeView={activeView} setActiveView={setActiveView} />
        </div>
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
            {renderView()}
          </div>
        </main>
      </div>
      
      {/* Bottom Nav for Mobile */}
      <BottomNav activeView={activeView} setActiveView={setActiveView} />

      <AddTransactionModal 
        isOpen={transactionModal.isOpen} 
        onClose={() => setTransactionModal({ isOpen: false })}
        initialData={transactionModal.initialData}
      />
      <AddLoanModal 
        isOpen={loanModal.isOpen} 
        onClose={() => setLoanModal({ isOpen: false })}
        initialData={loanModal.initialData}
      />
      <AddGoalModal 
        isOpen={goalModal.isOpen} 
        onClose={() => setGoalModal({ isOpen: false })}
        initialData={goalModal.initialData}
      />
    </>
  );
};


export default App;
