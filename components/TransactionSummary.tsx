
import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { TrendingUp, TrendingDown, Hash } from './icons';

interface TransactionSummaryProps {
  transactions: Transaction[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD', // Assuming USD, this could be a prop if needed
    }).format(amount);
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; color: string }> = ({ icon, label, value, color }) => (
    <div className="bg-gray-800/60 p-4 rounded-lg flex items-center space-x-4">
        <div className={`p-3 rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-400">{label}</p>
            <p className="text-xl font-bold text-gray-200">{value}</p>
        </div>
    </div>
);


const TransactionSummary: React.FC<TransactionSummaryProps> = ({ transactions }) => {
    const summary = useMemo(() => {
        const totalTransactions = transactions.length;
        const totalIncome = transactions
            .filter(tx => tx.amount > 0)
            .reduce((acc, tx) => acc + tx.amount, 0);
        const totalSpending = transactions
            .filter(tx => tx.amount < 0)
            .reduce((acc, tx) => acc + tx.amount, 0);

        return {
            totalTransactions,
            totalIncome,
            totalSpending,
        };
    }, [transactions]);

    return (
        <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-200 mb-4">Statement Summary</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               <StatCard 
                    icon={<Hash className="w-6 h-6 text-indigo-300" />}
                    label="Total Transactions"
                    value={summary.totalTransactions}
                    color="bg-indigo-900/50"
                />
                <StatCard 
                    icon={<TrendingUp className="w-6 h-6 text-green-300" />}
                    label="Total Income"
                    value={formatCurrency(summary.totalIncome)}
                    color="bg-green-900/50"
                />
                <StatCard 
                    icon={<TrendingDown className="w-6 h-6 text-red-300" />}
                    label="Total Spending"
                    value={formatCurrency(Math.abs(summary.totalSpending))}
                    color="bg-red-900/50"
                />
            </div>
        </div>
    );
};

export default TransactionSummary;
