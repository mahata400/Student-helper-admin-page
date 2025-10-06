import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import { Transaction, TransactionStatus, TransactionType, User } from '../types';
import Card from './ui/Card';

const TransactionManagement: React.FC = () => {
    const { transactions, users, updateTransactionStatus } = useMockData();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<TransactionType | 'ALL'>('ALL');
    const [filterStatus, setFilterStatus] = useState<TransactionStatus | 'ALL'>('ALL');

    const getUser = (userId: string): User | undefined => users.find(u => u.id === userId);

    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(tx => {
                if (filterType !== 'ALL' && tx.type !== filterType) {
                    return false;
                }
                if (filterStatus !== 'ALL' && tx.status !== filterStatus) {
                    return false;
                }
                if (!searchTerm.trim()) {
                    return true;
                }
                const lowerCaseSearch = searchTerm.toLowerCase();
                const user = getUser(tx.userId);
                if (!user) return false;
                return (
                    user.name.toLowerCase().includes(lowerCaseSearch) ||
                    user.id.toLowerCase().includes(lowerCaseSearch) ||
                    user.mobile.includes(lowerCaseSearch)
                );
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions, filterType, filterStatus, searchTerm, users]);

    const getStatusBadge = (status: TransactionStatus) => {
        let dotColor, textColor, bgColor;
        switch (status) {
            case TransactionStatus.APPROVED:
                dotColor = 'bg-green-500';
                textColor = 'text-green-700 dark:text-green-300';
                bgColor = 'bg-green-100 dark:bg-green-900/50';
                break;
            case TransactionStatus.PENDING:
                dotColor = 'bg-yellow-500';
                textColor = 'text-yellow-700 dark:text-yellow-300';
                bgColor = 'bg-yellow-100 dark:bg-yellow-900/50';
                break;
            case TransactionStatus.REJECTED:
                dotColor = 'bg-red-500';
                textColor = 'text-red-700 dark:text-red-300';
                bgColor = 'bg-red-100 dark:bg-red-900/50';
                break;
            default:
                dotColor = 'bg-slate-500';
                textColor = 'text-slate-700 dark:text-slate-300';
                bgColor = 'bg-slate-100 dark:bg-slate-900/50';
        }
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
                <span className={`w-2 h-2 mr-1.5 rounded-full ${dotColor}`}></span>
                {status}
            </span>
        );
    };

    const getTypeInfo = (type: TransactionType) => {
        switch (type) {
            case TransactionType.DEPOSIT: return { text: 'Deposit', color: 'text-blue-600 dark:text-blue-400' };
            case TransactionType.WITHDRAWAL: return { text: 'Withdrawal', color: 'text-red-600 dark:text-red-400' };
            case TransactionType.QUIZ_REWARD: return { text: 'Quiz Reward', color: 'text-green-600 dark:text-green-400' };
            default: return { text: type, color: 'text-slate-500 dark:text-slate-400' };
        }
    };


    return (
        <Card>
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                 <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Transaction Management</h2>
                 <div className="flex flex-col sm:flex-row gap-2">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as TransactionType | 'ALL')}
                        className="w-full sm:w-auto px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    >
                        <option value="ALL">All Types</option>
                        <option value={TransactionType.DEPOSIT}>Deposit</option>
                        <option value={TransactionType.WITHDRAWAL}>Withdrawal</option>
                        <option value={TransactionType.QUIZ_REWARD}>Quiz Reward</option>
                    </select>
                     <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as TransactionStatus | 'ALL')}
                        className="w-full sm:w-auto px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value={TransactionStatus.PENDING}>Pending</option>
                        <option value={TransactionStatus.APPROVED}>Approved</option>
                        <option value={TransactionStatus.REJECTED}>Rejected</option>
                    </select>
                    <div className="relative w-full sm:w-64">
                        <input 
                            type="text"
                            placeholder="Search by User..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:border-slate-700 dark:placeholder-slate-400 dark:text-white"
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
           
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white dark:bg-slate-900">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Amount/Coins</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredTransactions.length > 0 ? filteredTransactions.map(tx => {
                            const user = getUser(tx.userId);
                            const typeInfo = getTypeInfo(tx.type);
                            return (
                                <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors duration-200">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {user ? (
                                            <div>
                                                <Link to={`/users/${user.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 hover:underline">
                                                    {user.name}
                                                </Link>
                                                <div className="text-sm text-slate-500 dark:text-slate-400">{user.mobile}</div>
                                            </div>
                                        ) : <div className="text-sm text-slate-500 dark:text-slate-400">Unknown User</div>}
                                    </td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${typeInfo.color}`}>{typeInfo.text}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800 dark:text-slate-300">
                                        {tx.type !== TransactionType.QUIZ_REWARD && `₹${tx.amount}`}
                                        {tx.coins > 0 && <span className="ml-1 font-semibold text-yellow-600 dark:text-yellow-400">({tx.coins} coins)</span>}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(tx.status)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(tx.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                        {tx.status === TransactionStatus.PENDING ? (
                                            <>
                                                <button onClick={() => updateTransactionStatus(tx.id, TransactionStatus.APPROVED)} className="px-3 py-1 text-sm font-medium text-green-800 bg-green-100 rounded-md hover:bg-green-200 dark:bg-green-900/50 dark:text-green-300 dark:hover:bg-green-900/80">Approve</button>
                                                <button onClick={() => updateTransactionStatus(tx.id, TransactionStatus.REJECTED)} className="px-3 py-1 text-sm font-medium text-red-800 bg-red-100 rounded-md hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300 dark:hover:bg-red-900/80">Reject</button>
                                                {tx.screenshotUrl && <a href={tx.screenshotUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1 text-sm font-medium text-blue-800 bg-blue-100 rounded-md hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/80">View SS</a>}
                                            </>
                                        ) : (
                                            <span className="text-slate-400 text-xs">No actions</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan={6} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                    No transactions match the current filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default TransactionManagement;