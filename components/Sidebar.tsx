import React from 'react';
import { NavLink } from 'react-router-dom';
import { DashboardIcon, SettingsIcon, AppManagementIcon, UsersIcon, QuizIcon, TransactionsIcon, LeaderboardIcon, CalculatorIcon } from './icons/IconComponents';

const Sidebar: React.FC = () => {
  const navLinkClasses = "flex items-center px-4 py-3 text-slate-300 hover:bg-slate-700/50 hover:text-white rounded-lg transition-colors duration-200";
  const activeLinkClasses = "bg-primary-600/80 text-white font-semibold shadow-inner";

  const links = [
    { to: "/", icon: <DashboardIcon />, label: "Dashboard" },
    { to: "/users", icon: <UsersIcon />, label: "Users" },
    { to: "/quizzes", icon: <QuizIcon />, label: "Quizzes" },
    { to: "/transactions", icon: <TransactionsIcon />, label: "Transactions" },
    { to: "/leaderboard", icon: <LeaderboardIcon />, label: "Leaderboard" },
    { to: "/calculator", icon: <CalculatorIcon />, label: "Calculator" },
    { to: "/app-management", icon: <AppManagementIcon />, label: "App Management" },
    { to: "/settings", icon: <SettingsIcon />, label: "Settings" },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 bg-slate-900 text-white h-full p-4 shadow-2xl">
      <div className="flex items-center mb-10 px-2">
        <svg className="w-10 h-10 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l-3 4 3 4m-2-4h4m5 10l-3 4 3 4m-2-4h4M5 11l3-4-3-4m2 4H3"></path>
        </svg>
        <h1 className="text-2xl font-bold ml-3 bg-gradient-to-r from-white to-slate-400 text-transparent bg-clip-text">Student Helper</h1>
      </div>
      <nav className="flex-1 space-y-2">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"} // Use end prop only for the dashboard
            className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}
          >
            {link.icon}
            <span className="ml-4">{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;