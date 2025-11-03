import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { Card } from './ui/Card';
import { formatCurrency } from '../utils/helpers';
import { PlusCircle } from 'lucide-react';
import { Button } from './ui/Button';

interface GoalsPageProps {
  onAddGoal: () => void;
}

export const GoalsPage: React.FC<GoalsPageProps> = ({ onAddGoal }) => {
  const { goals } = useFinance();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Financial Goals</h1>
        <Button onClick={onAddGoal}>
          <PlusCircle size={20} className="mr-2" />
          Add Goal
        </Button>
      </div>

      <Card>
        <div className="space-y-6">
        {goals.map(goal => (
            <div key={goal.id}>
              <div className="flex justify-between text-sm mb-1">
                  <span className="font-semibold text-white">{goal.name}</span>
                  <span className="font-medium text-brand-muted">{formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-4 relative overflow-hidden">
                  <div className="bg-brand-indigo h-4 rounded-full flex items-center justify-center transition-width duration-500" style={{ width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%` }}>
                  </div>
                   <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white mix-blend-lighten">
                      {Math.round((goal.currentAmount / goal.targetAmount) * 100)}%
                    </span>
              </div>
            </div>
        ))}
        {goals.length === 0 && <p className="text-brand-muted">You have not set any goals yet.</p>}
        </div>
      </Card>
    </div>
  );
};
