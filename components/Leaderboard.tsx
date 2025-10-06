import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import Card from './ui/Card';

const Leaderboard: React.FC = () => {
    const { users } = useMockData();
    const [activeTab, setActiveTab] = useState<'coins' | 'mcq'>('coins');

    const sortedByCoins = [...users].sort((a, b) => b.coinBalance - a.coinBalance);
    const sortedByMcq = [...users].sort((a, b) => b.correctAnswers - a.correctAnswers);

    const getRankIndicator = (rank: number) => {
        if (rank === 0) return <span className="font-bold text-yellow-400">1st</span>;
        if (rank === 1) return <span className="font-bold text-slate-400 dark:text-slate-300">2nd</span>;
        if (rank === 2) return <span className="font-bold text-yellow-600 dark:text-yellow-500">3rd</span>;
        return <span className="font-normal text-slate-500 dark:text-slate-400">{rank + 1}</span>;
    };

    const renderCoinLeaderboard = () => (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white dark:bg-slate-900">
                <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Rank</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Coin Balance</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {sortedByCoins.slice(0, 20).map((user, index) => (
                        <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors duration-200">
                            <td className={`px-6 py-4 whitespace-nowrap text-sm`}>
                                {getRankIndicator(index)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200 font-medium">
                               <Link to={`/users/${user.id}`} className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 hover:underline">
                                    {user.name}
                                </Link>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-yellow-600 dark:text-yellow-400">{user.coinBalance}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderMcqLeaderboard = () => (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white dark:bg-slate-900">
                <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Rank</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Correct Answers</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Quizzes Taken</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Accuracy</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {sortedByMcq.slice(0, 20).map((user, index) => (
                        <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors duration-200">
                            <td className={`px-6 py-4 whitespace-nowrap text-sm`}>
                                {getRankIndicator(index)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200 font-medium">
                                <Link to={`/users/${user.id}`} className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 hover:underline">
                                    {user.name}
                                </Link>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600 dark:text-green-400">{user.correctAnswers}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{user.quizzesTaken}</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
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
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Leaderboards</h2>
            <div className="border-b border-slate-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('coins')} className={`${activeTab === 'coins' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-600'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        By Coin Balance
                    </button>
                    <button onClick={() => setActiveTab('mcq')} className={`${activeTab === 'mcq' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-600'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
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