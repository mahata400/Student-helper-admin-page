
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import Card from './ui/Card';

const Leaderboard: React.FC = () => {
    const { users } = useMockData();
    const [activeTab, setActiveTab] = useState<'coins' | 'mcq'>('coins');

    const sortedByCoins = [...users].sort((a, b) => b.coinBalance - a.coinBalance);
    const sortedByMcq = [...users].sort((a, b) => b.correctAnswers - a.correctAnswers);

    const getRankColor = (rank: number) => {
        if (rank === 0) return 'text-yellow-400';
        if (rank === 1) return 'text-gray-400';
        if (rank === 2) return 'text-yellow-600';
        return 'text-gray-500';
    };

    const renderCoinLeaderboard = () => (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coin Balance</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {sortedByCoins.slice(0, 20).map((user, index) => (
                        <tr key={user.id}>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${getRankColor(index)}`}>
                                {index + 1}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                               <Link to={`/users/${user.id}`} className="text-primary-600 hover:text-primary-800 hover:underline">
                                    {user.name}
                                </Link>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-yellow-600">{user.coinBalance}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderMcqLeaderboard = () => (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Correct Answers</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quizzes Taken</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Accuracy</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {sortedByMcq.slice(0, 20).map((user, index) => (
                        <tr key={user.id}>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${getRankColor(index)}`}>
                                {index + 1}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                <Link to={`/users/${user.id}`} className="text-primary-600 hover:text-primary-800 hover:underline">
                                    {user.name}
                                </Link>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">{user.correctAnswers}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.quizzesTaken}</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {user.quizzesTaken > 0 ? `${((user.correctAnswers / user.quizzesTaken) * 100).toFixed(1)}%` : 'N/A'}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <Card>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Leaderboards</h2>
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('coins')} className={`${activeTab === 'coins' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        By Coin Balance
                    </button>
                    <button onClick={() => setActiveTab('mcq')} className={`${activeTab === 'mcq' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        By Correct Answers
                    </button>
                </nav>
            </div>
            <div className="mt-6">
                {activeTab === 'coins' ? renderCoinLeaderboard() : renderMcqLeaderboard()}
            </div>
        </Card>
    );
};

export default Leaderboard;
