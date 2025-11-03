import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { Card } from './ui/Card';
import { formatCurrency } from '../utils/helpers';
import { LoanType } from '../types';
import { PlusCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Button } from './ui/Button';

interface LoansPageProps {
  onAddLoan: () => void;
}

export const LoansPage: React.FC<LoansPageProps> = ({ onAddLoan }) => {
  const { loans } = useFinance();

  const lentLoans = loans.filter(l => l.type === LoanType.LENT);
  const borrowedLoans = loans.filter(l => l.type === LoanType.BORROWED);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Loans Management</h1>
        <Button onClick={onAddLoan}>
          <PlusCircle size={20} className="mr-2" />
          Add Loan
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold mb-4 flex items-center"><ArrowUpRight size={20} className="mr-2 text-yellow-400"/>Money Lent to Others</h2>
          {lentLoans.length > 0 ? (
            <ul className="divide-y divide-slate-700">
              {lentLoans.map(l => (
                <li key={l.id} className="py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-white">{l.name} (to {l.person})</p>
                      <p className="text-sm text-brand-muted">Due: {l.dueDate}</p>
                    </div>
                    <p className="font-bold text-lg text-yellow-400">{formatCurrency(l.remainingAmount)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-brand-muted">No active loans to others.</p>}
        </Card>
        
        <Card>
          <h2 className="text-xl font-semibold mb-4 flex items-center"><ArrowDownLeft size={20} className="mr-2 text-cyan-400"/>Money Borrowed</h2>
           {borrowedLoans.length > 0 ? (
            <ul className="divide-y divide-slate-700">
              {borrowedLoans.map(l => (
                <li key={l.id} className="py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-white">{l.name} (from {l.person})</p>
                      <p className="text-sm text-brand-muted">Due: {l.dueDate}</p>
                    </div>
                    <p className="font-bold text-lg text-cyan-400">{formatCurrency(l.remainingAmount)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-brand-muted">You haven't borrowed any money.</p>}
        </Card>
      </div>
    </div>
  );
};
