import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div className={`bg-white dark:bg-slate-900 rounded-xl shadow-lg p-6 border border-slate-200/50 dark:border-slate-800 transition-all duration-300 ${className}`}>
      {children}
    </div>
  );
};

export default Card;