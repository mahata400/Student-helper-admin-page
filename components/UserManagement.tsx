import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import Card from './ui/Card';
import Modal from './ui/Modal';
import { User, UserStatus } from '../types';
import { EllipsisVerticalIcon, BanIcon, TrashIcon, SearchIcon } from './icons/IconComponents';


const UserManagement: React.FC = () => {
    const { users, updateUserCoins, banUser, deleteUser } = useMockData();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newCoinBalance, setNewCoinBalance] = useState(0);
    const [confirmation, setConfirmation] = useState({ action: '', title: '', message: '' });
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    
    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | UserStatus>('ALL');
    const [bannedFilter, setBannedFilter] = useState<'ALL' | 'BANNED' | 'ACTIVE'>('ALL');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setOpenMenuId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            if (statusFilter !== 'ALL' && user.status !== statusFilter) return false;
            if (bannedFilter === 'BANNED' && !user.isBanned) return false;
            if (bannedFilter === 'ACTIVE' && user.isBanned) return false;

            const joinedDate = new Date(user.joinedDate);
            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                if (joinedDate < start) return false;
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                if (joinedDate > end) return false;
            }

            if (searchTerm.trim()) {
                const lowerCaseSearch = searchTerm.toLowerCase();
                if (
                    !user.name.toLowerCase().includes(lowerCaseSearch) &&
                    !user.mobile.includes(lowerCaseSearch) &&
                    !user.id.toLowerCase().includes(lowerCaseSearch)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [users, statusFilter, bannedFilter, startDate, endDate, searchTerm]);

    const handleOpenEditModal = (user: User) => {
        setOpenMenuId(null);
        setSelectedUser(user);
        setNewCoinBalance(user.coinBalance);
        setIsEditModalOpen(true);
    };

    const handleCloseEditModal = () => setIsEditModalOpen(false);

    const handleUpdateCoins = () => {
        if (selectedUser) {
            updateUserCoins(selectedUser.id, newCoinBalance);
            handleCloseEditModal();
        }
    };

    const handleOpenConfirmModal = (user: User, action: 'ban' | 'unban' | 'delete') => {
        setOpenMenuId(null);
        setSelectedUser(user);
        if (action === 'delete') {
            setConfirmation({
                action: 'delete',
                title: 'Confirm Deletion',
                message: `Are you sure you want to permanently delete user ${user.name}? This action cannot be undone.`
            });
        } else {
            const isBanning = action === 'ban';
            setConfirmation({
                action: isBanning ? 'ban' : 'unban',
                title: `Confirm ${isBanning ? 'Ban' : 'Unban'}`,
                message: `Are you sure you want to ${isBanning ? 'ban' : 'unban'} ${user.name}?`
            });
        }
        setIsConfirmModalOpen(true);
    };

    const handleConfirmAction = () => {
        if (!selectedUser) return;
        switch (confirmation.action) {
            case 'ban': banUser(selectedUser.id, true); break;
            case 'unban': banUser(selectedUser.id, false); break;
            case 'delete': deleteUser(selectedUser.id); break;
        }
        setIsConfirmModalOpen(false);
        setSelectedUser(null);
    };
    
    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('ALL');
        setBannedFilter('ALL');
        setStartDate('');
        setEndDate('');
    };

    const getStatusIndicator = (status: UserStatus) => {
        let colorClasses = '';
        switch (status) {
            case UserStatus.ONLINE: colorClasses = 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'; break;
            case UserStatus.IN_QUIZ: colorClasses = 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'; break;
            default: colorClasses = 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
        }
        return <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses}`}>{status}</span>;
    };

    return (
        <Card>
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">User Management</h2>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border dark:border-slate-700/50 mb-6">
                <div className="mb-4">
                    <label htmlFor="user-search" className="sr-only">Search User</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon />
                        </div>
                        <input
                            type="text"
                            id="user-search"
                            placeholder="Search by Name, Mobile, or User ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Activity</label>
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                            <option value="ALL">All</option>
                            <option value={UserStatus.ONLINE}>Online</option>
                            <option value={UserStatus.OFFLINE}>Offline</option>
                            <option value={UserStatus.IN_QUIZ}>In Quiz</option>
                        </select>
                    </div>
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                        <select value={bannedFilter} onChange={(e) => setBannedFilter(e.target.value as any)} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                            <option value="ALL">All Users</option>
                            <option value="ACTIVE">Active</option>
                            <option value="BANNED">Banned</option>
                        </select>
                    </div>
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Joined From</label>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    </div>
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Joined To</label>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    </div>
                    <div className="flex items-end">
                        <button onClick={clearFilters} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors h-[42px] w-full">Clear</button>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full bg-white dark:bg-slate-900">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Activity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Coin Balance</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Joined Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredUsers.map(user => (
                            <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <img className="h-10 w-10 rounded-full" src={`https://i.pravatar.cc/150?u=${user.id}`} alt="" />
                                        <div className="ml-4">
                                            <Link to={`/users/${user.id}`} className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">{user.name}</Link>
                                            <div className="text-sm text-slate-500 dark:text-slate-400">{user.mobile}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {user.isBanned ? 
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">Banned</span> : 
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">Active</span>}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusIndicator(user.status)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-yellow-600 dark:text-yellow-400">{user.coinBalance.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{user.joinedDate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm relative">
                                    <button onClick={() => setOpenMenuId(user.id === openMenuId ? null : user.id)} className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
                                        <EllipsisVerticalIcon />
                                    </button>
                                    {openMenuId === user.id && (
                                        <div ref={menuRef} className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg border dark:border-slate-700 z-10">
                                            <a onClick={() => handleOpenEditModal(user)} className="cursor-pointer block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">Edit Coins</a>
                                            <a onClick={() => handleOpenConfirmModal(user, user.isBanned ? 'unban' : 'ban')} className="cursor-pointer block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">{user.isBanned ? 'Unban' : 'Ban'} User</a>
                                            <a onClick={() => handleOpenConfirmModal(user, 'delete')} className="cursor-pointer block px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50">Delete User</a>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isEditModalOpen} onClose={handleCloseEditModal} title={`Edit Coins for ${selectedUser?.name}`}>
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">New Coin Balance</label>
                    <input type="number" value={newCoinBalance} onChange={(e) => setNewCoinBalance(parseInt(e.target.value, 10))} className="mt-1 block w-full rounded-md dark:bg-slate-700 dark:border-slate-600" />
                    <div className="mt-6 flex justify-end space-x-3">
                        <button onClick={handleCloseEditModal} className="px-4 py-2 bg-white dark:bg-slate-700 border rounded-md text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600">Cancel</button>
                        <button onClick={handleUpdateCoins} className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700">Update</button>
                    </div>
                </div>
            </Modal>
            
            <Modal isOpen={isConfirmModalOpen} onClose={() => setIsConfirmModalOpen(false)} title={confirmation.title}>
                 <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{confirmation.message}</p>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button onClick={() => setIsConfirmModalOpen(false)} className="px-4 py-2 bg-white dark:bg-slate-700 border rounded-md text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600">Cancel</button>
                        <button onClick={handleConfirmAction} className={`px-4 py-2 text-white rounded-md text-sm font-medium ${confirmation.action === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-primary-600 hover:bg-primary-700'}`}>Confirm</button>
                    </div>
                </div>
            </Modal>
        </Card>
    );
};

export default UserManagement;