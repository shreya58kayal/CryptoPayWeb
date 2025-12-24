export interface ApiUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  hasLinkedBank: boolean;
  autoAllowTrusted: boolean;
}

export interface DashboardPayload {
  balance: number;
  autoAllowTrusted: boolean;
  accounts: Array<{
    id: string;
    nickname: string;
    accountNumber?: string;
    ifsc?: string;
    upiId?: string;
    primary: boolean;
  }>;
  transactions: Array<{
    id: string;
    amount: number;
    direction: 'incoming' | 'outgoing';
    counterparty: string;
    description?: string;
    date: string;
    status: string;
    channel: string;
  }>;
  requests: Array<{
    id: string;
    from: string;
    amount: number;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    channel: string;
    isTrusted: boolean;
  }>;
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    detail?: string;
    timestamp: string;
    unread: boolean;
  }>;
  alerts: Array<{
    id: string;
    level: 'low' | 'medium' | 'high';
    message: string;
    trigger: string;
    timestamp: string;
  }>;
  trustedContacts: Array<{
    id: string;
    name: string;
    phone: string;
    autoAllow: boolean;
  }>;
  devices: Array<{
    id: string;
    device: string;
    location: string;
    lastActive: string;
    trusted: boolean;
  }>;
}

