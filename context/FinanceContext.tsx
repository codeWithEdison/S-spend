import React, { createContext, useState, useContext, ReactNode, useMemo, useCallback } from 'react';
import { Transaction, Goal, Loan, TransactionType, LoanType } from '../types';

interface FinanceContextType {
  transactions: Transaction[];
  goals: Goal[];
  loans: Loan[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addLoan: (loan: Omit<Loan, 'id'>) => void;
  addGoal: (goal: Omit<Goal, 'id' | 'currentAmount'> & { currentAmount?: number }) => void;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  pendingAIItem: { type: string, data: any } | null;
  setPendingAIItem: (item: { type: string, data: any } | null) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const initialTransactions: Transaction[] = [
    { id: '1', amount: 3000, category: 'Salary', date: '2023-10-01', description: 'Monthly Salary', type: TransactionType.INCOME },
    { id: '2', amount: 50, category: 'Food', date: '2023-10-03', description: 'Lunch at Cafe', type: TransactionType.EXPENSE },
    { id: '3', amount: 80, category: 'Transport', date: '2023-10-04', description: 'Gasoline', type: TransactionType.EXPENSE },
    { id: '4', amount: 200, category: 'Shopping', date: '2023-10-05', description: 'New Shoes', type: TransactionType.EXPENSE },
];

const initialGoals: Goal[] = [
    { id: 'g1', name: 'Vacation to Japan', targetAmount: 3000, currentAmount: 1200 },
    { id: 'g2', name: 'New Laptop', targetAmount: 1500, currentAmount: 400 },
];

const initialLoans: Loan[] = [
    { id: 'l1', name: 'Car Loan', totalAmount: 15000, remainingAmount: 8500, dueDate: '2025-12-31', person: 'City Bank', type: LoanType.BORROWED },
];

export const FinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [loans, setLoans] = useState<Loan[]>(initialLoans);
  const [pendingAIItem, setPendingAIItem] = useState<{ type: string, data: any } | null>(null);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    setTransactions(prev => [...prev, { ...transaction, id: `t-${new Date().toISOString()}` }]);
  }, []);

  const addLoan = useCallback((loan: Omit<Loan, 'id'>) => {
    setLoans(prev => [...prev, { ...loan, id: `l-${new Date().toISOString()}` }]);
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'currentAmount'> & { currentAmount?: number }) => {
    const newGoal = { ...goal, id: `g-${new Date().toISOString()}`, currentAmount: goal.currentAmount || 0 };
    setGoals(prev => [...prev, newGoal]);
  }, []);

  const { totalIncome, totalExpense, netBalance } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense,
    };
  }, [transactions]);

  const value = {
    transactions,
    goals,
    loans,
    addTransaction,
    addLoan,
    addGoal,
    totalIncome,
    totalExpense,
    netBalance,
    pendingAIItem,
    setPendingAIItem,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export const useFinance = (): FinanceContextType => {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
