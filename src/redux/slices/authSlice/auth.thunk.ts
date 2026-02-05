import { createAsyncThunk } from "@reduxjs/toolkit";
import { User } from "./type";
import axios from "axios";

export const requestOtpThunk = createAsyncThunk<
    User, // Return type
    { phone: string }, // Argument type
    { rejectValue: string } // Rejection type
>(
    'auth/requestOtp',
    async ({ phone }, { rejectWithValue }) => {
        try {
            const res = await axios.post('/auth/otp', { phone });
            return res.data as User;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);
