import React from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from '../store';
import { AppThemeContainer } from './AppThemeContainer';

/** Global providers: Redux store, safe-area insets, and the theme with navigation. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppThemeContainer>{children}</AppThemeContainer>
      </SafeAreaProvider>
    </Provider>
  );
}
