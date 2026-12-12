import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from '../store';

/** Global providers: Redux store, safe-area insets and navigation container. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NavigationContainer>{children}</NavigationContainer>
      </SafeAreaProvider>
    </Provider>
  );
}
