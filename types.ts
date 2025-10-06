export enum UserStatus {
  ONLINE = 'Online',
  OFFLINE = 'Offline',
  IN_QUIZ = 'In Quiz',
}

export interface User {
  id: string;
  name: string;
  mobile: string;
  coinBalance: number;
  joinedDate: string;
  correctAnswers: number;
  quizzesTaken: number;
  status: UserStatus;
  isBanned: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  subject: string;
}

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  QUIZ_REWARD = 'QUIZ_REWARD'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number; // For deposits/withdrawals, this is INR. For rewards, this is coins.
  coins: number;
  status: TransactionStatus;
  date: string;
  screenshotUrl?: string; // For deposits
}

export interface AppOfTheDay {
  name: string;
  description: string;
  iconUrl: string;
  targetUrl: string;
}

export enum NotificationType {
  NEW_USER = 'NEW_USER',
  PENDING_DEPOSIT = 'PENDING_DEPOSIT',
}

export interface Notification {
    id: string;
    type: NotificationType;
    message: string;
    isRead: boolean;
    timestamp: string;
    linkTo?: string;
}
