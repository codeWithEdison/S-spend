import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useFinance } from '../context/FinanceContext';
import { Transaction, TransactionType } from '../types';
import { analyzeFinancialImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/helpers';
import { Upload, Loader2, AlertCircle } from 'lucide-react';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<Transaction>;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose, initialData }) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'scan'>('manual');
  
  // Reset to manual tab when modal is reopened
  useEffect(() => {
    if (isOpen) {
      setActiveTab('manual');
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Transaction">
      <div className="mb-4 border-b border-slate-600">
        <nav className="flex space-x-4">
          <button onClick={() => setActiveTab('manual')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'manual' ? 'text-brand-teal border-b-2 border-brand-teal' : 'text-brand-muted hover:text-white'}`}>Manual</button>
          <button onClick={() => setActiveTab('scan')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'scan' ? 'text-brand-teal border-b-2 border-brand-teal' : 'text-brand-muted hover:text-white'}`}>AI Scan</button>
        </nav>
      </div>
      {activeTab === 'manual' ? <ManualForm onClose={onClose} initialData={initialData} /> : <ScanForm />}
    </Modal>
  );
};

const ManualForm: React.FC<{ onClose: () => void, initialData?: Partial<Transaction> }> = ({ onClose, initialData }) => {
  const { addTransaction } = useFinance();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  
  useEffect(() => {
    setDescription(initialData?.description || '');
    setAmount(initialData?.amount?.toString() || '');
    setDate(initialData?.date || new Date().toISOString().split('T')[0]);
    setCategory(initialData?.category || 'Food');
    setType(initialData?.type || TransactionType.EXPENSE);
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description && amount) {
      addTransaction({
        description,
        amount: parseFloat(amount as string),
        date,
        category,
        type,
      });
      onClose();
    }
  };

  return (
     <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as TransactionType)} className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white focus:ring-brand-indigo focus:border-brand-indigo">
                <option value={TransactionType.EXPENSE}>Expense</option>
                <option value={TransactionType.INCOME}>Income</option>
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white focus:ring-brand-indigo focus:border-brand-indigo" />
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Amount</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white focus:ring-brand-indigo focus:border-brand-indigo" />
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Category</label>
            <input type="text" value={category} onChange={e => setCategory(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white focus:ring-brand-indigo focus:border-brand-indigo" />
        </div>
        <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-white focus:ring-brand-indigo focus:border-brand-indigo" />
        </div>
        <div className="flex justify-end pt-2">
            <Button type="submit">Add Transaction</Button>
        </div>
    </form>
  );
};


const ScanForm: React.FC = () => {
    const { setPendingAIItem } = useFinance();
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
        }
    };
    
    const handleScan = async () => {
        if (!file) return;
        setIsLoading(true);
        setError(null);
        try {
            const base64Image = await fileToBase64(file);
            const data = await analyzeFinancialImage(base64Image, file.type);
            setPendingAIItem(data); // This will trigger the modal flow in App.tsx
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-brand-muted text-center">Upload an image of a receipt, an IOU, or something you want to save for.</p>
            <label htmlFor="receipt-upload" className="relative block w-full border-2 border-dashed border-slate-600 rounded-lg p-12 text-center cursor-pointer hover:border-brand-teal">
                <div className="flex flex-col items-center">
                    <Upload size={48} className="text-brand-muted" />
                    <span className="mt-2 block text-sm font-semibold text-white">
                        {file ? file.name : 'Upload an image'}
                    </span>
                    <p className="text-xs text-brand-muted">PNG, JPG, etc.</p>
                </div>
                <input id="receipt-upload" name="receipt-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
            </label>

            {error && (
              <div className="flex items-center text-sm text-red-400 bg-red-500/10 p-3 rounded-md">
                <AlertCircle size={16} className="mr-2"/> {error}
              </div>
            )}
            
            <div className="flex justify-end pt-2">
                <Button onClick={handleScan} disabled={!file || isLoading}>
                    {isLoading ? <Loader2 size={20} className="animate-spin mr-2"/> : null}
                    {isLoading ? 'Analyzing...' : 'Analyze with AI'}
                </Button>
            </div>
        </div>
    );
};
