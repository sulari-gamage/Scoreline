import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import { UserHeaderActions } from '../features/auth/components/UserHeaderActions';
import { DetailsScreen } from '../features/teams/screens/DetailsScreen';
import { HomeScreen } from '../features/teams/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { colors, minTouchTarget } from '../theme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();

/** Defined once at module level so React does not recreate these components on each render. */
function renderUserHeaderActions() {
  return <UserHeaderActions />;
}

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

const stackScreenOptions = {
  headerTintColor: colors.primary,
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
} as const;

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Scoreline', headerRight: renderUserHeaderActions }}
      />
      <HomeStack.Screen name="Details" options={{ title: 'Team details' }}>
        {({ route }) => <DetailsScreen teamId={route.params.teamId} />}
      </HomeStack.Screen>
    </HomeStack.Navigator>
  );
}

function FavouritesStackNavigator() {
  return (
    <FavouritesStack.Navigator screenOptions={stackScreenOptions}>
      <FavouritesStack.Screen name="Favourites" component={FavouritesScreen} options={{ title: 'Favourites' }} />
      <FavouritesStack.Screen name="Details" options={{ title: 'Team details' }}>
        {({ route }) => <DetailsScreen teamId={route.params.teamId} />}
      </FavouritesStack.Screen>
    </FavouritesStack.Navigator>
  );
}

/** Signed-in area: bottom tabs for Home and Favourites, each with its own stack. */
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
    </Tab.Navigator>
  );
}
