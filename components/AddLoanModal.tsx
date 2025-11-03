import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useFinance } from '../context/FinanceContext';
import { Loan, LoanType } from '../types';

interface AddLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<Loan>;
}

export const AddLoanModal: React.FC<AddLoanModalProps> = ({ isOpen, onClose, initialData }) => {
  const { addLoan } = useFinance();
  const [name, setName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [person, setPerson] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<LoanType>(LoanType.LENT);

  useEffect(() => {
      setName(initialData?.name || '');
      setTotalAmount(initialData?.totalAmount?.toString() || '');
      setPerson(initialData?.person || '');
      setDueDate(initialData?.dueDate || new Date().toISOString().split('T')[0]);
      setType(initialData?.type || LoanType.LENT);
  }, [initialData]);

  // Reset form when modal opens without initial data
  useEffect(() => {
    if (isOpen && !initialData) {
        setName('');
        setTotalAmount('');
        setPerson('');
        setDueDate(new Date().toISOString().split('T')[0]);
        setType(LoanType.LENT)
    }
  }, [isOpen, initialData]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && totalAmount && person && dueDate) {
      const amount = parseFloat(totalAmount);
      addLoan({
        name,
        totalAmount: amount,
        remainingAmount: amount, // Initially remaining is total
        person,
        dueDate,
        type,
      });
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Loan">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Loan Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as LoanType)} className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white focus:ring-brand-indigo focus:border-brand-indigo">
                <option value={LoanType.LENT}>I Lent Money</option>
                <option value={LoanType.BORROWED}>I Borrowed Money</option>
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Loan Name / Description</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white" placeholder="e.g., Loan for project"/>
        </div>
         <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">{type === LoanType.LENT ? 'Borrower' : 'Lender'}'s Name</label>
            <input type="text" value={person} onChange={e => setPerson(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white" placeholder="e.g., John Doe"/>
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Amount</label>
            <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white" step="0.01" />
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Due Date</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white" />
        </div>
        <div className="flex justify-end pt-2">
            <Button type="submit">Add Loan</Button>
        </div>
      </form>
    </Modal>
  );
};
