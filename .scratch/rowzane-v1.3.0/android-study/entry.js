import React from 'react';
import { AppRegistry, Linking } from 'react-native';
import App from './App';
import { createProductionPlatformEnv } from './src/native/env';
import { getLogicalDayKey } from './src/domain/logicalDay';
import { createEmptyPersistedState } from './src/storage/schema';
import { savePersistedState } from './src/storage/mmkv';

function Study() {
  const [env, setEnv] = React.useState(null);
  React.useEffect(() => {
    Linking.getInitialURL().then(url => {
      const platform = createProductionPlatformEnv();
      const match = /^lens:\/\/(run|pause)\/(\d+)$/.exec(url || '');
      if (match) {
        const now = Date.now();
        const remaining = Math.min(3600, Number(match[2]));
        savePersistedState(platform.storage, {
          ...createEmptyPersistedState(),
          welcomeShown: true,
          keepScreenAwake: true,
          activeDay: {
            logicalDayKey: getLogicalDayKey(now),
            accumulatedSeconds: 3600 - remaining,
            activeSittingStartMs: match[1] === 'run' ? now : null,
          },
        });
      }
      setEnv(platform);
    });
  }, []);
  return env ? <App env={env} /> : null;
}
AppRegistry.registerComponent('Rowzane', () => Study);
