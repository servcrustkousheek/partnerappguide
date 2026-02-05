export interface AuthState {
    user: User | null;
    loading: {
        requestOtp: boolean;
        verifyOtp: boolean;
    };
    error?: string;
}

export interface User {
    id: string;
    name: string;
    phone: string;
}
