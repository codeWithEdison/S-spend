export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  type: TransactionType;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export enum LoanType {
  LENT = 'lent',
  BORROWED = 'borrowed',
}

export interface Loan {
    id: string;
    name: string;
    totalAmount: number;
    remainingAmount: number;
    dueDate: string;
    person: string;
    type: LoanType;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}