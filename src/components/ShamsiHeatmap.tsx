import React, { useCallback } from 'react';
import { FlatList, ListRenderItemInfo, StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import { HeatmapTileState, HeatmapWeekColumn } from '../domain/heatmap';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ShamsiHeatmapProps {
  weeks: HeatmapWeekColumn[];
}

const TILE_SIZE = 16;
const TILE_GAP = 5;
const COLUMN_WIDTH = TILE_SIZE + TILE_GAP;

function getTileStyle(state: HeatmapTileState) {
  switch (state) {
    case 'completed':
      return styles.tileCompleted;
    case 'today-incomplete':
      return styles.tileTodayIncomplete;
    case 'missed':
      return styles.tileMissed;
    case 'future':
      return styles.tileFuture;
  }
}

export function ShamsiHeatmap({ weeks }: ShamsiHeatmapProps) {
  const renderWeek = useCallback(
    ({ item }: ListRenderItemInfo<HeatmapWeekColumn>) => (
      <View style={styles.weekColumn} testID={`heatmap-week-${item.weekStartKey}`}>
        {item.cells.map(cell => (
          <View
            key={cell.logicalDayKey}
            style={[styles.tile, getTileStyle(cell.state)]}
            testID={`heatmap-cell-${cell.logicalDayKey}`}
            accessibilityHint={cell.state}
            accessibilityState={{ selected: cell.state === 'completed' }}
          />
        ))}
      </View>
    ),
    [],
  );

  const keyExtractor = useCallback(
    (item: HeatmapWeekColumn) => item.weekStartKey,
    [],
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<HeatmapWeekColumn> | null | undefined, index: number) => ({
      length: COLUMN_WIDTH,
      offset: COLUMN_WIDTH * index,
      index,
    }),
    [],
  );

  return (
    <View style={styles.container} testID="shamsi-heatmap">
      <Text style={styles.label}>{FA.metrics.heatmapLabel}</Text>
      <FlatList
        data={weeks}
        renderItem={renderWeek}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        horizontal
        showsHorizontalScrollIndicator={false}
        initialNumToRender={16}
        windowSize={7}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  label: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    alignSelf: 'flex-start',
    writingDirection: 'rtl',
    marginBottom: SPACING.sm,
  },
  listContent: {
    alignItems: 'center',
  },
  weekColumn: {
    width: COLUMN_WIDTH,
    gap: TILE_GAP,
    alignItems: 'center',
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: RADII.tile,
  },
  tileCompleted: {
    backgroundColor: COLORS.accent,
  },
  tileTodayIncomplete: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  tileMissed: {
    backgroundColor: COLORS.surface,
  },
  tileFuture: {
    backgroundColor: 'transparent',
  },
});
