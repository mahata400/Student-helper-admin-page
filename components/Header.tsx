import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useMockData } from '../hooks/useMockData';
import { MoonIcon, SunIcon, ArrowLeftIcon, LogoutIcon, PowerIcon, BellIcon, UsersIcon, TransactionsIcon, SearchIcon } from './icons/IconComponents';
import { NotificationType, User } from '../types';

interface HeaderProps {
  title: string;
  onLogout: () => void;
}

// Helper to format time since a date
const timeSince = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
};

const Header: React.FC<HeaderProps> = ({ title, onLogout }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const { appStatus, updateAppStatus, notifications, markNotificationsAsRead, users } = useMockData();
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);


  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
        setSearchResults([]);
        return;
    }

    const lowerCaseQuery = searchQuery.toLowerCase();
    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(lowerCaseQuery) ||
        user.mobile.includes(lowerCaseQuery) ||
        user.id.toLowerCase().includes(lowerCaseQuery)
    );
    setSearchResults(filteredUsers.slice(0, 5)); // Limit results to 5
}, [searchQuery, users]);


  const handleToggleServer = () => {
    updateAppStatus({ serverOnline: !appStatus.serverOnline });
  };
  
  const handleToggleNotifications = () => {
    setIsNotificationsOpen(prev => !prev);
    if(isProfileOpen) setIsProfileOpen(false);
  }

  const handleToggleProfile = () => {
    setIsProfileOpen(prev => !prev);
    if(isNotificationsOpen) setIsNotificationsOpen(false);
  }

  const handleSearchResultClick = () => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchFocused(false);
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch(type) {
        case NotificationType.NEW_USER: return <UsersIcon />;
        case NotificationType.PENDING_DEPOSIT: return <TransactionsIcon />;
        default: return <BellIcon />;
    }
  }

  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex items-center gap-4">
        {location.pathname !== '/' && (
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeftIcon />
            <span className="hidden sm:inline">Back to Dashboard</span>
          </Link>
        )}
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">{title}</h1>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
        
        {/* Search bar */}
        <div className="relative hidden md:block" ref={searchRef}>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon />
            </div>
            <input
                type="text"
                placeholder="Search user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                className="block w-48 lg:w-64 bg-slate-100 dark:bg-slate-800 border-transparent rounded-lg py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
            />
            {isSearchFocused && searchQuery && (
                <div className="absolute mt-2 w-full md:w-96 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 dark:ring-slate-700 z-50 right-0 animate-fade-in-down">
                    <div className="py-1 max-h-80 overflow-y-auto">
                        {searchResults.length > 0 ? (
                            searchResults.map(user => (
                                <Link
                                    key={user.id}
                                    to={`/users/${user.id}`}
                                    onClick={handleSearchResultClick}
                                    className="flex items-center px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                                >
                                    <img src={`https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} className="w-8 h-8 rounded-full mr-3" />
                                    <div>
                                        <p className="font-medium">{user.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{user.mobile}</p>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 text-center">
                                No users found.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>

        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-offset-slate-900"
          aria-label="Toggle theme"
        >
            {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
        </button>

        <div className="relative" ref={notificationsRef}>
            <button
                onClick={handleToggleNotifications}
                className="relative p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-offset-slate-900"
                aria-label="Toggle notifications"
            >
                <BellIcon />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900"></span>
                )}
            </button>
            {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-xl border dark:border-slate-700 z-50 overflow-hidden animate-fade-in-down">
                    <div className="p-3 flex justify-between items-center border-b dark:border-slate-700">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">Notifications</h3>
                        {unreadCount > 0 && <button onClick={markNotificationsAsRead} className="text-xs text-primary-600 dark:text-primary-400 hover:underline">Mark all as read</button>}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? notifications.map(notif => (
                            <Link to={notif.linkTo || '#'} key={notif.id} className="block p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <div className="flex items-start gap-3">
                                    <div className={`mt-1 p-1 rounded-full ${notif.isRead ? 'text-slate-400' : 'text-primary-600 dark:text-primary-400'}`}>
                                        {getNotificationIcon(notif.type)}
                                    </div>
                                    <div>
                                        <p className={`text-sm ${notif.isRead ? 'text-slate-600 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200 font-medium'}`}>{notif.message}</p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{timeSince(notif.timestamp)}</p>
                                    </div>
                                    {!notif.isRead && <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 ml-auto flex-shrink-0"></div>}
                                </div>
                            </Link>
                        )) : (
                            <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-8">No notifications yet.</p>
                        )}
                    </div>
                </div>
            )}
        </div>

         <div className="relative" ref={profileRef}>
            <button onClick={handleToggleProfile} className="flex items-center space-x-2 focus:outline-none">
                <img src="https://picsum.photos/100/100" alt="Admin" className="w-10 h-10 rounded-full" />
                <div className="text-left hidden md:block">
                    <div className="font-semibold text-slate-700 dark:text-slate-300">Admin User</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Super Admin</div>
                </div>
            </button>
            {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-xl border dark:border-slate-700 z-50 overflow-hidden animate-fade-in-down">
                    <div className="p-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">Admin User</div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">Super Admin</div>
                    </div>
                    <hr className="border-slate-200 dark:border-slate-700" />
                    <div className="p-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 text-sm">
                                    <PowerIcon /> Server Status
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Toggle the main app server.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={appStatus.serverOnline} onChange={handleToggleServer} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 dark:bg-slate-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                            </label>
                        </div>
                    </div>
                    <hr className="border-slate-200 dark:border-slate-700" />
                    <button onClick={onLogout} className="w-full text-left flex items-center px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                        <LogoutIcon />
                        <span className="ml-3 font-medium">Logout</span>
                    </button>
                </div>
            )}
         </div>
      </div>
    </header>
  );
};

export default Header;