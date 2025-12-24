import { useEffect, useMemo, useState } from 'react';
import './App.css';
import type {
  BankAccount,
  DeviceSession,
  IncomingRequest,
  NotificationItem,
  RiskAlert,
  Transaction,
  TransactionChannel,
  TrustedContact,
} from './types';
import { api } from './api/client';
import type { ApiUser, DashboardPayload } from './api/types';

type ConfirmationStatus = 'Pending' | 'Confirmed' | 'Completed';

interface ConfirmationEntry {
  id: string;
  recipient: string;
  amount: number;
  channel: TransactionChannel;
  status: ConfirmationStatus;
  note?: string;
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const generateId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('console_token'),
  );
  const [user, setUser] = useState<ApiUser | null>(null);
  const [balance, setBalance] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([]);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [confirmationQueue, setConfirmationQueue] = useState<
    ConfirmationEntry[]
  >([]);
  const [devices, setDevices] = useState<DeviceSession[]>([]);
  const [linkedAccounts, setLinkedAccounts] = useState<BankAccount[]>([]);
  const [autoAllowTrusted, setAutoAllowTrusted] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(token));
  const [hasLinkedBank, setHasLinkedBank] = useState(false);
  const [balanceUnlocked, setBalanceUnlocked] = useState(false);
  const [showBalanceForm, setShowBalanceForm] = useState(false);
  const [balancePinInput, setBalancePinInput] = useState('');
  const [balanceMessage, setBalanceMessage] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loginForm, setLoginForm] = useState({ mobile: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
  });
  const [authMessage, setAuthMessage] = useState('');
  const [secretLayer, setSecretLayer] = useState({
    pin: '',
    otp: '',
    verified: false,
  });
  const [secretMessage, setSecretMessage] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [showAiDock, setShowAiDock] = useState(false);
  const [aiReminders, setAiReminders] = useState<string[]>([]);
  const [newReminder, setNewReminder] = useState('');
  const [aiFlags, setAiFlags] = useState<string[]>([]);

  const [registration, setRegistration] = useState({
    mobile: '',
    otp: '',
    otpSent: false,
    otpVerified: false,
    bankLinkMethod: 'UPI',
    upiId: '',
    accountNumber: '',
    ifsc: '',
    bankLinked: false,
    kycStatus: 'Pending',
    kycDocument: '',
    secretPin: '',
  });
  const [registrationFeedback, setRegistrationFeedback] = useState('');

  const [kycMessage, setKycMessage] = useState('');

  const [sendForm, setSendForm] = useState({
    method: 'Mobile' as TransactionChannel,
    recipient: '',
    amount: '',
    note: '',
  });
  const [sendFeedback, setSendFeedback] = useState('');
  const [aiAssessment, setAiAssessment] = useState<{
    level: 'safe' | 'caution' | 'block';
    notes: string[];
  } | null>(null);

  const [upiPinForm, setUpiPinForm] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [upiPinStatus, setUpiPinStatus] = useState('');

  const [privacySettings, setPrivacySettings] = useState({
    hideBalance: false,
    biometric: true,
    sessionAlerts: true,
  });
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [sendSecretPin, setSendSecretPin] = useState('');
  const canUsePanels = isAuthenticated && hasLinkedBank;

  const normalizeTxStatus = (status: string): Transaction['status'] => {
    if (status === 'completed' || status === 'pending' || status === 'failed') {
      return status;
    }
    return 'pending';
  };

  const normalizeNotificationType = (value: string): NotificationItem['type'] => {
    if (value === 'incoming' || value === 'confirmation' || value === 'risk' || value === 'failed') {
      return value;
    }
    return 'incoming';
  };

  const persistSession = (tokenValue: string, profile?: ApiUser) => {
    localStorage.setItem('console_token', tokenValue);
    setToken(tokenValue);
    setIsAuthenticated(true);
    setAuthMessage('');
    if (profile) {
      setUser(profile);
      setHasLinkedBank(profile.hasLinkedBank);
    }
  };

  const clearSession = () => {
    localStorage.removeItem('console_token');
    setToken(null);
    setIsAuthenticated(false);
    setUser(null);
    setHasLinkedBank(false);
    setLinkedAccounts([]);
    setBalance(0);
    setRecentTransactions([]);
    setAlerts([]);
    setNotifications([]);
    setIncomingRequests([]);
    setTrustedContacts([]);
    setDevices([]);
    setConfirmationQueue([]);
    setAutoAllowTrusted(true);
  };

  const hydrateDashboard = (payload: DashboardPayload) => {
    setBalance(payload.balance);
    setAutoAllowTrusted(payload.autoAllowTrusted);
    setLinkedAccounts(
      payload.accounts.map((account) => ({
        id: account.id,
        nickname: account.nickname,
        accountNumber: account.accountNumber ?? account.upiId ?? 'Masked',
        ifsc: account.ifsc ?? account.upiId ?? 'UPI',
        primary: account.primary,
      })),
    );
    setRecentTransactions(
      payload.transactions.map((txn) => ({
        id: txn.id,
        amount: txn.direction === 'outgoing' ? -txn.amount : txn.amount,
        counterparty: txn.counterparty,
        description: txn.description ?? 'Peer transfer',
        date: txn.date,
        status: normalizeTxStatus(txn.status),
        category: 'transfer',
        channel: txn.channel as TransactionChannel,
      })),
    );
    setAlerts(payload.alerts);
    setIncomingRequests(
      payload.requests.map((req) => ({
        id: req.id,
        from: req.from,
        amount: req.amount,
        reason: req.reason ?? '',
        status: req.status,
        channel: req.channel as TransactionChannel,
        isTrusted: req.isTrusted,
      })),
    );
    setNotifications(
      payload.notifications.map((item) => ({
        id: item.id,
        type: normalizeNotificationType(item.type),
        title: item.title,
        detail: item.detail ?? '',
        timestamp: item.timestamp,
        unread: item.unread,
      })),
    );
    setTrustedContacts(
      payload.trustedContacts.map((contact) => ({
        id: contact.id,
        name: contact.name,
        phone: contact.phone,
        autoAllow: contact.autoAllow,
      })),
    );
    setDevices(payload.devices);
    const linked = payload.accounts.length > 0;
    setHasLinkedBank(linked);
    setRegistration((prev) => ({
      ...prev,
      bankLinked: linked,
    }));
    setBalanceUnlocked(false);
    setShowBalanceForm(false);
    setBalanceMessage('');
  };

  const fetchDashboard = async (tokenOverride?: string) => {
    const activeToken = tokenOverride ?? token;
    if (!activeToken) return;
    setDashboardLoading(true);
    try {
      const data = await api.dashboard(activeToken);
      hydrateDashboard(data);
    } catch (error) {
      if (error instanceof Error) {
        setAuthMessage(error.message);
      }
      clearSession();
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const hydrate = async () => {
      try {
        const { user: profile } = await api.profile(token);
        if (cancelled) return;
        setUser(profile);
        setIsAuthenticated(true);
        setHasLinkedBank(profile.hasLinkedBank);
        setDashboardLoading(true);
        const dashboard = await api.dashboard(token);
        if (cancelled) return;
        hydrateDashboard(dashboard);
      } catch (error) {
        if (cancelled) return;
        if (error instanceof Error) {
          setAuthMessage(error.message);
        }
        clearSession();
      } finally {
        setDashboardLoading(false);
      }
    };
    hydrate();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (alerts.some((alert) => alert.level === 'high')) {
      setAiFlags((prev) => {
        if (prev.some((flag) => flag.includes('High severity risk active'))) {
          return prev;
        }
        return ['High severity risk active — resolve immediately', ...prev];
      });
    }
  }, [alerts]);

  useEffect(() => {
    if (!canUsePanels) {
      setShowNotifications(false);
      setShowProfilePanel(false);
      setShowAiDock(false);
      setBalanceUnlocked(false);
      setShowBalanceForm(false);
    }
  }, [canUsePanels]);

  const evaluateRisk = (amount: number, recipient: string, channel: string) => {
    const notes: string[] = [];
    let level: 'safe' | 'caution' | 'block' = 'safe';

    if (amount >= 50000) {
      notes.push('High amount detected');
      level = 'block';
    } else if (amount >= 20000) {
      notes.push('Amount exceeds smart threshold');
      level = 'caution';
    }

    if (!trustedContacts.some((c) => c.name === recipient)) {
      notes.push('Recipient not in trusted list');
      level = level === 'safe' ? 'caution' : level;
    }

    if (channel === 'Account' && amount > 15000) {
      notes.push('Manual review required for account payout');
      level = level === 'safe' ? 'caution' : level;
    }

    if (notes.length === 0) {
      notes.push('All AI pre-checks passed');
    }

    return { level, notes };
  };

  const handleSendOtp = () => {
    const mobileNum = registration.mobile.trim();
    if (mobileNum.length !== 10 || !/^[6-9]\d{9}$/.test(mobileNum)) {
      setRegistrationFeedback('Enter a valid 10-digit Indian mobile number starting with 6-9');
      return;
    }
    // Simulate OTP sending (in real app, call backend API)
    const mockOtp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[DEMO] OTP sent to ${mobileNum}: ${mockOtp}`);
    setRegistration((prev) => ({ ...prev, otpSent: true }));
    setRegistrationFeedback(`OTP sent to ${mobileNum}. Demo OTP: ${mockOtp}`);
  };

  const handleOtpVerify = () => {
    if (!registration.otpSent) {
      setRegistrationFeedback('Please send OTP first');
      return;
    }
    if (registration.mobile.length !== 10 || registration.otp.length !== 6) {
      setRegistrationFeedback('Enter valid mobile number & 6-digit OTP');
      return;
    }
    setRegistration((prev) => ({ ...prev, otpVerified: true }));
    setRegistrationFeedback('Mobile verified successfully ✓');
  };

  const handleBankLink = async () => {
    if (
      registration.bankLinkMethod === 'UPI' &&
      registration.upiId.trim().length < 6
    ) {
      setRegistrationFeedback('Enter valid UPI ID');
      return;
    }
    if (
      registration.bankLinkMethod === 'Account' &&
      (registration.accountNumber.length < 8 || registration.ifsc.length < 6)
    ) {
      setRegistrationFeedback('Enter valid account & IFSC');
      return;
    }
    if (registration.secretPin.length !== 4) {
      setRegistrationFeedback('Set a 4-digit secret PIN for secure access.');
      return;
    }
    if (!token) {
      setRegistrationFeedback('Login required before linking bank.');
      return;
    }
    try {
      const nickname =
        registration.bankLinkMethod === 'UPI'
          ? 'UPI Handle'
          : `Account • ${registration.accountNumber.slice(-4)}`;
      const response = await api.linkBank(token, {
        nickname,
        accountNumber:
          registration.bankLinkMethod === 'Account' ? registration.accountNumber : undefined,
        ifsc:
          registration.bankLinkMethod === 'Account'
            ? registration.ifsc.toUpperCase()
            : undefined,
        upiId:
          registration.bankLinkMethod === 'UPI' ? registration.upiId.trim() : undefined,
        secretPin: registration.secretPin,
      });
      setUser(response.user);
      setHasLinkedBank(response.user.hasLinkedBank);
      setRegistration((prev) => ({
        ...prev,
        upiId: '',
        accountNumber: '',
        ifsc: '',
        secretPin: '',
        bankLinked: true,
      }));
      setBalanceUnlocked(false);
      setShowBalanceForm(false);
      setBalancePinInput('');
      setRegistrationFeedback('Bank account linked securely');
      await fetchDashboard(token);
    } catch (error) {
      setRegistrationFeedback(
        error instanceof Error ? error.message : 'Unable to link bank at the moment.',
      );
    }
  };

  const handleKycUpload = (file?: File) => {
    if (!file) return;
    setRegistration((prev) => ({
      ...prev,
      kycStatus: 'Under review',
      kycDocument: file.name,
    }));
    setKycMessage(`Uploaded ${file.name}. Verification within 24h.`);
  };

  const handleSendMoney = async (event: React.FormEvent) => {
    event.preventDefault();
    const amountValue = Number(sendForm.amount);
    if (!sendForm.recipient || !amountValue || amountValue <= 0) {
      setSendFeedback('Add recipient and valid amount');
      return;
    }
    if (sendSecretPin.length !== 4) {
      setSendFeedback('Enter your 4-digit secret PIN.');
      return;
    }
    if (!token) {
      setSendFeedback('Login again to continue.');
      return;
    }

    const assessment = evaluateRisk(
      amountValue,
      sendForm.recipient,
      sendForm.method,
    );
    setAiAssessment(assessment);
    if (assessment.level !== 'safe') {
      setAiFlags((prev) => [
        `${assessment.level.toUpperCase()} risk detected for ${sendForm.recipient}`,
        ...prev,
      ]);
    }
    if (assessment.level === 'block') {
      setSendFeedback('Transfer blocked. Review AI warnings.');
      setAlerts((prev) => [
        {
          id: generateId('risk'),
          level: 'high',
          message: `Blocked transfer to ${sendForm.recipient}`,
          trigger: 'AI pre-check',
          timestamp: 'Just now',
        },
        ...prev,
      ]);
      return;
    }

    try {
      const dashboard = await api.sendMoney(token, {
        recipient: sendForm.recipient,
        amount: amountValue,
        channel: sendForm.method,
        note: sendForm.note,
        secretPin: sendSecretPin,
      });
      hydrateDashboard(dashboard);
      const newConfirmation: ConfirmationEntry = {
        id: generateId('conf'),
        recipient: sendForm.recipient,
        amount: amountValue,
        channel: sendForm.method,
        status: 'Pending',
        note: 'Awaiting receiver confirmation',
      };
      setConfirmationQueue((prev) => [newConfirmation, ...prev]);
      setSendFeedback('Sender initiated successfully.');
      setSendForm({ method: sendForm.method, recipient: '', amount: '', note: '' });
      setSendSecretPin('');
    } catch (error) {
      setSendFeedback(error instanceof Error ? error.message : 'Unable to process transfer.');
    }
  };

  const advanceConfirmation = (id: string) => {
    setConfirmationQueue((prev) =>
      prev.map((entry) => {
        if (entry.id !== id) return entry;
        const statusOrder: ConfirmationStatus[] = [
          'Pending',
          'Confirmed',
          'Completed',
        ];
        const currentIndex = statusOrder.indexOf(entry.status);
        const nextStatus =
          statusOrder[Math.min(currentIndex + 1, statusOrder.length - 1)];
        return {
          ...entry,
          status: nextStatus,
          note:
            nextStatus === 'Confirmed'
              ? 'Receiver confirmed'
              : nextStatus === 'Completed'
                ? 'Funds settled'
                : entry.note,
        };
      }),
    );
  };

  const handleRequestDecision = async (
    id: string,
    decision: 'approved' | 'rejected',
  ) => {
    if (!token) {
      setSendFeedback('Login again to act on requests.');
      return;
    }
    try {
      const dashboard = await api.decideRequest(token, id, decision);
      hydrateDashboard(dashboard);
    } catch (error) {
      setSendFeedback(
        error instanceof Error ? error.message : 'Unable to update request.',
      );
    }
  };

  const toggleAutoAllow = async () => {
    if (!token) {
      setAutoAllowTrusted((prev) => !prev);
      return;
    }
    try {
      const nextValue = !autoAllowTrusted;
      const dashboard = await api.autoAllow(token, nextValue);
      hydrateDashboard(dashboard);
    } catch (error) {
      setAuthMessage(
        error instanceof Error ? error.message : 'Unable to update preferences.',
      );
    }
  };

  const handleTrustedToggle = (id: string) => {
    setTrustedContacts((prev) =>
      prev.map((contact) =>
        contact.id === id
          ? { ...contact, autoAllow: !contact.autoAllow }
          : contact,
      ),
    );
  };

  const handleDeviceLogout = (id: string) => {
    setDevices((prev) => prev.filter((device) => device.id !== id));
  };

  const handleUpiPinUpdate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!upiPinForm.current || upiPinForm.next.length !== 4) {
      setUpiPinStatus('Enter current PIN and new 4-digit PIN.');
      return;
    }
    if (upiPinForm.next !== upiPinForm.confirm) {
      setUpiPinStatus('New PIN fields do not match.');
      return;
    }
    setUpiPinStatus('UPI PIN updated successfully.');
    setUpiPinForm({ current: '', next: '', confirm: '' });
  };

  const aiHighlights = useMemo(() => {
    const insights: { title: string; detail: string }[] = [];
    if (alerts.some((alert) => alert.level === 'high')) {
      insights.push({
        title: 'High severity risk active',
        detail: 'Resolve flagged KYC or OTP issues.',
      });
    }
    if (
      recentTransactions.filter((txn) => txn.status === 'pending').length >= 2
    ) {
      insights.push({
        title: 'Multiple pending payouts',
        detail: 'Check receiver confirmations to avoid delays.',
      });
    }
    if (!trustedContacts.some((c) => c.autoAllow)) {
      insights.push({
        title: 'Auto-allow disabled',
        detail: 'Trusted contacts will require manual approval.',
      });
    }
    if (insights.length === 0) {
      insights.push({
        title: 'All good',
        detail: 'AI assistant did not find unusual behaviour.',
      });
    }
    return insights;
  }, [alerts, recentTransactions, trustedContacts]);

  const maskedBalance = privacySettings.hideBalance
    ? '•••••'
    : currency.format(balance);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthMessage('');
    if (loginForm.mobile.length !== 10 || loginForm.password.length < 4) {
      setAuthMessage('Enter registered mobile and password.');
      return;
    }
    try {
      const response = await api.login({
        mobile: loginForm.mobile,
        password: loginForm.password,
      });
      persistSession(response.token, response.user);
      setLoginForm({ mobile: '', password: '' });
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : 'Unable to login');
    }
  };

  const handleSignup = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthMessage('');
    if (
      !signupForm.name ||
      signupForm.mobile.length !== 10 ||
      !signupForm.email.includes('@') ||
      signupForm.password.length < 6
    ) {
      setAuthMessage('Fill all signup fields with valid data.');
      return;
    }
    try {
      const response = await api.signup({
        name: signupForm.name,
        email: signupForm.email,
        mobile: signupForm.mobile,
        password: signupForm.password,
      });
      persistSession(response.token, response.user);
      setSignupForm({
        name: '',
        mobile: '',
        email: '',
        password: '',
      });
      setAuthMode('login');
      setAuthMessage('Signup successful. Continue onboarding.');
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : 'Unable to signup');
    }
  };

  const handleSecretAccess = async (event: React.FormEvent) => {
    event.preventDefault();
    if (secretLayer.pin.length !== 4 || secretLayer.otp.length !== 6) {
      setSecretMessage('Enter 4-digit secret PIN & 6-digit OTP.');
      return;
    }
    if (!token) {
      setSecretMessage('Login required before unlocking history.');
      return;
    }
    try {
      await api.verifyPin(token, secretLayer.pin);
      setSecretLayer({ pin: '', otp: '', verified: true });
      setSecretMessage('Money history unlocked for this session.');
    } catch (error) {
      setSecretMessage(
        error instanceof Error ? error.message : 'Secret PIN verification failed.',
      );
    }
  };

  const handleBalanceUnlock = async (event: React.FormEvent) => {
    event.preventDefault();
    if (balancePinInput.length !== 4) {
      setBalanceMessage('Enter your 4-digit secret PIN.');
      return;
    }
    if (!token) {
      setBalanceMessage('Login required before unlocking balance.');
      return;
    }
    try {
      await api.verifyPin(token, balancePinInput);
      setBalanceUnlocked(true);
      setShowBalanceForm(false);
      setBalancePinInput('');
      setBalanceMessage('Balance unlocked.');
    } catch (error) {
      setBalanceMessage(
        error instanceof Error ? error.message : 'Unable to verify PIN.',
      );
      setBalancePinInput('');
    }
  };

  const handleAddReminder = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newReminder.trim()) return;
    setAiReminders((prev) => [newReminder.trim(), ...prev]);
    setNewReminder('');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-title">
          <button
            className="avatar"
            onClick={() => canUsePanels && setShowProfilePanel((prev) => !prev)}
            aria-label="Toggle profile"
            disabled={!canUsePanels}
          >
            👤
          </button>
          <div>
            <p className="eyebrow">User Panel</p>
            <h1>Your Console</h1>
            <p className="subtitle">
              Smart payments with AI-driven risk controls & dual confirmation
            </p>
            {user && <p className="muted">Welcome back, {user.name}</p>}
          </div>
        </div>
        <div className="header-actions">
          <button
            className={`icon-button ${showNotifications ? 'active' : ''}`}
            onClick={() => canUsePanels && setShowNotifications((prev) => !prev)}
            aria-label="Notifications"
            disabled={!canUsePanels}
          >
            🔔
          </button>
          {/* <button className="outline">AI Risk Report</button>
          <button className="primary">Launch Sandbox</button> */}
          {isAuthenticated && (
            <button 
              className="ghost" 
              onClick={clearSession}
              aria-label="Logout"
            >
              Logout
            </button>
          )}
          {dashboardLoading && <span className="sync-indicator">Syncing…</span>}
        </div>
      </header>

      {!isAuthenticated && (
        <div className="grid landing-grid">
          <section className="card span-2 hero-card">
            <p className="eyebrow">Neo banking for students</p>
            <h2>Smart payments, AI guards, dual confirmation security.</h2>
            <p className="muted">
              We combine UPI, account transfers, AI risk insights and a receiver
              confirmation layer so you never fall for campus scams.
            </p>
            <ul className="services-list">
              <li>UPI / Account payouts with behavioural AI pre-checks</li>
              <li>Receiver confirmation + trusted contacts automation</li>
              <li>Real-time notifications, device control & privacy locks</li>
            </ul>
          </section>
          <section className="card">
            <div className="section-header">
              <h2>{authMode === 'login' ? 'Login' : 'Signup'}</h2>
              <div className="segmented inline">
                {(['login', 'signup'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={authMode === mode ? 'active' : ''}
                    onClick={() => setAuthMode(mode)}
                  >
                    {mode === 'login' ? 'Login' : 'Signup'}
                  </button>
                ))}
              </div>
            </div>
            {authMode === 'login' ? (
              <form className="mini-form" onSubmit={handleLogin}>
                <input
                  placeholder="Mobile number"
                  value={loginForm.mobile}
                  onChange={(e) =>
                    setLoginForm((prev) => ({
                      ...prev,
                      mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                />
              <input
                placeholder="Password"
                type="password"
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
              />
                <button className="primary">Login securely</button>
              </form>
            ) : (
              <form className="mini-form" onSubmit={handleSignup}>
                <input
                  placeholder="Full name"
                  value={signupForm.name}
                  onChange={(e) =>
                    setSignupForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
                <input
                  placeholder="Mobile number"
                  value={signupForm.mobile}
                  onChange={(e) =>
                    setSignupForm((prev) => ({
                      ...prev,
                      mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                />
                <input
                  placeholder="College email"
                  value={signupForm.email}
                  onChange={(e) =>
                    setSignupForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
                <input
                  placeholder="Create password"
                  type="password"
                  value={signupForm.password}
                  onChange={(e) =>
                    setSignupForm((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                />
                <button className="primary">Signup & verify</button>
              </form>
            )}
            {authMessage && <p className="info">{authMessage}</p>}
          </section>
        </div>
      )}

      {isAuthenticated && !hasLinkedBank && (
        <section className="card span-2 onboarding-card">
          <h2>Registration & KYC</h2>
          <p className="muted">
            Link your bank account, set a secret PIN, and complete KYC to unlock
            the secure console.
          </p>
          <div className="registration-grid">
            <div className="block">
              <h3>Mobile + OTP</h3>
              <label>
                Mobile number
                <input
                  type="tel"
                  maxLength={10}
                  value={registration.mobile}
                  onChange={(e) =>
                    setRegistration((prev) => ({
                      ...prev,
                      mobile: e.target.value.replace(/\D/g, ''),
                      otpSent: false,
                      otpVerified: false,
                    }))
                  }
                />
              </label>
              <button 
                className="outline" 
                onClick={handleSendOtp}
                disabled={registration.otpSent || registration.mobile.length !== 10}
              >
                {registration.otpSent ? 'OTP Sent ✓' : 'Send OTP'}
              </button>
              <label>
                OTP
                <input
                  type="number"
                  maxLength={6}
                  value={registration.otp}
                  onChange={(e) =>
                    setRegistration((prev) => ({
                      ...prev,
                      otp: e.target.value.slice(0, 6),
                    }))
                  }
                  disabled={!registration.otpSent}
                />
              </label>
              <button 
                className="primary" 
                onClick={handleOtpVerify}
                disabled={!registration.otpSent || registration.otpVerified}
              >
                {registration.otpVerified ? 'Verified ✓' : 'Verify & Register'}
              </button>
              {registration.otpVerified && (
                <p className="success">Mobile verified ✔</p>
              )}
            </div>
            <div className="block">
              <h3>Link bank account</h3>
              <div className="segmented">
                {['UPI', 'Account'].map((method) => (
                  <button
                    key={method}
                    className={
                      registration.bankLinkMethod === method ? 'active' : ''
                    }
                    onClick={() =>
                      setRegistration((prev) => ({
                        ...prev,
                        bankLinkMethod: method,
                      }))
                    }
                  >
                    {method}
                  </button>
                ))}
              </div>
              {registration.bankLinkMethod === 'UPI' ? (
                <label>
                  UPI ID (Demo only - use dummy data)
                  <input
                    value={registration.upiId}
                    onChange={(e) =>
                      setRegistration((prev) => ({
                        ...prev,
                        upiId: e.target.value,
                      }))
                    }
                    placeholder="demo@bank (dummy)"
                  />
                </label>
              ) : (
                <>
                  <label>
                    Account number (Demo only - use dummy data)
                    <input
                      value={registration.accountNumber}
                      onChange={(e) =>
                        setRegistration((prev) => ({
                          ...prev,
                          accountNumber: e.target.value,
                        }))
                      }
                      placeholder="1234567890 (dummy)"
                    />
                  </label>
                  <label>
                    IFSC (Demo only - use dummy data)
                    <input
                      value={registration.ifsc}
                      onChange={(e) =>
                        setRegistration((prev) => ({
                          ...prev,
                          ifsc: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="DEMO0000001 (dummy)"
                    />
                  </label>
                </>
              )}
              <label>
                Secret PIN (4 digits)
                <input
                  type="password"
                  value={registration.secretPin}
                  onChange={(e) =>
                    setRegistration((prev) => ({
                      ...prev,
                      secretPin: e.target.value.replace(/\D/g, '').slice(0, 4),
                    }))
                  }
                />
              </label>
              <button className="outline" onClick={handleBankLink}>
                Link securely
              </button>
              {registration.bankLinked && (
                <p className="success">Bank linked ✔</p>
              )}
            </div>
            <div className="block">
              <h3>KYC upload</h3>
              <label className="file-input">
                Upload document
                <input
                  type="file"
                  onChange={(e) => handleKycUpload(e.target.files?.[0])}
                />
              </label>
              <p>Status: {registration.kycStatus}</p>
              {registration.kycDocument && (
                <p className="muted">Latest: {registration.kycDocument}</p>
              )}
              {kycMessage && <p className="info">{kycMessage}</p>}
            </div>
          </div>
          {registrationFeedback && (
            <p className="info mt">{registrationFeedback}</p>
          )}
        </section>
      )}

      {isAuthenticated && hasLinkedBank && (
        <main className="grid">
          <section className="card">
          <h2>Main Dashboard</h2>
          <div className="balance-tile">
            <div>
              <p className="eyebrow">Current balance</p>
              {balanceUnlocked ? (
                <h3>{maskedBalance}</h3>
              ) : (
                <div className="balance-locked">
                  <button
                    className="outline compact"
                    onClick={() => {
                      setShowBalanceForm((prev) => !prev);
                      setBalanceMessage('');
                    }}
                  >
                    Check your balance
                  </button>
                  {showBalanceForm && (
                    <form className="balance-form" onSubmit={handleBalanceUnlock}>
                      <input
                        type="password"
                        placeholder="Secret PIN"
                        value={balancePinInput}
                        onChange={(e) =>
                          setBalancePinInput(
                            e.target.value.replace(/\D/g, '').slice(0, 4),
                          )
                        }
                      />
                      <button className="primary compact">Unlock</button>
                    </form>
                  )}
                </div>
              )}
            </div>
            {balanceUnlocked && (
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={privacySettings.hideBalance}
                  onChange={() =>
                    setPrivacySettings((prev) => ({
                      ...prev,
                      hideBalance: !prev.hideBalance,
                    }))
                  }
                />
                <span>Hide balance</span>
              </label>
            )}
          </div>
          {balanceMessage && <p className="info">{balanceMessage}</p>}
          <div className="mini-section">
            <p className="eyebrow">Risk alerts</p>
            <ul className="alerts">
              {alerts.map((alert) => (
                <li key={alert.id} className={`alert ${alert.level}`}>
                  <div>
                    <strong>{alert.message}</strong>
                    <p className="muted">{alert.trigger}</p>
                  </div>
                  <small>{alert.timestamp}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

          <section className="card span-2">
          <div className="section-header">
            <h2>Send money</h2>
            <p className="muted">
              Mobile • UPI • Bank with AI pre-check & receiver confirmation (Demo - Use dummy data)
            </p>
          </div>
          <div className="send-grid">
            <form className="block" onSubmit={handleSendMoney}>
              {/* <label>Channel</label> */}
              <div className="segmented">
                {([ 'UPI'] as TransactionChannel[]).map(
                  (method) => (
                    <button
                      type="button"
                      key={method}
                      className={sendForm.method === method ? 'active' : ''}
                      onClick={() =>
                        setSendForm((prev) => ({ ...prev, method }))
                      }
                    >
                      {method}
                    </button>
                  ),
                )}
              </div>
              <label>
                Recipient (Demo - use dummy names)
                <input
                  value={sendForm.recipient}
                  onChange={(e) =>
                    setSendForm((prev) => ({
                      ...prev,
                      recipient: e.target.value,
                    }))
                  }
                  placeholder="John Doe / demo@upi / dummy data"
                />
              </label>
              <label>
                Amount (₹)
                <input
                  type="number"
                  value={sendForm.amount}
                  onChange={(e) =>
                    setSendForm((prev) => ({
                      ...prev,
                      amount: e.target.value,
                    }))
                  }
                />
              </label>
              <label>
                Note
                <input
                  value={sendForm.note}
                  onChange={(e) =>
                    setSendForm((prev) => ({
                      ...prev,
                      note: e.target.value,
                    }))
                  }
                  placeholder="Purpose shown to receiver"
                />
              </label>
              <label>
                Secret PIN
                <input
                  type="password"
                  value={sendSecretPin}
                  onChange={(e) =>
                    setSendSecretPin(
                      e.target.value.replace(/\D/g, '').slice(0, 4),
                    )
                  }
                  placeholder="4-digit PIN"
                />
              </label>
              <button className="primary">Initiate transfer</button>
              {sendFeedback && <p className="info">{sendFeedback}</p>}
            </form>
            <div className="block">
              <h3>AI pre-check</h3>
              {aiAssessment ? (
                <div className={`ai-card ${aiAssessment.level}`}>
                  <p className="eyebrow">{aiAssessment.level} risk</p>
                  <ul>
                    {aiAssessment.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="muted">AI summary will appear after validation</p>
              )}
              <h3>Sender confirmation layer</h3>
              {confirmationQueue.length === 0 ? (
                <p className="muted">No pending confirmations</p>
              ) : (
                <ul className="list">
                  {confirmationQueue.map((entry) => (
                    <li key={entry.id} className="list-row">
                      <div>
                        <strong>
                          {entry.recipient} • {currency.format(entry.amount)}
                        </strong>
                        <p className="muted">{entry.note}</p>
                      </div>
                      <div className="end">
                        <span className={`status ${entry.status.toLowerCase()}`}>
                          {entry.status}
                        </span>
                        {entry.status !== 'Completed' && (
                          <button
                            className="outline compact"
                            onClick={() => advanceConfirmation(entry.id)}
                          >
                            Advance
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

          <section className="card">
          <h2>Receive money</h2>
          <label className="toggle mb">
            <input
              type="checkbox"
              checked={autoAllowTrusted}
              onChange={toggleAutoAllow}
            />
            <span>Auto-allow trusted users</span>
          </label>
          <ul className="list">
            {incomingRequests.map((req) => (
              <li key={req.id} className="list-row">
      <div>
                  <strong>
                    {req.from} • {currency.format(req.amount)}
                  </strong>
                  <p className="muted">{req.reason}</p>
      </div>
                <div className="end">
                  <span className={`status ${req.status}`}>{req.status}</span>
                  {req.status === 'pending' && (
                    <div className="actions">
                      <button
                        className="outline compact"
                        onClick={() => handleRequestDecision(req.id, 'approved')}
                      >
                        Confirm
                      </button>
                      <button
                        className="ghost compact"
                        onClick={() => handleRequestDecision(req.id, 'rejected')}
                      >
                        Reject
        </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

          <section className="card span-2">
          <h2>Money history access</h2>
          <p className="muted">
            Enter secret PIN and OTP verification to reveal latest activity.
          </p>
          {secretLayer.verified ? (
            <div className="secret-control">
              <p className="success">Money history unlocked.</p>
              <button
                className="ghost compact"
                onClick={() => {
                  setSecretLayer({ pin: '', otp: '', verified: false });
                  setSecretMessage('History locked. Enter PIN to view again.');
                }}
              >
                Lock history
              </button>
            </div>
          ) : (
            <form className="secret-form" onSubmit={handleSecretAccess}>
              <input
                placeholder="Secret PIN"
                type="password"
                value={secretLayer.pin}
                onChange={(e) =>
                  setSecretLayer((prev) => ({
                    ...prev,
                    pin: e.target.value.replace(/\D/g, '').slice(0, 4),
                  }))
                }
              />
              <input
                placeholder="OTP"
                type="password"
                value={secretLayer.otp}
                onChange={(e) =>
                  setSecretLayer((prev) => ({
                    ...prev,
                    otp: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }))
                }
              />
              <button className="outline compact">Unlock history</button>
            </form>
          )}
          {secretMessage && <p className="info">{secretMessage}</p>}
          {secretLayer.verified ? (
            <div className="mini-section">
              <p className="eyebrow">Recent transactions</p>
              <ul className="list">
                {recentTransactions.slice(0, 4).map((txn) => (
                  <li key={txn.id} className="list-row">
                    <div>
                      <strong>{txn.counterparty}</strong>
                      <p className="muted">{txn.description}</p>
                    </div>
                    <div className="end">
                      <span
                        className={txn.amount < 0 ? 'debit' : 'credit'}
                      >{`${txn.amount < 0 ? '-' : '+'}${currency.format(Math.abs(txn.amount))}`}</span>
                      <small>{txn.status}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="locked-state">
              <p>History hidden until secure PIN + OTP verification.</p>
            </div>
          )}
          </section>
        </main>
      )}

      {canUsePanels && showNotifications && (
        <div className="overlay-panel notifications-panel">
          <div className="overlay-header">
            <h3>Notification Center</h3>
            <button
              className="ghost"
              onClick={() => setShowNotifications(false)}
            >
              Close
            </button>
          </div>
          <ul className="notifications">
            {notifications.map((item) => (
              <li key={item.id} className={item.unread ? 'unread' : ''}>
                <div>
                  <strong>{item.title}</strong>
                  <p className="muted">{item.detail}</p>
                </div>
                <small>{item.timestamp}</small>
              </li>
            ))}
          </ul>
        </div>
      )}

      {canUsePanels && showProfilePanel && (
        <div className="overlay-panel profile-panel">
          <div className="overlay-header">
            <h3>Profile & Settings</h3>
            <button className="ghost" onClick={() => setShowProfilePanel(false)}>
              Close
            </button>
          </div>
          <div className="profile-grid">
            <div>
              <h4>Bank accounts</h4>
              <ul className="list compact">
                {linkedAccounts.map((bank) => (
                  <li key={bank.id} className="list-row">
                    <div>
                      <strong>{bank.nickname}</strong>
                      <p className="muted">
                        {bank.accountNumber} • {bank.ifsc}
        </p>
      </div>
                    {bank.primary ? (
                      <span className="status confirmed">Primary</span>
                    ) : (
                      <button
                        className="outline compact"
                        onClick={() =>
                          setLinkedAccounts((prev) =>
                            prev.map((item) => ({
                              ...item,
                              primary: item.id === bank.id,
                            })),
                          )
                        }
                      >
                        Set primary
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>UPI PIN</h4>
              <form className="mini-form" onSubmit={handleUpiPinUpdate}>
                <input
                  placeholder="Current PIN"
                  type="password"
                  value={upiPinForm.current}
                  onChange={(e) =>
                    setUpiPinForm((prev) => ({ ...prev, current: e.target.value }))
                  }
                />
                <input
                  placeholder="New PIN"
                  type="password"
                  value={upiPinForm.next}
                  onChange={(e) =>
                    setUpiPinForm((prev) => ({ ...prev, next: e.target.value }))
                  }
                />
                <input
                  placeholder="Confirm PIN"
                  type="password"
                  value={upiPinForm.confirm}
                  onChange={(e) =>
                    setUpiPinForm((prev) => ({
                      ...prev,
                      confirm: e.target.value,
                    }))
                  }
                />
                <button className="primary compact">Update PIN</button>
              </form>
              {upiPinStatus && <p className="info">{upiPinStatus}</p>}
            </div>
            <div>
              <h4>Trusted contacts</h4>
              <ul className="list compact">
                {trustedContacts.map((contact) => (
                  <li key={contact.id} className="list-row">
                    <div>
                      <strong>{contact.name}</strong>
                      <p className="muted">{contact.phone}</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={contact.autoAllow}
                        onChange={() => handleTrustedToggle(contact.id)}
                      />
                      <span>Auto-allow</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Device management</h4>
              <ul className="list compact">
                {devices.map((device) => (
                  <li key={device.id} className="list-row">
                    <div>
                      <strong>{device.device}</strong>
                      <p className="muted">
                        {device.location} • {device.lastActive}
                      </p>
                    </div>
                    <button
                      className="ghost compact"
                      onClick={() => handleDeviceLogout(device.id)}
                    >
                      Logout
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Privacy</h4>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={privacySettings.biometric}
                  onChange={() =>
                    setPrivacySettings((prev) => ({
                      ...prev,
                      biometric: !prev.biometric,
                    }))
                  }
                />
                <span>Biometric login</span>
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={privacySettings.sessionAlerts}
                  onChange={() =>
                    setPrivacySettings((prev) => ({
                      ...prev,
                      sessionAlerts: !prev.sessionAlerts,
                    }))
                  }
                />
                <span>Session alerts</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {canUsePanels && (
        <>
          <button
            className="floating-ai-button"
            onClick={() => setShowAiDock((prev) => !prev)}
            aria-label="AI assistant"
          >
            🤖
          </button>
          {showAiDock && (
            <div className="floating-ai-panel">
              <div className="overlay-header">
                <h3>AI Risk Assistant</h3>
                <button
                  className="ghost compact"
                  onClick={() => setShowAiDock(false)}
                >
                  Close
                </button>
              </div>
              <ul className="ai-list">
                {aiHighlights.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    <p className="muted">{item.detail}</p>
                  </li>
                ))}
              </ul>
              {aiFlags.length > 0 && (
                <div className="flags">
                  <p className="eyebrow">Active flags</p>
                  <ul>
                    {aiFlags.map((flag) => (
                      <li key={flag}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
              <form className="mini-form" onSubmit={handleAddReminder}>
                <input
                  placeholder="Set reminder..."
                  value={newReminder}
                  onChange={(e) => setNewReminder(e.target.value)}
                />
                <button className="outline compact">Save reminder</button>
              </form>
              {aiReminders.length > 0 && (
                <div className="reminders">
                  <p className="eyebrow">Upcoming reminders</p>
                  <ul>
                    {aiReminders.map((reminder) => (
                      <li key={reminder}>{reminder}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="tips">
                <p className="eyebrow">Safer behaviour tips</p>
                <ul>
                  <li>Cross-check first-time senders with a short voice call.</li>
                  <li>Split high-value transfers into smaller confirmations.</li>
                  <li>Pause late-night requests unless auto rules allow.</li>
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
