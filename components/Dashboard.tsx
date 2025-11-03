import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { Card } from './ui/Card';
import { formatCurrency } from '../utils/helpers';
import { ArrowUpCircle, ArrowDownCircle, Banknote, Target, Landmark, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const SummaryCard: React.FC<{ title: string; amount: number; icon: React.ReactNode }> = ({ title, amount, icon }) => (
  <Card className="flex items-center">
    <div className="p-3 rounded-full bg-slate-700">{icon}</div>
    <div className="ml-4">
      <p className="text-brand-muted text-sm">{title}</p>
      <p className="text-2xl font-bold text-white">{formatCurrency(amount)}</p>
    </div>
  </Card>
);

export const Dashboard: React.FC = () => {
  const { totalIncome, totalExpense, netBalance, goals, loans, transactions } = useFinance();

  const spendingByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const chartData = Object.entries(spendingByCategory).map(([name, value]) => ({ name, value }));
  const colors = ['#14b8a6', '#4f46e5', '#ec4899', '#f97316', '#eab308'];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard title="Total Income" amount={totalIncome} icon={<ArrowUpCircle className="text-green-400" size={24} />} />
        <SummaryCard title="Total Expense" amount={totalExpense} icon={<ArrowDownCircle className="text-red-400" size={24} />} />
        <SummaryCard title="Net Balance" amount={netBalance} icon={<Banknote className="text-blue-400" size={24} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold mb-4 flex items-center"><TrendingUp size={20} className="mr-2 text-brand-teal"/>Spending by Category</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip cursor={{fill: 'rgba(71, 85, 105, 0.3)'}} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#e2e8f0' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                   {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
            <Card>
                <h2 className="text-xl font-semibold mb-4 flex items-center"><Target size={20} className="mr-2 text-brand-teal"/>Financial Goals</h2>
                <div className="space-y-4">
                {goals.map(goal => (
                    <div key={goal.id}>
                    <div className="flex justify-between text-sm mb-1">
                        <span>{goal.name}</span>
                        <span className="font-medium">{formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2.5">
                        <div className="bg-brand-indigo h-2.5 rounded-full" style={{ width: `${(goal.currentAmount / goal.targetAmount) * 100}%` }}></div>
                    </div>
                    </div>
                ))}
                </div>
            </Card>

            <Card>
                <h2 className="text-xl font-semibold mb-4 flex items-center"><Landmark size={20} className="mr-2 text-brand-teal"/>Active Loans</h2>
                {loans.map(loan => (
                    <div key={loan.id} className="flex justify-between items-center">
                        <div>
                            <p className="font-medium">{loan.name}</p>
                            <p className="text-sm text-brand-muted">Due: {loan.dueDate}</p>
                        </div>
                        <p className="font-bold text-lg">{formatCurrency(loan.remainingAmount)}</p>
                    </div>
                ))}
            </Card>
        </div>
      </div>
    </div>
  );
};
