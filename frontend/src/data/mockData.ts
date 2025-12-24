import type {
  BankAccount,
  DeviceSession,
  IncomingRequest,
  NotificationItem,
  RiskAlert,
  Transaction,
  TrustedContact,
} from '../types';

export const transactions: Transaction[] = [
  {
    id: 'txn-3012',
    amount: -12500,
    counterparty: 'Ankit Sharma',
    description: 'Freelance payment release',
    date: 'Today • 10:42 AM',
    status: 'completed',
    category: 'transfer',
    channel: 'UPI',
  },
  {
    id: 'txn-3009',
    amount: -5200,
    counterparty: 'Zara Retail',
    description: 'Shopping',
    date: 'Yesterday • 09:15 PM',
    status: 'completed',
    category: 'bill',
    channel: 'Account',
  },
  {
    id: 'txn-3001',
    amount: 45000,
    counterparty: 'College Finance',
    description: 'Scholarship credit',
    date: 'Nov 15 • 03:20 PM',
    status: 'completed',
    category: 'salary',
    channel: 'Account',
  },
  {
    id: 'txn-2994',
    amount: -9800,
    counterparty: 'Metro Commute',
    description: 'Monthly pass',
    date: 'Nov 12 • 07:05 AM',
    status: 'pending',
    category: 'bill',
    channel: 'UPI',
  },
];

export const riskAlerts: RiskAlert[] = [
  {
    id: 'risk-1',
    level: 'medium',
    message: 'Late night transfer to new recipient',
    trigger: 'Behaviour anomaly',
    timestamp: 'Yesterday • 11:48 PM',
  },
  {
    id: 'risk-2',
    level: 'high',
    message: 'Multiple OTP failures detected',
    trigger: 'KYC monitoring',
    timestamp: 'Nov 17 • 06:22 PM',
  },
];

export const notificationSeed: NotificationItem[] = [
  {
    id: 'noti-1',
    type: 'incoming',
    title: '₹9,200 request from Priya Patel',
    detail: 'College trip booking',
    timestamp: '2m ago',
    unread: true,
  },
  {
    id: 'noti-2',
    type: 'confirmation',
    title: 'Awaiting receiver confirmation',
    detail: '₹12,500 to Ankit Sharma',
    timestamp: '25m ago',
  },
  {
    id: 'noti-3',
    type: 'risk',
    title: 'AI flagged unusual request',
    detail: 'Late night high-value transfer',
    timestamp: 'Yesterday',
    unread: true,
  },
];

export const requestsSeed: IncomingRequest[] = [
  {
    id: 'req-1',
    from: 'Priya Patel',
    amount: 9200,
    reason: 'College trip booking',
    status: 'pending',
    isTrusted: true,
    channel: 'UPI',
  },
  {
    id: 'req-2',
    from: 'Campus Store',
    amount: 2100,
    reason: 'Merchandise purchase',
    status: 'pending',
    isTrusted: false,
    channel: 'Account',
  },
];

export const trustedContactsSeed: TrustedContact[] = [
  {
    id: 'trust-1',
    name: 'Priya Patel',
    phone: '+91 98208 11223',
    autoAllow: true,
  },
  {
    id: 'trust-2',
    name: 'Raghav Verma',
    phone: '+91 98333 44556',
    autoAllow: false,
  },
];

export const devicesSeed: DeviceSession[] = [
  {
    id: 'dev-1',
    device: 'MacBook Pro',
    location: 'Pune, IN',
    lastActive: 'Active now',
    trusted: true,
  },
  {
    id: 'dev-2',
    device: 'Pixel 8',
    location: 'Mumbai, IN',
    lastActive: 'Yesterday • 08:10 PM',
    trusted: true,
  },
  {
    id: 'dev-3',
    device: 'Library PC',
    location: 'Campus Lab',
    lastActive: 'Nov 10 • 04:20 PM',
    trusted: false,
  },
];

export const linkedBankSeed: BankAccount[] = [
  {
    id: 'bank-1',
    nickname: 'Personal Savings',
    accountNumber: 'XXXX 9821',
    ifsc: 'HDFC0001234',
    primary: true,
  },
  {
    id: 'bank-2',
    nickname: 'Student Account',
    accountNumber: 'XXXX 4471',
    ifsc: 'ICIC0002211',
  },
];

