import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatShamsiShortDate } from '../domain/shamsi';
import {
  deriveTimerView,
  pauseSitting,
  reconcileState,
  startOrResumeSitting,
} from '../domain/timer';
import { PlatformEnv } from '../native/env';
import { loadPersistedState, savePersistedState } from '../storage/mmkv';
import { PersistedState } from '../storage/schema';
import { COLORS } from '../theme/tokens';
import { FocusCore } from './FocusCore';
import { QuietHeader } from './QuietHeader';

interface RowzaneScreenProps {
  env: PlatformEnv;
}

export function RowzaneScreen({ env }: RowzaneScreenProps) {
  const [nowMs, setNowMs] = useState<number>(() => env.clock.nowMs());
  const [persistedState, setPersistedState] = useState<PersistedState>(() => {
    const loaded = loadPersistedState(env.storage);
    const reconciled = reconcileState(loaded, env.clock.nowMs());
    if (reconciled.changed) {
      savePersistedState(env.storage, reconciled.state);
    }
    return reconciled.state;
  });

  const syncWithClock = useCallback(() => {
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    setPersistedState(prev => {
      const reconciled = reconcileState(prev, currentNow);
      if (reconciled.changed) {
        savePersistedState(env.storage, reconciled.state);
        return reconciled.state;
      }
      return prev;
    });
  }, [env]);

  useEffect(() => {
    const unsubTick = env.clock.subscribeTick(syncWithClock, 500);
    const unsubFg = env.clock.subscribeForeground(syncWithClock);
    return () => {
      unsubTick();
      unsubFg();
    };
  }, [env, syncWithClock]);

  const timerView = useMemo(
    () => deriveTimerView(persistedState, nowMs),
    [persistedState, nowMs],
  );

  const shamsiDate = useMemo(
    () => formatShamsiShortDate(timerView.displayLogicalDayKey),
    [timerView.displayLogicalDayKey],
  );

  const handlePrimaryPress = useCallback(() => {
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    setPersistedState(prev => {
      const next =
        timerView.phase === 'running'
          ? pauseSitting(prev, currentNow)
          : startOrResumeSitting(prev, currentNow);
      savePersistedState(env.storage, next);
      return next;
    });
  }, [env, timerView.phase]);

  return (
    <SafeAreaView style={styles.safeArea} testID="rowzane-screen">
      <View style={styles.topZone}>
        <QuietHeader shamsiDate={shamsiDate} />
      </View>
      <View style={styles.middleZone}>
        <FocusCore
          phase={timerView.phase}
          remainingSeconds={timerView.remainingSeconds}
          onPrimaryPress={handlePrimaryPress}
        />
      </View>
      <View style={styles.bottomZone} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topZone: {
    flex: 1,
    justifyContent: 'center',
  },
  middleZone: {
    flex: 5,
    justifyContent: 'center',
  },
  bottomZone: {
    flex: 4,
  },
});
