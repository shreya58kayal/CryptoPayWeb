export interface UserRecord {
    id: string;
    name: string;
    email: string;
    mobile: string;
    hasLinkedBank: boolean;
    autoAllowTrusted: boolean;
}
export declare const createUser: (payload: {
    name: string;
    email: string;
    mobile: string;
    password: string;
}) => UserRecord;
export declare const findUserByMobile: (mobile: string) => any;
export declare const getUserById: (id: string) => any;
export declare const linkBankAccount: (params: {
    userId: string;
    nickname: string;
    accountNumber?: string;
    ifsc?: string;
    upiId?: string;
    secretPin: string;
}) => void;
export declare const verifySecretPin: (userId: string, pin: string) => boolean;
export declare const toSafeUser: (row: any) => UserRecord;
export declare const setAutoAllowTrusted: (userId: string, value: boolean) => void;
//# sourceMappingURL=userService.d.ts.map