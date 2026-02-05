import { createSlice } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";
import { requestOtpThunk } from "./auth.thunk";
import { AuthState, User } from "./type";


const initialAuthState: AuthState = {
    user: null,
    loading: {
        requestOtp: false,
        verifyOtp: false,
    },
};



const authSlice = createSlice({
    name: 'auth',
    initialState: initialAuthState as AuthState,
    reducers: {},
    extraReducers: builder => {
        builder
            .addCase(requestOtpThunk.pending, state => {
                state.loading.requestOtp = true;
            })
            .addCase(requestOtpThunk.fulfilled, (state, action: PayloadAction<User>) => {
                state.loading.requestOtp = false;
                state.user = action.payload;
            });
        
    },
    
    
});

export const authReducer = authSlice.reducer;