/** Public profile of the signed-in user. Never includes the password. */
export interface AuthUser {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
}

/** Session held in memory. The token is also stored in the Keychain. */
export interface AuthSession {
  user: AuthUser;
  accessToken: string;
}
