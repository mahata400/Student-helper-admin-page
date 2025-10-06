import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, QuizQuestion, Transaction, TransactionStatus, TransactionType, UserStatus, AppOfTheDay, Notification, NotificationType } from '../types';

// MOCK DATA GENERATION
const generateUsers = (count: number): User[] => {
  const statuses = [UserStatus.ONLINE, UserStatus.OFFLINE, UserStatus.IN_QUIZ];
  return Array.from({ length: count }, (_, i) => {
    const quizzesTaken = Math.floor(Math.random() * 200);
    const correctAnswers = Math.floor(Math.random() * quizzesTaken * 0.9 + quizzesTaken * 0.1);
    return {
      id: `u${i + 1}`,
      name: `Student ${i + 1}`,
      mobile: `+88017000000${i.toString().padStart(2, '0')}`,
      coinBalance: Math.floor(Math.random() * 1000),
      joinedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      correctAnswers,
      quizzesTaken,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      isBanned: Math.random() > 0.95, // ~5% of users are banned
    };
  });
};

const generateQuizzes = (count: number): QuizQuestion[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `q${i + 1}`,
    question: `What is the capital of imaginary country #${i + 1}?`,
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctAnswer: 'Option A',
    subject: ['Math', 'Science', 'History'][i % 3],
  }));
};

const generateTransactions = (users: User[]): Transaction[] => {
  const transactions: Transaction[] = [];
  const statuses = [TransactionStatus.APPROVED, TransactionStatus.REJECTED, TransactionStatus.PENDING];

  users.forEach(user => {
    for (let i = 0; i < 5; i++) {
        const randomType = Math.random();
        const status = statuses[Math.floor(Math.random() * (randomType > 0.8 ? 3 : 2))];

        if (randomType < 0.4) {
             transactions.push({
                id: `thd${user.id}-${i}`,
                userId: user.id,
                type: TransactionType.DEPOSIT,
                amount: [10, 20, 50, 100][Math.floor(Math.random() * 4)],
                coins: [60, 130, 350, 750][Math.floor(Math.random() * 4)],
                status,
                date: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
                screenshotUrl: 'https://picsum.photos/300/400',
            });
        } else if (randomType < 0.7) {
            transactions.push({
                id: `thw${user.id}-${i}`,
                userId: user.id,
                type: TransactionType.WITHDRAWAL,
                amount: [20, 30, 50][Math.floor(Math.random() * 3)],
                coins: [200, 300, 500][Math.floor(Math.random() * 3)],
                status,
                date: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
            });
        } else {
             transactions.push({
                id: `thq${user.id}-${i}`,
                userId: user.id,
                type: TransactionType.QUIZ_REWARD,
                amount: 0,
                coins: [10, 20, 5][Math.floor(Math.random() * 3)],
                status: TransactionStatus.APPROVED,
                date: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
            });
        }
    }

    if (Math.random() > 0.5) {
      transactions.push({
        id: `td${user.id}`,
        userId: user.id,
        type: TransactionType.DEPOSIT,
        amount: [10, 20, 50, 100][Math.floor(Math.random() * 4)],
        coins: 0,
        status: TransactionStatus.PENDING,
        date: new Date().toISOString(),
        screenshotUrl: 'https://picsum.photos/300/400',
      });
    }
  });
  return transactions;
};


interface DataContextType {
  users: User[];
  quizzes: QuizQuestion[];
  transactions: Transaction[];
  notifications: Notification[];
  settings: { quizTimer: number };
  notice: { message: string; lastUpdated: string; };
  appStatus: { maintenanceMode: boolean; serverOnline: boolean; };
  appOfTheDay: AppOfTheDay | null;
  updateUserCoins: (userId: string, newBalance: number) => void;
  updateTransactionStatus: (transactionId: string, status: TransactionStatus) => void;
  addQuiz: (quiz: Omit<QuizQuestion, 'id'>) => void;
  updateQuiz: (quiz: QuizQuestion) => void;
  deleteQuiz: (quizId: string) => void;
  addUser: (name: string, mobile: string) => void;
  banUser: (userId: string, shouldBeBanned: boolean) => void;
  deleteUser: (userId: string) => void;
  updateSettings: (newSettings: { quizTimer: number }) => void;
  updateNotice: (newMessage: string) => void;
  updateAppStatus: (newStatus: Partial<{ maintenanceMode: boolean; serverOnline: boolean; }>) => void;
  updateAppOfTheDay: (app: AppOfTheDay) => void;
  markNotificationsAsRead: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const initialUsers = generateUsers(25);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>(generateQuizzes(50));
  const [transactions, setTransactions] = useState<Transaction[]>(generateTransactions(initialUsers));
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState({ quizTimer: 30 });
  const [notice, setNotice] = useState({ message: 'Welcome! Best of luck with your quizzes.', lastUpdated: new Date().toISOString() });
  const [appStatus, setAppStatus] = useState({ maintenanceMode: false, serverOnline: true });
  const [appOfTheDay, setAppOfTheDay] = useState<AppOfTheDay | null>(null);
  
  const DEPOSIT_RATES: { [key: number]: number } = { 10: 60, 20: 130, 50: 350, 100: 750 };

  // Simulate real-time events
  useEffect(() => {
    const statusInterval = setInterval(() => {
      setUsers(prevUsers => {
        const newUsers = [...prevUsers];
        const usersToUpdate = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < usersToUpdate; i++) {
          const userIndex = Math.floor(Math.random() * newUsers.length);
          const currentUser = newUsers[userIndex];
          if (currentUser.isBanned) continue; // Banned users don't change status
          
          const statuses = [UserStatus.ONLINE, UserStatus.OFFLINE, UserStatus.IN_QUIZ];
          const nextStatuses = statuses.filter(s => s !== currentUser.status);
          const newStatus = nextStatuses[Math.floor(Math.random() * nextStatuses.length)];

          newUsers[userIndex] = { ...currentUser, status: newStatus };
        }
        return newUsers;
      });
    }, 5000);

    const notificationInterval = setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance of a new notification
            const randomUser = users[Math.floor(Math.random() * users.length)];
            const newNotif: Notification = {
                id: `notif-${Date.now()}`,
                type: NotificationType.NEW_USER,
                message: `${randomUser.name} has just registered.`,
                isRead: false,
                timestamp: new Date().toISOString(),
                linkTo: `/users/${randomUser.id}`,
            };
            setNotifications(prev => [newNotif, ...prev]);
        }
    }, 15000); // Check every 15 seconds

    return () => {
        clearInterval(statusInterval);
        clearInterval(notificationInterval);
    };
  }, [users]);

  const updateUserCoins = useCallback((userId: string, newBalance: number) => {
    setUsers(prevUsers => prevUsers.map(u => u.id === userId ? { ...u, coinBalance: newBalance } : u));
  }, []);

  const updateTransactionStatus = useCallback((transactionId: string, newStatus: TransactionStatus) => {
    setTransactions(prev => {
        const updatedTransactions = [...prev];
        const txIndex = updatedTransactions.findIndex(t => t.id === transactionId);
        if (txIndex === -1) return prev;

        const tx = { ...updatedTransactions[txIndex], status: newStatus };
        updatedTransactions[txIndex] = tx;

        if (newStatus === TransactionStatus.APPROVED) {
            setUsers(prevUsers => {
                const newUsers = [...prevUsers];
                const userIndex = newUsers.findIndex(u => u.id === tx.userId);
                if (userIndex === -1) return prevUsers;
                
                const user = { ...newUsers[userIndex] };

                if (tx.type === TransactionType.DEPOSIT) {
                    const coinsToAdd = DEPOSIT_RATES[tx.amount] || 0;
                    user.coinBalance += coinsToAdd;
                    tx.coins = coinsToAdd;
                } else if (tx.type === TransactionType.WITHDRAWAL) {
                    user.coinBalance -= tx.coins;
                }

                newUsers[userIndex] = user;
                return newUsers;
            });
        }
        
        return updatedTransactions;
    });
  }, []);

  const addQuiz = useCallback((quiz: Omit<QuizQuestion, 'id'>) => {
    const newQuiz: QuizQuestion = { ...quiz, id: `q${Date.now()}` };
    setQuizzes(prev => [newQuiz, ...prev]);
  }, []);

  const updateQuiz = useCallback((updatedQuiz: QuizQuestion) => {
    setQuizzes(prev => prev.map(q => q.id === updatedQuiz.id ? updatedQuiz : q));
  }, []);

  const deleteQuiz = useCallback((quizId: string) => {
    setQuizzes(prev => prev.filter(q => q.id !== quizId));
  }, []);

  const addUser = useCallback((name: string, mobile: string) => {
    const newUser: User = {
      id: `u${Date.now()}`,
      name,
      mobile,
      coinBalance: 0,
      joinedDate: new Date().toISOString().split('T')[0],
      correctAnswers: 0,
      quizzesTaken: 0,
      status: UserStatus.OFFLINE,
      isBanned: false,
    };
    setUsers(prev => [newUser, ...prev]);
  }, []);
  
  const banUser = useCallback((userId: string, shouldBeBanned: boolean) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: shouldBeBanned, status: UserStatus.OFFLINE } : u));
  }, []);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    setTransactions(prev => prev.filter(t => t.userId !== userId));
  }, []);

  const updateSettings = useCallback((newSettings: { quizTimer: number }) => {
    setSettings(newSettings);
  }, []);

  const updateNotice = useCallback((newMessage: string) => {
    setNotice({ message: newMessage, lastUpdated: new Date().toISOString() });
  }, []);

  const updateAppStatus = useCallback((newStatus: Partial<{ maintenanceMode: boolean; serverOnline: boolean; }>) => {
    setAppStatus(prev => ({ ...prev, ...newStatus }));
  }, []);
  
  const updateAppOfTheDay = useCallback((newApp: AppOfTheDay) => {
    setAppOfTheDay(newApp);
  }, []);

  const markNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  }, []);

  return (
    <DataContext.Provider value={{ 
        users, quizzes, transactions, notifications, settings, notice, appStatus, appOfTheDay,
        updateUserCoins, updateTransactionStatus, addQuiz, updateQuiz, deleteQuiz, addUser,
        banUser, deleteUser, updateSettings, updateNotice, updateAppStatus, updateAppOfTheDay,
        markNotificationsAsRead
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useMockData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useMockData must be used within a DataProvider');
  }
  return context;
};
