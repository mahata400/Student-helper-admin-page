import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import { Transaction, TransactionStatus, TransactionType, User } from '../types';
import Card from './ui/Card';
import Modal from './ui/Modal';
import { BanIcon, TrashIcon } from './icons/IconComponents';


const StatCard: React.FC<{ label: string, value: string | number, colorClass?: string }> = ({ label, value, colorClass = "text-slate-800 dark:text-slate-200" }) => (
    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
    </div>
);

const UserDetails: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { users, transactions, banUser, deleteUser } = useMockData();
  const navigate = useNavigate();

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmation, setConfirmation] = useState({ action: '', title: '', message: '' });

  const user = users.find(u => u.id === userId);
  const userTransactions = transactions
    .filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleOpenConfirmModal = (user: User, action: 'ban' | 'unban' | 'delete') => {
    if (action === 'delete') {
        setConfirmation({
            action: 'delete', title: 'Confirm Deletion',
            message: `Are you sure you want to permanently delete user ${user.name}? This action cannot be undone.`
        });
    } else {
        const isBanning = action === 'ban';
        setConfirmation({
            action: isBanning ? 'ban' : 'unban', title: `Confirm ${isBanning ? 'Ban' : 'Unban'}`,
            message: `Are you sure you want to ${isBanning ? 'ban' : 'unban'} ${user.name}?`
        });
    }
    setIsConfirmModalOpen(true);
  };

  const handleConfirmAction = () => {
    if (!user) return;
    switch (confirmation.action) {
        case 'ban': banUser(user.id, true); break;
        case 'unban': banUser(user.id, false); break;
        case 'delete':
            deleteUser(user.id);
            navigate('/users'); // Navigate away after deletion
            break;
    }
    setIsConfirmModalOpen(false);
  };
    
  if (!user) {
    return (
      <Card>
        <h2 className="text-xl font-semibold text-center text-slate-700 dark:text-slate-300">User not found</h2>
        <div className="mt-6 text-center">
            <Link to="/users" className="text-primary-600 hover:underline dark:text-primary-400">
            &larr; Back to User Management
            </Link>
        </div>
      </Card>
    );
  }
  
  const accuracy = user.quizzesTaken > 0 ? `${((user.correctAnswers / user.quizzesTaken) * 100).toFixed(1)}%` : 'N/A';

  const getStatusBadge = (status: TransactionStatus) => {
    let dotColor, textColor, bgColor;
    switch (status) {
        case TransactionStatus.APPROVED: dotColor = 'bg-green-500'; textColor = 'text-green-700 dark:text-green-300'; bgColor = 'bg-green-100 dark:bg-green-900/50'; break;
        case TransactionStatus.PENDING: dotColor = 'bg-yellow-500'; textColor = 'text-yellow-700 dark:text-yellow-300'; bgColor = 'bg-yellow-100 dark:bg-yellow-900/50'; break;
        case TransactionStatus.REJECTED: dotColor = 'bg-red-500'; textColor = 'text-red-700 dark:text-red-300'; bgColor = 'bg-red-100 dark:bg-red-900/50'; break;
        default: dotColor = 'bg-slate-500'; textColor = 'text-slate-700 dark:text-slate-300'; bgColor = 'bg-slate-100 dark:bg-slate-900/50';
    }
    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}><span className={`w-2 h-2 mr-1.5 rounded-full ${dotColor}`}></span>{status}</span>;
  };
  
  const getTypeInfo = (tx: Transaction) => {
    switch (tx.type) {
        case TransactionType.DEPOSIT: return { text: 'Deposit', color: 'text-blue-600 dark:text-blue-400' };
        case TransactionType.WITHDRAWAL: return { text: 'Withdrawal', color: 'text-red-600 dark:text-red-400' };
        case TransactionType.QUIZ_REWARD: return { text: 'Quiz Reward', color: 'text-green-600 dark:text-green-400' };
        default: return { text: tx.type, color: 'text-slate-500 dark:text-slate-400' };
    }
  };

  return (
    <div className="space-y-6">
      {user.isBanned && (
        <div className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-md" role="alert">
            <p className="font-bold flex items-center gap-2"><BanIcon /> This user is currently banned.</p>
        </div>
      )}
      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                <img className="w-24 h-24 rounded-full border-4 border-slate-200 dark:border-slate-700 shadow-md" src={`https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} />
                <div className="text-center md:text-left">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">{user.name}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{user.mobile}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Joined on {new Date(user.joinedDate).toLocaleDateString()}</p>
                </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                 <button onClick={() => handleOpenConfirmModal(user, user.isBanned ? 'unban' : 'ban')} className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md ${user.isBanned ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300' : 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300'}`}>
                    <BanIcon /> {user.isBanned ? 'Unban' : 'Ban'} User
                </button>
                 <button onClick={() => handleOpenConfirmModal(user, 'delete')} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
                    <TrashIcon /> Delete
                </button>
            </div>
        </div>
      </Card>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard label="Coin Balance" value={user.coinBalance} colorClass="text-yellow-500" />
        <StatCard label="Quizzes Taken" value={user.quizzesTaken} colorClass="text-primary-500" />
        <StatCard label="Correct Answers" value={user.correctAnswers} colorClass="text-green-500" />
        <StatCard label="Accuracy" value={accuracy} />
      </div>

      <Card>
        <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-300">Transaction History</h3>
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white dark:bg-slate-900">
                 <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Transaction ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Amount/Coins</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Date</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {userTransactions.map(tx => {
                        const typeInfo = getTypeInfo(tx);
                        return (
                            <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{tx.id}</td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${typeInfo.color}`}>{typeInfo.text}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800 dark:text-slate-300">
                                    {tx.type !== TransactionType.QUIZ_REWARD && tx.amount > 0 && `₹${tx.amount}`}
                                    {tx.coins > 0 && <span className="ml-1 font-semibold text-yellow-600 dark:text-yellow-400">({tx.coins} coins)</span>}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(tx.status)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(tx.date).toLocaleString()}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
      </Card>
       <Modal isOpen={isConfirmModalOpen} onClose={() => setIsConfirmModalOpen(false)} title={confirmation.title}>
            <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{confirmation.message}</p>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={() => setIsConfirmModalOpen(false)} className="px-4 py-2 bg-white dark:bg-slate-700 border rounded-md text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600">Cancel</button>
                    <button onClick={handleConfirmAction} className={`px-4 py-2 text-white rounded-md text-sm font-medium ${confirmation.action === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-primary-600 hover:bg-primary-700'}`}>Confirm</button>
                </div>
            </div>
        </Modal>
    </div>
  );
};

export default UserDetails;
