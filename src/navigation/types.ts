import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { LeagueId } from '../features/teams/leagues';

/** Screens shown before sign-in. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/** Home tab stack. Details receives only the team ID and loads its own data. */
export type HomeStackParamList = {
  Home: undefined;
  League: { leagueId: LeagueId };
  Details: { teamId: string };
  Player: { playerId: string };
};

/** Favourites tab stack. Also opens saved leagues, teams and players by ID. */
export type FavouritesStackParamList = {
  Favourites: undefined;
  League: { leagueId: LeagueId };
  Details: { teamId: string };
  Player: { playerId: string };
};

/** Profile tab stack: the profile, its edit page, and settings. */
export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
};

/** Bottom tabs. Each tab hosts its own stack. */
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = NativeStackScreenProps<
  HomeStackParamList,
  T
>;

export type FavouritesStackScreenProps<T extends keyof FavouritesStackParamList> =
  NativeStackScreenProps<FavouritesStackParamList, T>;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> = NativeStackScreenProps<
  ProfileStackParamList,
  T
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = BottomTabScreenProps<
  MainTabParamList,
  T
>;
