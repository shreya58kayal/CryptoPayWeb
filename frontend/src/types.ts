export type TransactionChannel = 'Mobile' | 'UPI' | 'Account';

export interface Transaction {
  id: string;
  amount: number;
  counterparty: string;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  category: 'transfer' | 'bill' | 'refund' | 'salary';
  channel: TransactionChannel;
  direction?: 'incoming' | 'outgoing';
}

export interface RiskAlert {
  id: string;
  level: 'low' | 'medium' | 'high';
  message: string;
  trigger: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  type: 'incoming' | 'confirmation' | 'risk' | 'failed';
  title: string;
  detail: string;
  timestamp: string;
  unread?: boolean;
}

export interface IncomingRequest {
  id: string;
  from: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  isTrusted: boolean;
  channel: TransactionChannel;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  autoAllow: boolean;
}

export interface DeviceSession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  trusted: boolean;
}

export interface BankAccount {
  id: string;
  nickname: string;
  accountNumber: string;
  ifsc: string;
  primary?: boolean;
}

