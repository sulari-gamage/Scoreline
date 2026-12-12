import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import { HeaderProfileButton } from '../features/profile/components/HeaderProfileButton';
import { DetailsScreen } from '../features/teams/screens/DetailsScreen';
import { HomeScreen } from '../features/teams/screens/HomeScreen';
import { LeagueScreen } from '../features/teams/screens/LeagueScreen';
import { PlayerScreen } from '../features/teams/screens/PlayerScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';
import { colors, minTouchTarget } from '../theme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
  ProfileStackParamList,
} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

interface TabIconProps {
  color: string;
  size: number;
}

function HomeTabIcon({ color, size }: TabIconProps) {
  return <Feather name="home" color={color} size={size} />;
}

function FavouritesTabIcon({ color, size }: TabIconProps) {
  return <Feather name="heart" color={color} size={size} />;
}

function ProfileTabIcon({ color, size }: TabIconProps) {
  return <Feather name="user" color={color} size={size} />;
}

/** Shared header settings. Every stack page shows the profile shortcut on the right. */
const stackScreenOptions = {
  headerTintColor: colors.primary,
  headerShadowVisible: false,
  headerRight: () => <HeaderProfileButton />,
  contentStyle: { backgroundColor: colors.background },
} as const;

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen name="League" component={LeagueScreen} options={{ title: 'League' }} />
      <HomeStack.Screen name="Details" options={{ title: 'Team details' }}>
        {({ route, navigation }) => (
          <DetailsScreen
            teamId={route.params.teamId}
            onPlayerPress={(playerId) => navigation.navigate('Player', { playerId })}
          />
        )}
      </HomeStack.Screen>
      <HomeStack.Screen name="Player" options={{ title: 'Player details' }}>
        {({ route }) => <PlayerScreen playerId={route.params.playerId} />}
      </HomeStack.Screen>
    </HomeStack.Navigator>
  );
}

function FavouritesStackNavigator() {
  return (
    <FavouritesStack.Navigator screenOptions={stackScreenOptions}>
      <FavouritesStack.Screen name="Favourites" component={FavouritesScreen} options={{ title: 'Favourites' }} />
      <FavouritesStack.Screen name="Details" options={{ title: 'Team details' }}>
        {({ route, navigation }) => (
          <DetailsScreen
            teamId={route.params.teamId}
            onPlayerPress={(playerId) => navigation.navigate('Player', { playerId })}
          />
        )}
      </FavouritesStack.Screen>
      <FavouritesStack.Screen name="Player" options={{ title: 'Player details' }}>
        {({ route }) => <PlayerScreen playerId={route.params.playerId} />}
      </FavouritesStack.Screen>
    </FavouritesStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
      <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit profile' }} />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </ProfileStack.Navigator>
  );
}

/** Signed-in area: bottom tabs for Home, Favourites and Profile, each with its own stack. */
export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface },
        tabBarItemStyle: { minHeight: minTouchTarget },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Home',
          tabBarIcon: HomeTabIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{
          title: 'Favourites',
          tabBarIcon: FavouritesTabIcon,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          title: 'Profile',
          tabBarIcon: ProfileTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}
