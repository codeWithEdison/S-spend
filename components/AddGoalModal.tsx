import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useFinance } from '../context/FinanceContext';
import { Goal } from '../types';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<Goal>;
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({ isOpen, onClose, initialData }) => {
  const { addGoal } = useFinance();
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');

  useEffect(() => {
    setName(initialData?.name || '');
    setTargetAmount(initialData?.targetAmount?.toString() || '');
  }, [initialData]);

  // Reset form when modal opens without initial data
  useEffect(() => {
    if (isOpen && !initialData) {
        setName('');
        setTargetAmount('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && targetAmount) {
      addGoal({
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: 0, // Goals start at 0
      });
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Goal">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Goal Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white" placeholder="e.g., Save for vacation" />
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Target Amount</label>
            <input type="number" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white" step="0.01" />
        </div>
        <div className="flex justify-end pt-2">
            <Button type="submit">Add Goal</Button>
        </div>
      </form>
    </Modal>
  );
};
