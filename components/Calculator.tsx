import React, { useState, useMemo } from 'react';
import Card from './ui/Card';
import { useMockData } from '../hooks/useMockData';
import { TransactionType, TransactionStatus } from '../types';

// A subtle background graphic for visual appeal.
const CalculatorBackground: React.FC = () => (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-primary-100/30 to-transparent opacity-50"></div>
        <svg
            className="absolute inset-0 h-full w-full stroke-gray-300/50 [mask-image:radial-gradient(100%_100%_at_top_center,white,transparent)]"
            aria-hidden="true"
        >
            <defs>
                <pattern
                    id="bg-pattern"
                    width={200}
                    height={200}
                    x="50%"
                    y={-1}
                    patternUnits="userSpaceOnUse"
                >
                    <path d="M100 200V.5M.5 .5H200" fill="none" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" strokeWidth={0} fill="url(#bg-pattern)" />
        </svg>
    </div>
);


const Calculator: React.FC = () => {
    const [displayValue, setDisplayValue] = useState('0');
    const [firstOperand, setFirstOperand] = useState<number | null>(null);
    const [operator, setOperator] = useState<string | null>(null);
    const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
    
    const { transactions } = useMockData();

    const totalEarnings = useMemo(() => {
        return transactions
            .filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.APPROVED)
            .reduce((sum, tx) => sum + tx.amount, 0);
    }, [transactions]);


    const inputDigit = (digit: string) => {
        if (waitingForSecondOperand) {
            setDisplayValue(digit);
            setWaitingForSecondOperand(false);
        } else {
            setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
        }
    };

    const inputDecimal = () => {
        if (waitingForSecondOperand) {
            setDisplayValue('0.');
            setWaitingForSecondOperand(false);
            return;
        }
        if (!displayValue.includes('.')) {
            setDisplayValue(displayValue + '.');
        }
    };

    const performOperation = (nextOperator: string) => {
        const inputValue = parseFloat(displayValue);

        if (firstOperand === null) {
            setFirstOperand(inputValue);
        } else if (operator) {
            const result = calculate(firstOperand, inputValue, operator);
            const resultString = String(result);
            setDisplayValue(resultString);
            setFirstOperand(result);
        }

        setWaitingForSecondOperand(true);
        setOperator(nextOperator);
    };

    const calculate = (first: number, second: number, op: string): number => {
        switch (op) {
            case '+': return first + second;
            case '-': return first - second;
            case '*': return first * second;
            case '/': return first / second;
            default: return second;
        }
    };

    const handleEquals = () => {
        const inputValue = parseFloat(displayValue);
        if (operator && firstOperand !== null) {
            const result = calculate(firstOperand, inputValue, operator);
            const resultString = String(result);
            setDisplayValue(resultString);
            setFirstOperand(result); // Allow for continuous calculation
            setOperator(null);
            setWaitingForSecondOperand(true);
        }
    };

    const clearAll = () => {
        setDisplayValue('0');
        setFirstOperand(null);
        setOperator(null);
        setWaitingForSecondOperand(false);
    };

    const renderButton = (value: string, onClick: () => void, className: string = '') => (
        <button
            onClick={onClick}
            className={`text-2xl font-semibold rounded-lg shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150 py-4 ${className}`}
        >
            {value}
        </button>
    );

    return (
        <div className="relative flex flex-col justify-center items-center h-full w-full gap-6">
            <CalculatorBackground />
             <Card className="max-w-md w-full p-6 text-center shadow-lg z-10 bg-white/70 backdrop-blur-sm border border-gray-200">
                <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                <p className="text-4xl font-bold text-primary-700">
                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalEarnings)}
                </p>
            </Card>
            <div className="max-w-xs w-full p-4 space-y-4 z-10">
                <div className="bg-gray-200 text-gray-800 text-5xl font-light text-right p-4 rounded-lg mb-4 break-all shadow-inner">
                    {displayValue}
                </div>
                <div className="grid grid-cols-4 gap-3">
                    {renderButton('C', clearAll, 'col-span-2 bg-red-500 text-white focus:ring-red-400')}
                    {renderButton('÷', () => performOperation('/'), 'bg-primary-500 text-white focus:ring-primary-400')}
                    {renderButton('×', () => performOperation('*'), 'bg-primary-500 text-white focus:ring-primary-400')}

                    {renderButton('7', () => inputDigit('7'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('8', () => inputDigit('8'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('9', () => inputDigit('9'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('-', () => performOperation('-'), 'bg-primary-500 text-white focus:ring-primary-400')}

                    {renderButton('4', () => inputDigit('4'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('5', () => inputDigit('5'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('6', () => inputDigit('6'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('+', () => performOperation('+'), 'bg-primary-500 text-white focus:ring-primary-400')}

                    {renderButton('1', () => inputDigit('1'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('2', () => inputDigit('2'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('3', () => inputDigit('3'), 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('=', handleEquals, 'row-span-2 bg-green-500 text-white focus:ring-green-400')}

                    {renderButton('0', () => inputDigit('0'), 'col-span-2 bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                    {renderButton('.', inputDecimal, 'bg-white text-gray-800 focus:ring-gray-400 shadow-sm border border-gray-200 hover:bg-gray-50')}
                </div>
            </div>
        </div>
    );
};

export default Calculator;