import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DAILY_HOUR_SECONDS, getLogicalDayKey } from '../domain/logicalDay';
import { formatShamsiShortDate } from '../domain/shamsi';
import { PlatformEnv } from '../native/env';
import { COLORS } from '../theme/tokens';
import { FocusCore } from './FocusCore';
import { QuietHeader } from './QuietHeader';

interface RowzaneScreenProps {
  env: PlatformEnv;
}

export function RowzaneScreen({ env }: RowzaneScreenProps) {
  const nowMs = env.clock.nowMs();
  const logicalDayKey = getLogicalDayKey(nowMs);
  const shamsiDate = useMemo(
    () => formatShamsiShortDate(logicalDayKey),
    [logicalDayKey],
  );

  return (
    <SafeAreaView style={styles.safeArea} testID="rowzane-screen">
      <View style={styles.topZone}>
        <QuietHeader shamsiDate={shamsiDate} />
      </View>
      <View style={styles.middleZone}>
        <FocusCore
          remainingSeconds={DAILY_HOUR_SECONDS}
          onStartPress={() => {}}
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
