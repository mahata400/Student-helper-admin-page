
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import { Transaction, TransactionStatus, TransactionType, User } from '../types';
import Card from './ui/Card';

const TransactionManagement: React.FC = () => {
    const location = useLocation();
    const { transactions, users, updateTransactionStatus } = useMockData();
    const [activeTab, setActiveTab] = useState<'deposits' | 'withdrawals'>(location.state?.tab || 'deposits');
    const [searchTerm, setSearchTerm] = useState('');

    const getUser = (userId: string): User | undefined => users.find(u => u.id === userId);

    const filterTransactions = (txs: Transaction[]) => {
        if (!searchTerm) return txs;
        const lowerCaseSearch = searchTerm.toLowerCase();
        return txs.filter(tx => {
            const user = getUser(tx.userId);
            if (!user) return false;
            return (
                user.name.toLowerCase().includes(lowerCaseSearch) ||
                user.id.toLowerCase().includes(lowerCaseSearch) ||
                user.mobile.includes(lowerCaseSearch)
            );
        });
    };

    const pendingDeposits = transactions.filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.PENDING);
    const pendingWithdrawals = transactions.filter(t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.PENDING);

    const filteredDeposits = filterTransactions(pendingDeposits);
    const filteredWithdrawals = filterTransactions(pendingWithdrawals);

    const renderTable = (data: Transaction[], type: 'deposit' | 'withdrawal') => (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mobile</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Balance</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount (INR)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coins (Tx)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        {type === 'deposit' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Screenshot</th>}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {data.length > 0 ? data.map(tx => {
                        const user = getUser(tx.userId);
                        return (
                            <tr key={tx.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    {user ? (
                                        <Link to={`/users/${user.id}`} className="text-primary-600 hover:text-primary-800 hover:underline">
                                            {user.name}
                                        </Link>
                                    ) : 'Unknown User'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user?.mobile || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">{user?.coinBalance ?? 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{tx.amount}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-yellow-600">{tx.coins}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(tx.date).toLocaleDateString()}</td>
                                {type === 'deposit' && (
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <a href={tx.screenshotUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">View</a>
                                    </td>
                                )}
                                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                    <button onClick={() => updateTransactionStatus(tx.id, TransactionStatus.APPROVED)} className="px-3 py-1 text-sm font-medium text-green-800 bg-green-100 rounded-md hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition">Approve</button>
                                    <button onClick={() => updateTransactionStatus(tx.id, TransactionStatus.REJECTED)} className="px-3 py-1 text-sm font-medium text-red-800 bg-red-100 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition">Reject</button>
                                </td>
                            </tr>
                        );
                    }) : (
                        <tr>
                            <td colSpan={type === 'deposit' ? 8 : 7} className="text-center py-10 text-gray-500">
                                No matching transactions found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );

    return (
        <Card>
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-4">
                 <h2 className="text-xl font-semibold text-gray-800">Pending Transactions</h2>
                 <div className="relative w-full md:w-72">
                    <input 
                        type="text"
                        placeholder="Search by User ID, Name, Mobile..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            </div>
           
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('deposits')} className={`${activeTab === 'deposits' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Deposit Requests
                    </button>
                    <button onClick={() => setActiveTab('withdrawals')} className={`${activeTab === 'withdrawals' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Withdrawal Requests
                    </button>
                </nav>
            </div>
            <div className="mt-6">
                {activeTab === 'deposits' ? renderTable(filteredDeposits, 'deposit') : renderTable(filteredWithdrawals, 'withdrawal')}
            </div>
        </Card>
    );
};

export default TransactionManagement;
