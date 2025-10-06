
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import { Transaction, TransactionStatus, TransactionType } from '../types';
import Card from './ui/Card';

const UserDetails: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { users, transactions } = useMockData();

  const user = users.find(u => u.id === userId);
  const userTransactions = transactions
    .filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!user) {
    return (
      <Card>
        <h2 className="text-xl font-semibold text-center text-gray-700">User not found</h2>
        <div className="mt-6 text-center">
            <Link to="/users" className="text-primary-600 hover:underline">
            &larr; Back to User Management
            </Link>
        </div>
      </Card>
    );
  }

  const getStatusBadge = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.APPROVED:
        return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Approved</span>;
      case TransactionStatus.PENDING:
        return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending</span>;
      case TransactionStatus.REJECTED:
        return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Rejected</span>;
      default:
        return null;
    }
  };
  
  const getTypeInfo = (tx: Transaction) => {
    switch (tx.type) {
        case TransactionType.DEPOSIT:
            return { text: 'Deposit', color: 'text-blue-600' };
        case TransactionType.WITHDRAWAL:
            return { text: 'Withdrawal', color: 'text-red-600' };
        case TransactionType.QUIZ_REWARD:
            return { text: 'Quiz Reward', color: 'text-green-600' };
        default:
            return { text: tx.type, color: 'text-gray-500' };
    }
  };


  return (
    <div className="space-y-6">
       <div className="flex justify-start">
            <Link to="/users" className="flex items-center text-sm font-medium text-gray-600 hover:text-primary-600">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                Back to User List
            </Link>
       </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
            <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-700">User Information</h3>
            <div className="space-y-3 text-sm">
                <p><strong className="text-gray-600 w-24 inline-block">Name:</strong> {user.name}</p>
                <p><strong className="text-gray-600 w-24 inline-block">User ID:</strong> {user.id}</p>
                <p><strong className="text-gray-600 w-24 inline-block">Mobile:</strong> {user.mobile}</p>
                <p><strong className="text-gray-600 w-24 inline-block">Joined:</strong> {new Date(user.joinedDate).toLocaleDateString()}</p>
            </div>
        </Card>
        <Card className="lg:col-span-2">
             <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-700">Statistics</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                    <p className="text-2xl font-bold text-yellow-600">{user.coinBalance}</p>
                    <p className="text-sm font-medium text-gray-500">Coin Balance</p>
                </div>
                 <div>
                    <p className="text-2xl font-bold text-primary-600">{user.quizzesTaken}</p>
                    <p className="text-sm font-medium text-gray-500">Quizzes Taken</p>
                </div>
                 <div>
                    <p className="text-2xl font-bold text-green-600">{user.correctAnswers}</p>
                    <p className="text-sm font-medium text-gray-500">Correct Answers</p>
                </div>
             </div>
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Transaction History</h3>
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
                 <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transaction ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coins</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount (INR)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {userTransactions.map(tx => {
                        const typeInfo = getTypeInfo(tx);
                        return (
                            <tr key={tx.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tx.id}</td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${typeInfo.color}`}>{typeInfo.text}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-yellow-600">{tx.coins || '--'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tx.amount > 0 ? `₹${tx.amount}`: '--'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(tx.status)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(tx.date).toLocaleString()}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
      </Card>
    </div>
  );
};

export default UserDetails;
