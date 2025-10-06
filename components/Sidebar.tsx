import React from 'react';
import { NavLink } from 'react-router-dom';
import { DashboardIcon, SettingsIcon, LogoutIcon, AppManagementIcon, UsersIcon, QuizIcon, TransactionsIcon, LeaderboardIcon, CalculatorIcon } from './icons/IconComponents';

interface SidebarProps {
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  const navLinkClasses = "flex items-center px-4 py-3 text-gray-200 hover:bg-primary-700 rounded-lg transition-colors duration-200";
  const activeLinkClasses = "bg-primary-700 font-semibold";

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
    <div className="flex flex-col w-64 bg-primary-900 text-white h-full p-4 shadow-lg">
      <div className="flex items-center mb-10 px-2">
        <svg className="w-10 h-10 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v11.494m-9-5.747h18"></path><path d="M9.75 6.253L3 9.5m18 0l-6.75-3.247M21 12l-6.75 3.247M3 12l6.75 3.247m0 0V21.5"></path></svg>
        <h1 className="text-2xl font-bold ml-3">Student Helper</h1>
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
      <div className="mt-auto">
        <button onClick={onLogout} className={`${navLinkClasses} w-full text-left`}>
          <LogoutIcon />
          <span className="ml-4">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;