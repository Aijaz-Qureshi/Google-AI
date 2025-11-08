import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { Clipboard, ClipboardCheck } from './icons';

interface TransactionTableProps {
  transactions: Transaction[];
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions }) => {
  const [copied, setCopied] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const uniqueCategories = useMemo(() => {
    const categories = new Set(transactions.map(tx => tx.category));
    return ['all', ...Array.from(categories)];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const categoryMatch = categoryFilter === 'all' || tx.category === categoryFilter;
      const typeMatch = 
        typeFilter === 'all' || 
        (typeFilter === 'in' && tx.amount > 0) || 
        (typeFilter === 'out' && tx.amount < 0);
      return categoryMatch && typeMatch;
    });
  }, [transactions, categoryFilter, typeFilter]);
  
  const convertToCSV = (data: Transaction[]): string => {
    const headers = ['Date', 'Description', 'Amount', 'Category', 'Notes'];
    const rows = data.map(tx => [
        tx.date,
        `"${tx.description.replace(/"/g, '""')}"`, // Handle quotes in description
        tx.amount,
        tx.category,
        `"${(tx.notes || '').replace(/"/g, '""')}"`
    ].join('\t')); // Use tab as a delimiter for better pasting into spreadsheets
    return [headers.join('\t'), ...rows].join('\n');
  };

  const handleCopy = () => {
    const csvData = convertToCSV(filteredTransactions);
    navigator.clipboard.writeText(csvData).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleClearFilters = () => {
    setCategoryFilter('all');
    setTypeFilter('all');
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <h3 className="text-xl font-bold text-gray-200">Transaction Details</h3>
        <div className="flex items-center gap-2">
            <button
            onClick={handleCopy}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-700 text-gray-300 text-sm font-medium rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-colors"
            >
            {copied ? <ClipboardCheck className="w-5 h-5 text-green-400" /> : <Clipboard className="w-5 h-5" />}
            <span>{copied ? 'Copied!' : 'Copy to Sheet'}</span>
            </button>
        </div>
      </div>

       <div className="flex flex-col sm:flex-row gap-4 mb-4 p-4 bg-gray-800/60 rounded-lg border border-gray-700">
            <div className="flex-1">
                <label htmlFor="type-filter" className="block text-sm font-medium text-gray-400 mb-1">Filter by Type</label>
                <select 
                    id="type-filter"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white"
                >
                    <option value="all">All</option>
                    <option value="in">Money In</option>
                    <option value="out">Money Out</option>
                </select>
            </div>
            <div className="flex-1">
                <label htmlFor="category-filter" className="block text-sm font-medium text-gray-400 mb-1">Filter by Category</label>
                <select 
                    id="category-filter"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white"
                >
                    {uniqueCategories.map(cat => (
                        <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
                    ))}
                </select>
            </div>
             <div className="flex items-end">
                <button
                    onClick={handleClearFilters}
                    className="h-9 px-4 py-2 bg-gray-700 text-gray-300 text-sm font-medium rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-900 transition-colors"
                    >
                    Clear
                </button>
            </div>
        </div>


      <div className="overflow-x-auto rounded-lg border border-gray-700">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-800">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-300 sm:pl-6">Date</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Description</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Category</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800 bg-gray-900/50">
            {filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx, index) => (
                <tr key={index} className="hover:bg-gray-800/60">
                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-mono text-gray-400 sm:pl-6">{tx.date}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">{tx.description}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-400">{tx.category}</td>
                    <td className={`whitespace-nowrap px-3 py-4 text-sm font-mono ${tx.amount < 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {tx.amount.toFixed(2)}
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={4} className="text-center py-8 text-gray-500">
                        No transactions match the current filters.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;