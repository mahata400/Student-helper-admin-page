
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMockData } from '../hooks/useMockData';
import Card from './ui/Card';
import Modal from './ui/Modal';
import { User, UserStatus } from '../types';

const UserManagement: React.FC = () => {
    const { users, updateUserCoins } = useMockData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newCoinBalance, setNewCoinBalance] = useState(0);

    const handleOpenModal = (user: User) => {
        setSelectedUser(user);
        setNewCoinBalance(user.coinBalance);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleUpdateCoins = () => {
        if (selectedUser) {
            updateUserCoins(selectedUser.id, newCoinBalance);
            handleCloseModal();
        }
    };

    const getStatusIndicator = (status: UserStatus) => {
        let colorClass = '';
        switch (status) {
            case UserStatus.ONLINE:
                colorClass = 'bg-green-500';
                break;
            case UserStatus.IN_QUIZ:
                colorClass = 'bg-blue-500';
                break;
            case UserStatus.OFFLINE:
                colorClass = 'bg-gray-400';
                break;
            default:
                colorClass = 'bg-gray-400';
        }
        return (
            <div className="flex items-center">
                <span className={`h-2.5 w-2.5 rounded-full mr-2 ${colorClass}`}></span>
                <span>{status}</span>
            </div>
        );
    };

    return (
        <Card>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">User Management</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coin Balance</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                    <Link to={`/users/${user.id}`} className="text-primary-600 hover:text-primary-800 hover:underline">
                                        {user.name}
                                    </Link>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.mobile}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getStatusIndicator(user.status)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-yellow-600">{user.coinBalance}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.joinedDate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <button onClick={() => handleOpenModal(user)} className="text-primary-600 hover:text-primary-900 font-medium">
                                        Edit Coins
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={`Edit Coins for ${selectedUser?.name}`}>
                <div>
                    <label htmlFor="coin-balance" className="block text-sm font-medium text-gray-700">
                        New Coin Balance
                    </label>
                    <div className="mt-1">
                        <input
                            type="number"
                            name="coin-balance"
                            id="coin-balance"
                            className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            value={newCoinBalance}
                            onChange={(e) => setNewCoinBalance(parseInt(e.target.value, 10))}
                        />
                    </div>
                     <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={handleCloseModal} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none">
                            Cancel
                        </button>
                        <button type="button" onClick={handleUpdateCoins} className="bg-primary-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-primary-700 focus:outline-none">
                            Update
                        </button>
                    </div>
                </div>
            </Modal>
        </Card>
    );
};

export default UserManagement;