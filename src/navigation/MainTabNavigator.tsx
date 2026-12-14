import React, { useMemo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import { AppHeader } from '../components/layout/AppHeader';
import { HeaderProfileButton } from '../features/profile/components/HeaderProfileButton';
import { DetailsScreen } from '../features/teams/screens/DetailsScreen';
import { HomeScreen } from '../features/teams/screens/HomeScreen';
import { getLeague } from '../features/teams/leagues';
import { LeagueScreen } from '../features/teams/screens/LeagueScreen';
import { PlayerScreen } from '../features/teams/screens/PlayerScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { minTouchTarget, spacing, useTheme } from '../theme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
  ProfileStackParamList,
} from './types';

/** Height of the bottom tab bar above the system navigation area. */
const TAB_BAR_HEIGHT = 68;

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

/** Header for the main pages: the app header replaces the title and the profile shortcut is dropped. */
const mainPageHeaderOptions = {
  headerTitle: () => <AppHeader />,
  headerRight: () => null,
};

/** Shared header settings in the active theme. Every stack page shows the profile shortcut on the right. */
function useStackScreenOptions() {
  const { colors } = useTheme();
  return useMemo(
    () => ({
      headerTintColor: colors.primary,
      headerShadowVisible: false,
      headerRight: () => <HeaderProfileButton />,
      contentStyle: { backgroundColor: colors.background },
    }),
    [colors],
  );
}

/** The league page's header shows the league's name. */
const leagueScreenOptions = ({ route }: { route: { params: { leagueId: string } } }) => ({
  title: getLeague(route.params.leagueId).name,
});

function HomeStackNavigator() {
  const screenOptions = useStackScreenOptions();
  return (
    <HomeStack.Navigator screenOptions={screenOptions}>
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen name="League" options={leagueScreenOptions}>
        {({ route, navigation }) => (
          <LeagueScreen
            leagueId={route.params.leagueId}
            onTeamPress={(teamId) => navigation.navigate('Details', { teamId })}
          />
        )}
      </HomeStack.Screen>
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
  const screenOptions = useStackScreenOptions();
  return (
    <FavouritesStack.Navigator screenOptions={screenOptions}>
      <FavouritesStack.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={mainPageHeaderOptions}
      />
      <FavouritesStack.Screen name="League" options={leagueScreenOptions}>
        {({ route, navigation }) => (
          <LeagueScreen
            leagueId={route.params.leagueId}
            onTeamPress={(teamId) => navigation.navigate('Details', { teamId })}
          />
        )}
      </FavouritesStack.Screen>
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
  const screenOptions = useStackScreenOptions();
  return (
    <ProfileStack.Navigator screenOptions={screenOptions}>
      <ProfileStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={mainPageHeaderOptions}
      />
      <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit profile' }} />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </ProfileStack.Navigator>
  );
}

/** Signed-in area: bottom tabs for Home, Favourites and Profile, each with its own stack. */
export function MainTabNavigator() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        // Leaving a tab clears its inner pages, so going back to it always opens its main page.
        // Tapping the tab you are already on does the same (built-in behaviour).
        popToTopOnBlur: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: spacing.sm,
        },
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
