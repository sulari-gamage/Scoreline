import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AUTH_API_BASE_URL, REQUEST_TIMEOUT_MS } from '../../config/env';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from './types';

/** DummyJSON authentication API. Only the HTTPS base URL from config is used. */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: AUTH_API_BASE_URL,
    timeout: REQUEST_TIMEOUT_MS,
    headers: { accept: 'application/json' },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    /** Simulated: DummyJSON echoes the new user but does not store it. */
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (payload) => ({
        url: '/users/add',
        method: 'POST',
        body: payload,
      }),
    }),

    /** Checks a stored token. The token is passed in explicitly, not read from state. */
    currentUser: builder.query<AuthUser, string>({
      query: (token) => ({
        url: '/auth/me',
        headers: { authorization: `Bearer ${token}` },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
