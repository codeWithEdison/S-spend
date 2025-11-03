import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { Card } from './ui/Card';
import { formatCurrency } from '../utils/helpers';
import { TransactionType } from '../types';
import { ArrowUpCircle, ArrowDownCircle, PlusCircle } from 'lucide-react';
import { Button } from './ui/Button';

interface TransactionsPageProps {
  onAddTransaction: () => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ onAddTransaction }) => {
  const { transactions } = useFinance();

  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Transactions</h1>
        <Button onClick={onAddTransaction}>
          <PlusCircle size={20} className="mr-2" />
          Add Transaction
        </Button>
      </div>

      <Card>
        <ul className="divide-y divide-slate-700">
          {sortedTransactions.map(t => (
            <li key={t.id} className="flex items-center justify-between py-4">
              <div className="flex items-center">
                <div className={`p-2 rounded-full mr-4 ${t.type === TransactionType.INCOME ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                  {t.type === TransactionType.INCOME ? 
                    <ArrowUpCircle className="text-green-400" /> : 
                    <ArrowDownCircle className="text-red-400" />}
                </div>
                <div>
                  <p className="font-semibold text-white">{t.description}</p>
                  <p className="text-sm text-brand-muted">{new Date(t.date).toLocaleDateString()} &bull; {t.category}</p>
                </div>
              </div>
              <p className={`font-bold text-lg ${t.type === TransactionType.INCOME ? 'text-green-400' : 'text-red-400'}`}>
                {t.type === TransactionType.INCOME ? '+' : '-'}
                {formatCurrency(t.amount)}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
};
