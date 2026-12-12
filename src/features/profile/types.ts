/**
 * Profile details the user edited on this device. The demo sign-in service does
 * not keep changes, so these are stored locally and tied to one username.
 */
export interface ProfileOverrides {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ProfileState {
  overrides: ProfileOverrides | null;
}
