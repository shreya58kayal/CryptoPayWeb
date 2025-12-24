export declare const fetchDashboard: (userId: string) => {
    balance: number;
    autoAllowTrusted: boolean;
    accounts: {
        id: any;
        nickname: any;
        accountNumber: string | undefined;
        ifsc: string | undefined;
        upiId: string | undefined;
        primary: boolean;
    }[];
    transactions: {
        id: any;
        amount: number;
        direction: any;
        counterparty: any;
        description: any;
        date: any;
        status: any;
        channel: any;
    }[];
    requests: {
        id: any;
        from: any;
        amount: number;
        reason: any;
        status: any;
        channel: any;
        isTrusted: boolean;
    }[];
    notifications: {
        id: any;
        type: any;
        title: any;
        detail: any;
        timestamp: any;
        unread: boolean;
    }[];
    alerts: {
        id: any;
        level: any;
        message: any;
        trigger: any;
        timestamp: any;
    }[];
    trustedContacts: {
        id: any;
        name: any;
        phone: any;
        autoAllow: boolean;
    }[];
    devices: {
        id: any;
        device: any;
        location: any;
        lastActive: any;
        trusted: boolean;
    }[];
};
//# sourceMappingURL=dashboardService.d.ts.map