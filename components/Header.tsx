
import React from 'react';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200 shadow-sm">
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      <div className="flex items-center space-x-4">
         <div className="relative">
            <button className="flex items-center space-x-2 focus:outline-none">
                <img src="https://picsum.photos/100/100" alt="Admin" className="w-10 h-10 rounded-full" />
                <div className="text-left hidden md:block">
                    <div className="font-semibold text-gray-700">Admin User</div>
                    <div className="text-sm text-gray-500">Super Admin</div>
                </div>
            </button>
         </div>
      </div>
    </header>
  );
};

export default Header;
