
import React, { useState, useMemo } from 'react';
import Card from './ui/Card';
import Modal from './ui/Modal';
import { useMockData } from '../hooks/useMockData';
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, Transaction, TransactionStatus, TransactionType } from '../types';
import { SparklesIcon, UsersIcon, QuizIcon, TransactionsIcon } from './icons/IconComponents';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';


const StatCard: React.FC<{ icon: React.ReactNode, title: string, value: string | number, color: string }> = ({ icon, title, value, color }) => (
    <Card className="flex items-center p-4 transition-transform duration-200 hover:scale-105 hover:shadow-xl">
        <div className={`p-3 rounded-full ${color} text-white mr-4`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </Card>
);

const Dashboard: React.FC = () => {
    // AI Generation State
    const { users, quizzes, transactions, addQuiz } = useMockData();
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [aiTopic, setAiTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedQuiz, setGeneratedQuiz] = useState<Omit<QuizQuestion, 'id'> | null>(null);
    const [aiError, setAiError] = useState<string | null>(null);

    const stats = useMemo(() => {
        const pendingTransactions = transactions.filter(t => t.status === TransactionStatus.PENDING);
        
        const totalDeposits = transactions
            .filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.amount, 0);

        const totalPayouts = transactions
            .filter(t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.amount, 0);
            
        const netProfit = totalDeposits - totalPayouts;

        const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

        return {
            totalUsers: users.length,
            totalQuizzes: quizzes.length,
            pendingTx: pendingTransactions.length,
            totalDeposits: formatCurrency(totalDeposits),
            totalPayouts: formatCurrency(totalPayouts),
            netProfit: formatCurrency(netProfit),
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
    
    const userMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);
    const recentTransactions = transactions.slice(0, 5);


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


    return (
        <>
            <div className="space-y-8">
                <Card>
                    <div className="text-center p-8">
                        <h1 className="text-3xl font-bold text-gray-800">Welcome to the Admin Panel</h1>
                        <p className="mt-2 text-gray-600">
                            Use the sidebar to navigate or quickly generate a new Q&A with AI.
                        </p>
                        <div className="mt-6">
                            <button 
                                onClick={handleOpenAiModal} 
                                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 flex items-center space-x-2 transition-colors mx-auto"
                            >
                                <SparklesIcon />
                                <span>Generate Q&A with AI</span>
                            </button>
                        </div>
                    </div>
                </Card>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link to="/users">
                        <StatCard icon={<UsersIcon />} title="Total Users" value={stats.totalUsers} color="bg-blue-500" />
                    </Link>
                    <Link to="/quizzes">
                        <StatCard icon={<QuizIcon />} title="Quizzes Available" value={stats.totalQuizzes} color="bg-orange-500" />
                    </Link>
                    <Link to="/transactions">
                        <StatCard icon={<TransactionsIcon />} title="Pending Transactions" value={stats.pendingTx} color="bg-yellow-500" />
                    </Link>
                    <Link to="/calculator">
                        <StatCard icon={<TransactionsIcon />} title="Total UPI Received" value={stats.totalDeposits} color="bg-green-500" />
                    </Link>
                    <Link to="/calculator">
                        <StatCard icon={<TransactionsIcon />} title="Total Payouts Given" value={stats.totalPayouts} color="bg-red-500" />
                    </Link>
                    <Link to="/calculator">
                        <StatCard icon={<TransactionsIcon />} title="Net Profit" value={stats.netProfit} color="bg-indigo-500" />
                    </Link>
                </div>

                {/* Charts and Tables */}
                <Card>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                             <h3 className="text-lg font-semibold text-gray-700 mb-4">New User Sign-ups (Last 6 Months)</h3>
                             <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <BarChart data={userChartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="users" fill="#3b82f6" />
                                    </BarChart>
                                </ResponsiveContainer>
                             </div>
                        </div>
                        <div className="lg:col-span-1">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-700">Recent Transactions</h3>
                                <Link to="/transactions" className="text-sm font-medium text-primary-600 hover:underline">View all</Link>
                            </div>
                            <ul className="divide-y divide-gray-200">
                                {recentTransactions.map(tx => {
                                    const user = userMap.get(tx.userId);
                                    return (
                                        <li key={tx.id} className="py-3">
                                            <p className="text-sm font-medium text-gray-800">{user?.name || 'Unknown User'}</p>
                                            <p className="text-sm text-gray-500">
                                                {tx.type} -{' '}
                                                {tx.type === TransactionType.QUIZ_REWARD
                                                    ? `${tx.coins} coins`
                                                    : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tx.amount)}
                                            </p>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>
                </Card>
            </div>

            {/* AI Generation Modal */}
            <Modal isOpen={isAiModalOpen} onClose={handleCloseAiModal} title="Generate Quiz with AI">
                <div className="space-y-4">
                    {!generatedQuiz && (
                        <div>
                            <label htmlFor="aiTopic" className="block text-sm font-medium text-gray-700">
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
                                    className="flex-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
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
                        <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Question:</p>
                                <p className="font-semibold text-gray-800">{generatedQuiz.question}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Options:</p>
                                <ul className="list-disc list-inside space-y-1 mt-1">
                                    {generatedQuiz.options.map((opt, i) => (
                                        <li key={i} className={`text-gray-700 ${opt === generatedQuiz.correctAnswer ? 'font-bold text-green-600' : ''}`}>
                                            {opt} {opt === generatedQuiz.correctAnswer && '(Correct)'}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="pt-4 flex justify-end space-x-3">
                                <button onClick={handleGenerateQuiz} disabled={isGenerating} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100">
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
        </>
    );
};

export default Dashboard;
