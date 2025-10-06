import React, { useState, useMemo } from 'react';
import Card from './ui/Card';
import Modal from './ui/Modal';
import { useMockData } from '../hooks/useMockData';
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, Transaction, TransactionStatus, TransactionType } from '../types';
import { SparklesIcon, UsersIcon, QuizIcon, TransactionsIcon, CashIcon, CoinIcon, PhoneIcon, CheckCircleIcon, TrophyIcon, ArrowDownCircleIcon, ArrowUpCircleIcon, PlusIcon, LeaderboardIcon } from './icons/IconComponents';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';


const StatCard: React.FC<{ icon: React.ReactNode, title: string, value: string | number, color: string, gradient: string }> = ({ icon, title, value, color, gradient }) => (
    <Card className="flex items-center p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl h-full">
        <div className={`p-3 rounded-lg ${gradient} text-white mr-4 shadow-md`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
        </div>
    </Card>
);

const UserStat: React.FC<{icon: React.ReactNode, label: string, value: string | number}> = ({icon, label, value}) => (
    <div className="flex items-center space-x-2 bg-white/50 dark:bg-slate-900/30 p-2 rounded-md">
        <div className="text-primary-500 dark:text-primary-400">
            {icon}
        </div>
        <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">{value}</p>
        </div>
    </div>
);


const Dashboard: React.FC = () => {
    const { users, quizzes, transactions, addQuiz, addUser } = useMockData();
    const { theme } = useTheme();
    
    // AI Modal State
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [aiTopic, setAiTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedQuiz, setGeneratedQuiz] = useState<Omit<QuizQuestion, 'id'> | null>(null);
    const [aiError, setAiError] = useState<string | null>(null);

    // Add User Modal State
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [newUserName, setNewUserName] = useState('');
    const [newUserMobile, setNewUserMobile] = useState('');
    const [addUserError, setAddUserError] = useState<string | null>(null);

    const stats = useMemo(() => {
        const pendingDeposits = transactions.filter(
            t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.PENDING
        );
        const pendingPayouts = transactions.filter(
            t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.PENDING
        );
        
        const totalDeposits = transactions
            .filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.amount, 0);

        const totalPayouts = transactions
            .filter(t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.amount, 0);

        const netProfit = totalDeposits - totalPayouts;

        const totalCoinsSold = transactions
            .filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.coins, 0);
        
        const totalCoinsRedeemed = transactions
            .filter(t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.coins, 0);

        const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

        return {
            totalUsers: users.length,
            totalQuizzes: quizzes.length,
            pendingDeposits: pendingDeposits.length,
            pendingPayouts: pendingPayouts.length,
            totalDeposits: formatCurrency(totalDeposits),
            totalPayouts: formatCurrency(totalPayouts),
            netProfit: formatCurrency(netProfit),
            totalCoinsSold: totalCoinsSold.toLocaleString('en-IN'),
            totalCoinsRedeemed: totalCoinsRedeemed.toLocaleString('en-IN'),
        };
    }, [users, quizzes, transactions]);

     const userChartData = useMemo(() => {
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyData: { [key: string]: { name: string, users: number } } = {};

        const today = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            monthlyData[key] = { name: `${monthNames[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`, users: 0 };
        }

        users.forEach(user => {
            const joinedDate = new Date(user.joinedDate);
            const key = `${joinedDate.getFullYear()}-${joinedDate.getMonth()}`;
            if (monthlyData[key]) {
                monthlyData[key].users++;
            }
        });

        return Object.values(monthlyData);
    }, [users]);
    
    const financialChartData = useMemo(() => {
        const data: { name: string, deposit: number, withdraw: number, profit: number }[] = [];
        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dayName = daysOfWeek[date.getDay()];

            const dailyDeposits = transactions
                .filter(tx => {
                    if (tx.type !== TransactionType.DEPOSIT || tx.status !== TransactionStatus.APPROVED) return false;
                    const txDate = new Date(tx.date);
                    txDate.setHours(0, 0, 0, 0);
                    return txDate.getTime() === date.getTime();
                })
                .reduce((sum, tx) => sum + tx.amount, 0);

            const dailyWithdrawals = transactions
                .filter(tx => {
                    if (tx.type !== TransactionType.WITHDRAWAL || tx.status !== TransactionStatus.APPROVED) return false;
                    const txDate = new Date(tx.date);
                    txDate.setHours(0, 0, 0, 0);
                    return txDate.getTime() === date.getTime();
                })
                .reduce((sum, tx) => sum + tx.amount, 0);

            data.push({
                name: dayName,
                deposit: dailyDeposits,
                withdraw: dailyWithdrawals,
                profit: dailyDeposits - dailyWithdrawals,
            });
        }
        return data;
    }, [transactions]);


    const userMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);
    const recentTransactions = transactions.slice(0, 5);

    const detailedUsers = useMemo(() => {
        return users.map(user => {
            const userTransactions = transactions.filter(tx => tx.userId === user.id && tx.status === TransactionStatus.APPROVED);

            const totalDeposit = userTransactions
                .filter(tx => tx.type === TransactionType.DEPOSIT)
                .reduce((sum, tx) => sum + tx.amount, 0);

            const totalWithdrawal = userTransactions
                .filter(tx => tx.type === TransactionType.WITHDRAWAL)
                .reduce((sum, tx) => sum + tx.amount, 0);
            
            const totalEarnedCoins = userTransactions
                .filter(tx => tx.type === TransactionType.QUIZ_REWARD)
                .reduce((sum, tx) => sum + tx.coins, 0);

            return {
                ...user,
                totalDeposit,
                totalWithdrawal,
                totalEarnedCoins
            };
        }).sort((a,b) => new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime());
    }, [users, transactions]);


    // AI Modal Handlers
    const handleOpenAiModal = () => {
        setAiTopic('');
        setGeneratedQuiz(null);
        setAiError(null);
        setIsGenerating(false);
        setIsAiModalOpen(true);
    };

    const handleCloseAiModal = () => setIsAiModalOpen(false);

    const handleGenerateQuiz = async () => {
        if (!aiTopic.trim()) {
            setAiError('Please enter a topic.');
            return;
        }
        setIsGenerating(true);
        setAiError(null);
        setGeneratedQuiz(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Generate a challenging multiple-choice quiz question suitable for 12th-grade and college-level students on the topic: "${aiTopic}".
The question should require critical thinking.
Provide exactly 4 options, where the incorrect options are plausible distractors to increase the difficulty.
One of the options must be the correct answer.
The 'subject' of the question should be the topic provided.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            question: { type: Type.STRING },
                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                            correctAnswer: { type: Type.STRING },
                            subject: { type: Type.STRING },
                        },
                        required: ["question", "options", "correctAnswer", "subject"],
                    },
                },
            });

            const jsonString = response.text.trim();
            const parsed = JSON.parse(jsonString) as Omit<QuizQuestion, 'id'>;

            if (parsed.options.length !== 4 || !parsed.options.includes(parsed.correctAnswer)) {
                throw new Error("AI generated an invalid question structure. Please try again.");
            }

            setGeneratedQuiz(parsed);
        } catch (e) {
            console.error(e);
            setAiError('Failed to generate question. The model might be busy or the topic is invalid. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAddGeneratedQuiz = () => {
        if (generatedQuiz) {
            addQuiz(generatedQuiz);
            handleCloseAiModal();
        }
    };

    // Add User Modal Handlers
    const handleOpenAddUserModal = () => {
        setNewUserName('');
        setNewUserMobile('');
        setAddUserError(null);
        setIsAddUserModalOpen(true);
    };

    const handleCloseAddUserModal = () => setIsAddUserModalOpen(false);

    const handleAddUser = () => {
        if (!newUserName.trim() || !newUserMobile.trim()) {
            setAddUserError('Name and mobile number are required.');
            return;
        }
        addUser(newUserName, newUserMobile);
        handleCloseAddUserModal();
    };


    return (
        <>
            <div className="space-y-8">
                <div className="relative text-center p-8 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white overflow-hidden shadow-lg">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="relative z-10">
                        <h1 className="text-3xl font-bold">Welcome to the Admin Panel</h1>
                        <p className="mt-2 text-primary-200">
                            Manage your application with ease or generate new content instantly.
                        </p>
                        <div className="mt-6 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                            <button 
                                onClick={handleOpenAiModal} 
                                className="bg-white text-primary-600 px-6 py-3 rounded-lg hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white focus:ring-offset-primary-600 flex items-center space-x-2 transition-all duration-300 transform hover:scale-105 font-semibold w-full sm:w-auto justify-center"
                            >
                                <SparklesIcon />
                                <span>Generate Q&A with AI</span>
                            </button>
                             <Link
                                to="/leaderboard"
                                className="bg-slate-900/20 backdrop-blur-sm text-white px-6 py-3 rounded-lg hover:bg-slate-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white focus:ring-offset-primary-600 flex items-center space-x-2 transition-all duration-300 transform hover:scale-105 font-semibold border border-white/20 w-full sm:w-auto justify-center"
                            >
                                <LeaderboardIcon />
                                <span>View Leaderboard</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Row 1: Core Financials */}
                    <StatCard icon={<CashIcon />} title="Total Deposit (UPI)" value={stats.totalDeposits} color="text-green-600 dark:text-green-400" gradient="bg-gradient-to-br from-green-400 to-green-500"/>
                    <StatCard icon={<CashIcon />} title="Total Withdraw" value={stats.totalPayouts} color="text-red-600 dark:text-red-400" gradient="bg-gradient-to-br from-red-400 to-red-500"/>
                    <StatCard icon={<CashIcon />} title="Net Profit" value={stats.netProfit} color="text-indigo-600 dark:text-indigo-400" gradient="bg-gradient-to-br from-indigo-400 to-indigo-500"/>
                    
                    {/* Row 2: Coin Economy & Pending Actions */}
                    <StatCard icon={<CoinIcon />} title="Total Coins Sold" value={stats.totalCoinsSold} color="text-cyan-800 dark:text-cyan-200" gradient="bg-gradient-to-br from-cyan-400 to-cyan-500"/>
                    <StatCard icon={<CoinIcon />} title="Total Coins Redeemed" value={stats.totalCoinsRedeemed} color="text-pink-800 dark:text-pink-200" gradient="bg-gradient-to-br from-pink-400 to-pink-500"/>
                    <Link to="/transactions">
                        <StatCard icon={<TransactionsIcon />} title="Pending Payouts" value={stats.pendingPayouts} color="text-slate-800 dark:text-slate-200" gradient="bg-gradient-to-br from-purple-400 to-purple-500"/>
                    </Link>
                    
                    {/* Row 3: General Stats & Pending Actions */}
                    <Link to="/users">
                        <StatCard icon={<UsersIcon />} title="Total Users" value={stats.totalUsers} color="text-slate-800 dark:text-slate-200" gradient="bg-gradient-to-br from-blue-400 to-blue-500"/>
                    </Link>
                    <Link to="/quizzes">
                        <StatCard icon={<QuizIcon />} title="Quizzes Available" value={stats.totalQuizzes} color="text-slate-800 dark:text-slate-200" gradient="bg-gradient-to-br from-orange-400 to-orange-500"/>
                    </Link>
                    <Link to="/transactions">
                        <StatCard icon={<TransactionsIcon />} title="Pending Deposits" value={stats.pendingDeposits} color="text-slate-800 dark:text-slate-200" gradient="bg-gradient-to-br from-yellow-400 to-yellow-500"/>
                    </Link>
                </div>


                {/* Charts and Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2">
                         <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">New User Sign-ups (Last 6 Months)</h3>
                         <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={userChartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                                    <XAxis dataKey="name" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} />
                                    <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} />
                                    <Tooltip
                                        contentStyle={{ 
                                            backgroundColor: theme === 'dark' ? '#0f172a' : '#FFFFFF',
                                            borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                                            borderRadius: '0.75rem'
                                        }}
                                        labelStyle={{ color: theme === 'dark' ? '#f1f5f9' : '#0f172a' }}
                                    />
                                    <Legend wrapperStyle={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }} />
                                    <Bar dataKey="users" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                         </div>
                    </Card>
                    <Card className="lg:col-span-1">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">Recent Transactions</h3>
                            <Link to="/transactions" className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400">View all</Link>
                        </div>
                        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                            {recentTransactions.map(tx => {
                                const user = userMap.get(tx.userId);
                                return (
                                    <li key={tx.id} className="py-3">
                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{user?.name || 'Unknown User'}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            {tx.type} -{' '}
                                            {tx.type === TransactionType.QUIZ_REWARD
                                                ? `${tx.coins} coins`
                                                : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tx.amount)}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                </div>

                {/* New Financial Chart */}
                <Card>
                    <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">Financial Overview (Last 7 Days)</h3>
                    <div style={{ width: '100%', height: 350 }}>
                        <ResponsiveContainer>
                            <LineChart data={financialChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                                <XAxis dataKey="name" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} />
                                <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} />
                                <Tooltip
                                    contentStyle={{ 
                                        backgroundColor: theme === 'dark' ? '#0f172a' : '#FFFFFF',
                                        borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                                        borderRadius: '0.75rem'
                                    }}
                                    labelStyle={{ color: theme === 'dark' ? '#f1f5f9' : '#0f172a' }}
                                    formatter={(value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)}
                                />
                                <Legend wrapperStyle={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }} />
                                <Line type="monotone" dataKey="deposit" name="Deposit (UPI)" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="withdraw" name="Withdraw" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="profit" name="Profit" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* User Info Section */}
                <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">User Overview</h2>
                        <button
                            onClick={handleOpenAddUserModal}
                            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-sm transition-colors duration-200 flex items-center space-x-2"
                        >
                            <PlusIcon />
                            <span>Add User</span>
                        </button>
                    </div>
                    <div className="max-h-[600px] overflow-y-auto space-y-4 pr-2">
                        {detailedUsers.map(user => (
                            <div key={user.id} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700/50 transition-shadow hover:shadow-md">
                                <div className="flex items-center space-x-4 mb-4">
                                    <img src={`https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} className="w-12 h-12 rounded-full"/>
                                    <div>
                                        <Link to={`/users/${user.id}`} className="font-bold text-lg text-primary-600 dark:text-primary-400 hover:underline">{user.name}</Link>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2"><PhoneIcon />{user.mobile}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    <UserStat icon={<CoinIcon />} label="Coins Owned" value={user.coinBalance.toLocaleString('en-IN')} />
                                    <UserStat icon={<ArrowDownCircleIcon />} label="Total Deposit" value={`₹${user.totalDeposit.toLocaleString('en-IN')}`} />
                                    <UserStat icon={<ArrowUpCircleIcon />} label="Withdraw Done" value={`₹${user.totalWithdrawal.toLocaleString('en-IN')}`} />
                                    <UserStat icon={<QuizIcon />} label="MCQ Played" value={user.quizzesTaken} />
                                    <UserStat icon={<CheckCircleIcon />} label="Correct Answers" value={user.correctAnswers} />
                                    <UserStat icon={<TrophyIcon />} label="Total Earned (Coins)" value={user.totalEarnedCoins.toLocaleString('en-IN')} />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

            </div>

            {/* AI Generation Modal */}
            <Modal isOpen={isAiModalOpen} onClose={handleCloseAiModal} title="Generate Quiz with AI">
                <div className="space-y-4">
                    {!generatedQuiz && (
                        <div>
                            <label htmlFor="aiTopic" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Enter a topic
                            </label>
                            <div className="mt-1 flex space-x-2">
                                <input
                                    type="text"
                                    id="aiTopic"
                                    value={aiTopic}
                                    onChange={(e) => setAiTopic(e.target.value)}
                                    placeholder="e.g., The Laws of Thermodynamics"
                                    disabled={isGenerating}
                                    className="flex-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 disabled:bg-slate-100 dark:bg-slate-700 dark:border-slate-600 dark:text-white dark:disabled:bg-slate-600"
                                />
                                <button
                                    onClick={handleGenerateQuiz}
                                    disabled={isGenerating}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300 flex items-center justify-center min-w-[120px]"
                                >
                                    {isGenerating ? (
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        'Generate'
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {aiError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{aiError}</p>}
                    
                    {generatedQuiz && (
                        <div className="space-y-4 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Question:</p>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">{generatedQuiz.question}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Options:</p>
                                <ul className="list-disc list-inside space-y-1 mt-1">
                                    {generatedQuiz.options.map((opt, i) => (
                                        <li key={i} className={`text-slate-700 dark:text-slate-300 ${opt === generatedQuiz.correctAnswer ? 'font-bold text-green-600 dark:text-green-400' : ''}`}>
                                            {opt} {opt === generatedQuiz.correctAnswer && '(Correct)'}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="pt-4 flex justify-end space-x-3">
                                <button onClick={handleGenerateQuiz} disabled={isGenerating} className="bg-white dark:bg-slate-700 py-2 px-4 border border-slate-300 dark:border-slate-500 rounded-md shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 disabled:bg-slate-100">
                                {isGenerating ? 'Generating...' : 'Generate Another'}
                                </button>
                                <button onClick={handleAddGeneratedQuiz} className="bg-green-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-green-700">
                                    Add to Quizzes
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

             {/* Add User Modal */}
            <Modal isOpen={isAddUserModalOpen} onClose={handleCloseAddUserModal} title="Add New User">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="newUserName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Full Name
                        </label>
                        <input
                            type="text"
                            id="newUserName"
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            placeholder="e.g., John Doe"
                            className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        />
                    </div>
                    <div>
                        <label htmlFor="newUserMobile" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Mobile Number
                        </label>
                        <input
                            type="tel"
                            id="newUserMobile"
                            value={newUserMobile}
                            onChange={(e) => setNewUserMobile(e.target.value)}
                            placeholder="e.g., +8801700000000"
                            className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        />
                    </div>
                    {addUserError && <p className="text-sm text-red-600">{addUserError}</p>}
                    <div className="pt-4 flex justify-end space-x-3">
                         <button onClick={handleCloseAddUserModal} className="bg-white dark:bg-slate-700 py-2 px-4 border border-slate-300 dark:border-slate-500 rounded-md shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600">
                            Cancel
                        </button>
                        <button onClick={handleAddUser} className="bg-primary-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-primary-700">
                            Save User
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default Dashboard;