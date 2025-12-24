export interface SendMoneyPayload {
    userId: string;
    recipient: string;
    amount: number;
    channel: string;
    note?: string;
}
export declare const sendMoney: (payload: SendMoneyPayload) => unknown;
export declare const decideRequest: (payload: {
    userId: string;
    requestId: string;
    decision: "approved" | "rejected";
}) => void;
//# sourceMappingURL=transactionService.d.ts.map