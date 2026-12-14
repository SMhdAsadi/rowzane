import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { RowzaneStateProvider } from './src/state/RowzaneState';
import { PlatformEnv, createProductionPlatformEnv } from './src/native/env';

export interface AppProps {
  env?: PlatformEnv;
}

function App({ env }: AppProps) {
  const resolvedEnv = useMemo(
    () => env ?? createProductionPlatformEnv(),
    [env],
  );

  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <StatusBar barStyle="light-content" />
      <RowzaneStateProvider env={resolvedEnv}>
        <AppNavigator />
      </RowzaneStateProvider>
    </SafeAreaProvider>
  );
}

export default App;
