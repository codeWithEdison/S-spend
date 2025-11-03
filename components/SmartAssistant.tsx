import React, { useState, useEffect, useRef } from 'react';
import { useFinance } from '../context/FinanceContext';
import { startChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { Chat, GenerateContentResponse } from '@google/genai';
import { formatCurrency } from '../utils/helpers';

export const SmartAssistant: React.FC = () => {
  const financeData = useFinance();
  const { addTransaction, addLoan, addGoal } = useFinance();
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChat(startChat());
    setMessages([{ role: 'model', text: 'Hello! How can I help you with your finances today? You can ask me to add transactions, loans, or goals.' }]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleFunctionCall = async (functionCall: any) => {
    const { name, args } = functionCall;
    let functionResult;

    try {
      switch (name) {
        case 'addTransaction':
          const today = new Date().toISOString().split('T')[0];
          addTransaction({ ...args, date: args.date || today });
          functionResult = { success: true, message: `Transaction of ${formatCurrency(args.amount)} for "${args.description}" added.` };
          break;
        case 'addLoan':
          const amount = args.totalAmount;
          addLoan({ ...args, remainingAmount: amount });
          functionResult = { success: true, message: `Loan of ${formatCurrency(amount)} regarding "${args.name}" recorded.` };
          break;
        case 'addGoal':
          addGoal({ ...args, currentAmount: 0 });
          functionResult = { success: true, message: `Goal to save ${formatCurrency(args.targetAmount)} for "${args.name}" set.` };
          break;
        default:
          functionResult = { error: 'Unknown function' };
      }
    } catch (e) {
        functionResult = { error: (e as Error).message };
    }

    // Send the result back to the model to get a natural language confirmation
    const response = await chat!.sendMessage({
        functionResponse: {
            name,
            response: functionResult,
        },
    });

    const modelMessage: ChatMessage = { role: 'model', text: response.text };
    setMessages(prev => [...prev, modelMessage]);
  }


  const handleSend = async () => {
    if (!input.trim() || !chat) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // The financial context is sent implicitly via the system instruction and chat history.
      const response: GenerateContentResponse = await chat.sendMessage({ message: input });
      
      if (response.functionCalls && response.functionCalls.length > 0) {
          await handleFunctionCall(response.functionCalls[0]);
      } else {
          const modelMessage: ChatMessage = { role: 'model', text: response.text };
          setMessages(prev => [...prev, modelMessage]);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = { role: 'model', text: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-4">Smart Assistant</h1>
      <div className="flex-1 overflow-y-auto bg-brand-surface rounded-xl p-4 space-y-4 shadow-lg">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && <div className="p-2 bg-brand-indigo rounded-full"><Bot size={20} /></div>}
            <div className={`max-w-md p-3 rounded-lg ${msg.role === 'user' ? 'bg-brand-teal text-white' : 'bg-slate-700 text-gray-200'}`}>
              <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
            </div>
            {msg.role === 'user' && <div className="p-2 bg-brand-teal rounded-full"><User size={20} /></div>}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-brand-indigo rounded-full"><Bot size={20} /></div>
            <div className="max-w-md p-3 rounded-lg bg-slate-700 text-gray-300">
              <Loader2 size={20} className="animate-spin" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && !isLoading && handleSend()}
          placeholder="e.g., I spent $50 on groceries"
          className="flex-1 bg-brand-surface p-3 rounded-lg text-white placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-indigo"
          disabled={isLoading}
        />
        <button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-brand-indigo p-3 rounded-lg text-white disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors">
          <Send size={24} />
        </button>
      </div>
    </div>
  );
};