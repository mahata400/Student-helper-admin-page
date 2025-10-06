import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import { DataProvider } from './hooks/useMockData';
import AppManagement from './components/AppManagement';
import Login from './components/Login';
import UserManagement from './components/UserManagement';
import QuizManagement from './components/QuizManagement';
import TransactionManagement from './components/TransactionManagement';
import Leaderboard from './components/Leaderboard';
import UserDetails from './components/UserDetails';
import Calculator from './components/Calculator';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const location = useLocation();

  const handleLogin = (mobile: string, pass: string) => {
    // Mock authentication: In a real app, this would be an API call.
    // Use placeholder credentials for this demo.
    if (mobile === '9749328599' && pass === 'Kartik@2008') {
      setIsAuthenticated(true);
      setLoginError(null);
    } else {
      setLoginError('Invalid credentials. Please try again.');
      setTimeout(() => setLoginError(null), 3000); // Clear error after 3 seconds
    }
  };
  
  const handleLogout = () => {
    setIsAuthenticated(false);
  };


  const getTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/users/')) return 'User Profile';
    
    switch(path) {
      case '/': return 'Dashboard';
      case '/users': return 'User Management';
      case '/quizzes': return 'Quiz Management';
      case '/transactions': return 'Transaction Management';
      case '/leaderboard': return 'Leaderboard';
      case '/calculator': return 'Calculator';
      case '/app-management': return 'App Management';
      case '/settings': return 'Settings';
      default: return 'Student Helper Admin';
    }
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} loginError={loginError} />;
  }

  return (
    <DataProvider>
      <div className="flex h-screen bg-slate-100 dark:bg-slate-950 font-sans">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header title={getTitle()} onLogout={handleLogout} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-950 p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/users/:userId" element={<UserDetails />} />
              <Route path="/quizzes" element={<QuizManagement />} />
              <Route path="/transactions" element={<TransactionManagement />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/calculator" element={<Calculator />} />
              <Route path="/app-management" element={<AppManagement />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </DataProvider>
  );
};

export default App;