import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  I18nManager,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { FA } from '../copy/fa';
import {
  ShamsiHeatmapMonthRange,
  SplitHeatmapTileState,
  buildShamsiHeatmapMonth,
  getShamsiHeatmapMonthRanges,
} from '../domain/heatmap';
import { LogicalDayKey } from '../domain/logicalDay';
import {
  Glow,
  GlowTier,
  LifetimeTotal,
  PaceMetrics,
  computeGlow,
  computeLifetimeTotal,
  computePaceMetrics,
} from '../domain/metrics';
import {
  formatPersianWeekdayName,
  formatShamsiShortDate,
} from '../domain/shamsi';
import type { AppStackParamList } from '../navigation/AppNavigator';
import { ScreenShell } from '../navigation/ScreenShell';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';
import { CalmDialog } from './CalmDialog';
import { GlowOrb } from './GlowOrb';
import { GlowTierLadder } from './GlowTierLadder';
import { ShareCardPreviewModal } from './ShareCardPreviewModal';

const TILE_SIZE = 18;
const TILE_GAP = 5;
const MONTH_HEADER_HEIGHT = 24;
const MONTH_GAP = 14;
const MAX_EAGER_MONTHS = 12;
const WEEKDAY_ANCHOR_ROWS = new Set([0, 2, 4, 6]);
const TILE_HIT_SLOP = 2;
const TILE_PRESS_RETENTION_OFFSET = 8;
const HEATMAP_GRID_HEIGHT = MONTH_HEADER_HEIGHT + 7 * TILE_SIZE + 6 * TILE_GAP;

type VisibleTileState = Exclude<SplitHeatmapTileState, 'empty'>;

const PEEK_STATUS_LABELS: Record<VisibleTileState, string> = {
  completed: FA.rooznegar.statusCompleted,
  'today-incomplete': FA.rooznegar.statusTodayOpen,
  missed: FA.rooznegar.statusMissed,
};

function StatusDot({ active }: { active: boolean }) {
  return (
    <View
      style={[
        styles.statusDot,
        active ? styles.statusDotActive : styles.statusDotMuted,
      ]}
    />
  );
}

const GLOW_CARD_WARMTH: Partial<
  Record<
    GlowTier,
    { borderColor: string; stopColor: string; stopOpacity: number }
  >
> = {
  warm: {
    borderColor: 'rgba(242, 169, 59, 0.28)',
    stopColor: '#F2A93B',
    stopOpacity: 0.1,
  },
  glowing: {
    borderColor: 'rgba(255, 195, 92, 0.42)',
    stopColor: '#FFC35C',
    stopOpacity: 0.16,
  },
  radiant: {
    borderColor: 'rgba(255, 219, 133, 0.58)',
    stopColor: '#FFE08A',
    stopOpacity: 0.22,
  },
};

function GlowCardWarmthBackdrop({ tier }: { tier: GlowTier }) {
  const warmth = GLOW_CARD_WARMTH[tier];
  if (!warmth) {
    return null;
  }
  const gradientId = `rooznegar-glow-wash-${tier}`;
  return (
    <View
      pointerEvents="none"
      style={styles.glowWarmthBackdrop}
      testID={`rooznegar-glow-warmth-${tier}`}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={gradientId} cx="82%" cy="8%" r="92%">
            <Stop
              offset="0%"
              stopColor={warmth.stopColor}
              stopOpacity={warmth.stopOpacity}
            />
            <Stop offset="100%" stopColor={COLORS.surface} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#${gradientId})`} />
      </Svg>
    </View>
  );
}

function InfoTriggerButton({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.infoTrigger,
        pressed && styles.infoTriggerPressed,
      ]}
      testID={testID}
    >
      <Text style={styles.infoTriggerText}>؟</Text>
    </Pressable>
  );
}

function SummaryMetricsRow({
  glow,
  lifetimeTotal,
  onPressGlowInfo,
}: {
  glow: Glow;
  lifetimeTotal: LifetimeTotal;
  onPressGlowInfo: () => void;
}) {
  const warmth = GLOW_CARD_WARMTH[glow.tier];
  return (
    <View style={styles.summaryRow}>
      <View
        style={[
          styles.summaryCard,
          styles.glowSummaryCard,
          warmth && { borderColor: warmth.borderColor },
        ]}
        testID="rooznegar-glow-card"
      >
        <GlowCardWarmthBackdrop tier={glow.tier} />
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardLabel}>{FA.metrics.glowLabel}</Text>
          <InfoTriggerButton
            label={FA.rooznegar.glowInfoLabel}
            onPress={onPressGlowInfo}
            testID="rooznegar-glow-info-button"
          />
        </View>
        <View style={styles.glowValueRow}>
          <GlowOrb
            tier={glow.tier}
            size={34}
            testID="rooznegar-glow-emblem"
          />
          <Text style={styles.summaryValue} testID="rooznegar-glow-value">
            {FA.metrics.glowPercentage(glow.percentage)}
          </Text>
        </View>
        <Text style={styles.summarySubtext} testID="rooznegar-glow-tier">
          {FA.metrics.glowTiers[glow.tier]}
        </Text>
      </View>

      <View style={styles.summaryCard} testID="rooznegar-lifetime-card">
        <Text style={styles.cardLabel}>{FA.metrics.lifetimeTotalLabel}</Text>
        <Text style={styles.lifetimeValue} testID="rooznegar-lifetime-value">
          {FA.metrics.hoursCount(lifetimeTotal.totalHours)}
        </Text>
        <Text
          style={styles.summarySubtext}
          testID="rooznegar-lifetime-subtitle"
        >
          {lifetimeTotal.totalHours > 0 &&
          lifetimeTotal.firstCompletedShamsiDate !== null
            ? FA.metrics.sinceShamsiDate(lifetimeTotal.firstCompletedShamsiDate)
            : FA.metrics.lifetimeEmptySubtitle}
        </Text>
      </View>
    </View>
  );
}

function PaceCard({
  paceMetrics,
  onPressPaceInfo,
}: {
  paceMetrics: PaceMetrics;
  onPressPaceInfo: () => void;
}) {
  return (
    <View style={styles.card} testID="rooznegar-pace-card">
      <View style={styles.paceHeaderRow}>
        <Text style={styles.cardLabel}>{FA.metrics.paceLabel}</Text>
        <View style={styles.paceHeaderTrailing}>
          {paceMetrics.mode === 'annualized' && (
            <View style={styles.pacePill} testID="rooznegar-pace-pill">
              <Text style={styles.pacePillText}>
                {FA.metrics.paceWindowSummary(
                  paceMetrics.completedInWindow,
                  paceMetrics.windowDays,
                )}
              </Text>
            </View>
          )}
          <InfoTriggerButton
            label={FA.rooznegar.paceInfoLabel}
            onPress={onPressPaceInfo}
            testID="rooznegar-pace-info-button"
          />
        </View>
      </View>

      <Text style={styles.paceValue} testID="rooznegar-pace-value">
        {paceMetrics.mode === 'calibration'
          ? FA.metrics.calibrationFull(paceMetrics.elapsedDays)
          : FA.metrics.annualizedPace(paceMetrics.hoursPerYear)}
      </Text>

      <Text
        style={styles.metricExplanation}
        testID="rooznegar-pace-explanation"
      >
        {paceMetrics.mode === 'calibration'
          ? FA.rooznegar.paceCalibrationNote
          : FA.rooznegar.paceAnnualizedNote(paceMetrics.windowDays)}
      </Text>
    </View>
  );
}

function HeatmapPeekBar({
  dayKey,
  status,
}: {
  dayKey: LogicalDayKey;
  status: VisibleTileState;
}) {
  return (
    <View style={styles.peekBar} testID="heatmap-peek-bar">
      <View style={styles.peekPrimary}>
        <StatusDot active={status === 'completed'} />
        <Text style={styles.peekDate} testID="heatmap-peek-date">
          {formatShamsiShortDate(dayKey)}
        </Text>
        <Text style={styles.peekSeparator}>·</Text>
        <Text
          style={[
            styles.peekStatus,
            status === 'completed' && styles.peekStatusCompleted,
          ]}
          testID="heatmap-peek-status"
        >
          {PEEK_STATUS_LABELS[status]}
        </Text>
      </View>
      <Text style={styles.peekWeekday} testID="heatmap-peek-weekday">
        {formatPersianWeekdayName(dayKey)}
      </Text>
    </View>
  );
}

const HeatmapTile = React.memo(function HeatmapTileImpl({
  logicalDayKey,
  state,
  selected,
  onPress,
}: {
  logicalDayKey: LogicalDayKey;
  state: VisibleTileState;
  selected: boolean;
  onPress: (dayKey: LogicalDayKey) => void;
}) {
  return (
    <Pressable
      onPress={() => onPress(logicalDayKey)}
      hitSlop={TILE_HIT_SLOP}
      pressRetentionOffset={TILE_PRESS_RETENTION_OFFSET}
      accessibilityRole="button"
      accessibilityLabel={PEEK_STATUS_LABELS[state]}
      accessibilityState={{ selected }}
      style={
        selected
          ? [styles.tile, TILE_STATE_STYLES[state], styles.tileSelected]
          : [styles.tile, TILE_STATE_STYLES[state]]
      }
      testID={`rooznegar-heatmap-cell-${logicalDayKey}`}
    />
  );
});

function HeatmapMonthGap() {
  return <View style={styles.monthGap} />;
}

const FullShamsiHeatmap = React.memo(function FullShamsiHeatmapImpl({
  monthRanges,
  completedSet,
  todayKey,
}: {
  monthRanges: ShamsiHeatmapMonthRange[];
  completedSet: Set<LogicalDayKey>;
  todayKey: LogicalDayKey;
}) {
  const [selectedDayKey, setSelectedDayKey] = useState<LogicalDayKey | null>(
    null,
  );
  const [gridReady, setGridReady] = useState(false);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const hasAnchoredScrollRef = useRef(false);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setGridReady(true);
    });
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleHeatmapContentSizeChange = useCallback(() => {
    if (!I18nManager.isRTL && !hasAnchoredScrollRef.current) {
      hasAnchoredScrollRef.current = true;
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }
  }, []);

  const handleTilePress = useCallback((dayKey: LogicalDayKey) => {
    setSelectedDayKey(prev => (prev === dayKey ? null : dayKey));
  }, []);

  const peekDayKey =
    selectedDayKey !== null && selectedDayKey <= todayKey
      ? selectedDayKey
      : todayKey;

  const peekStatus: VisibleTileState = completedSet.has(peekDayKey)
    ? 'completed'
    : peekDayKey === todayKey
    ? 'today-incomplete'
    : 'missed';

  const virtualMonths = useMemo(() => {
    if (monthRanges.length <= MAX_EAGER_MONTHS) {
      return null;
    }

    // FlatList's offset calculations follow the native layout direction.
    const ranges = I18nManager.isRTL ? monthRanges : [...monthRanges].reverse();
    let offset = 0;
    return ranges.map((range, index) => {
      const width = Math.max(
        60,
        range.weekCount * (TILE_SIZE + TILE_GAP) - TILE_GAP,
      );
      const layout = { index, offset, length: width };
      offset += width + MONTH_GAP;
      return { range, layout };
    });
  }, [monthRanges]);

  function renderMonth(range: ShamsiHeatmapMonthRange, width?: number) {
    const month = buildShamsiHeatmapMonth(range, todayKey, completedSet);
    return (
      <View
        key={`${month.year}-${month.month}`}
        style={[styles.monthBlock, width !== undefined && { width }]}
        testID={`rooznegar-heatmap-month-${month.year}-${month.month}`}
      >
        <Text
          style={styles.monthHeader}
          testID={`rooznegar-month-header-${month.year}-${month.month}`}
        >
          {month.label}
        </Text>
        <View style={styles.weeksRow}>
          {month.weeks.map(week => (
            <View key={week.weekStartKey} style={styles.weekCol}>
              {week.cells.map(cell =>
                cell.state === 'empty' ? (
                  <View
                    key={cell.logicalDayKey}
                    style={[styles.tile, styles.tileEmpty]}
                    testID={`rooznegar-heatmap-empty-${cell.logicalDayKey}`}
                  />
                ) : (
                  <HeatmapTile
                    key={cell.logicalDayKey}
                    logicalDayKey={cell.logicalDayKey}
                    state={cell.state}
                    selected={selectedDayKey === cell.logicalDayKey}
                    onPress={handleTilePress}
                  />
                ),
              )}
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card} testID="rooznegar-heatmap-card">
      <HeatmapPeekBar dayKey={peekDayKey} status={peekStatus} />

      <View style={styles.heatmapBody}>
        <View
          style={styles.weekdayAnchorsCol}
          testID="rooznegar-weekday-anchors"
        >
          <View style={styles.monthHeaderSpacer} />
          <View style={styles.weekCol}>
            {FA.metrics.weekdayShort.map((letter, rowIndex) => (
              <View key={letter} style={styles.weekdayAnchorBox}>
                {WEEKDAY_ANCHOR_ROWS.has(rowIndex) && (
                  <Text style={styles.weekdayAnchorText}>{letter}</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        {!gridReady ? (
          <View style={styles.heatmapPlaceholder} />
        ) : virtualMonths ? (
          <FlatList
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            data={virtualMonths}
            initialScrollIndex={
              I18nManager.isRTL ? 0 : virtualMonths.length - 1
            }
            keyExtractor={({ range }) => range.lastDayKey}
            getItemLayout={(_, index) => virtualMonths[index].layout}
            renderItem={({ item }) =>
              renderMonth(item.range, item.layout.length)
            }
            ItemSeparatorComponent={HeatmapMonthGap}
            style={I18nManager.isRTL ? styles.rtl : styles.ltr}
            testID="rooznegar-heatmap-scroll"
          />
        ) : (
          <ScrollView
            ref={scrollViewRef}
            horizontal
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            onContentSizeChange={handleHeatmapContentSizeChange}
            contentContainerStyle={styles.monthsScrollContent}
            testID="rooznegar-heatmap-scroll"
          >
            {monthRanges.map(range => renderMonth(range))}
          </ScrollView>
        )}
      </View>

      <View style={styles.legendRow} testID="rooznegar-heatmap-legend">
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendTile, styles.tileCompleted]} />
            <Text style={styles.legendLabel}>
              {FA.rooznegar.legendCompleted}
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendTile, styles.tileTodayIncomplete]} />
            <Text style={styles.legendLabel}>{FA.rooznegar.legendToday}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendTile, styles.tileMissed]} />
            <Text style={styles.legendLabel}>{FA.rooznegar.legendEmpty}</Text>
          </View>
        </View>
        <Text style={styles.legendHint}>{FA.rooznegar.tapToPeekHint}</Text>
      </View>
    </View>
  );
});

function LogicalDayNote() {
  return (
    <View style={styles.card} testID="rooznegar-logical-day-note">
      <Text style={styles.noteText}>
        <Text style={styles.noteLead}>{FA.rooznegar.logicalDayNoteLead}</Text>{' '}
        {FA.rooznegar.logicalDayNoteBody}
      </Text>
    </View>
  );
}

export function RooznegarScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Rooznegar'>) {
  const { persistedState, timerView } = useRowzaneState();
  const todayKey = timerView.displayLogicalDayKey;
  const [infoDialog, setInfoDialog] = useState<'glow' | 'pace' | null>(null);
  const [sharePreviewVisible, setSharePreviewVisible] = useState(false);

  const glow = useMemo(
    () => computeGlow(persistedState.completedDays, todayKey),
    [persistedState.completedDays, todayKey],
  );

  const lifetimeTotal = useMemo(
    () => computeLifetimeTotal(persistedState.completedDays),
    [persistedState.completedDays],
  );

  const paceMetrics = useMemo(
    () => computePaceMetrics(persistedState.completedDays, todayKey),
    [persistedState.completedDays, todayKey],
  );

  const monthRanges = useMemo(
    () => getShamsiHeatmapMonthRanges(persistedState.completedDays, todayKey),
    [persistedState.completedDays, todayKey],
  );

  const completedSet = useMemo(
    () => new Set(persistedState.completedDays),
    [persistedState.completedDays],
  );

  const openFullGuide = useCallback(() => {
    setInfoDialog(null);
    navigation.navigate('Rules');
  }, [navigation]);

  const canShare = persistedState.completedDays.length > 0;
  const shareAccessory = canShare ? (
    <Pressable
      onPress={() => setSharePreviewVisible(true)}
      accessibilityRole="button"
      accessibilityLabel={FA.shareCard.shareAction}
      android_ripple={{ color: COLORS.border }}
      style={({ pressed }) => [
        styles.headerShareButton,
        pressed && styles.infoTriggerPressed,
      ]}
      testID="rooznegar-share-button"
    >
      <Svg width={16} height={16} viewBox="0 0 24 24" accessible={false}>
        <Path
          d="M12 3v12m0-12-4 4m4-4 4 4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"
          fill="none"
          stroke={COLORS.accent}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={styles.headerShareText}>{FA.shareCard.shareAction}</Text>
    </Pressable>
  ) : undefined;

  return (
    <ScreenShell
      title={FA.metrics.heatmapLabel}
      titleTestID="rooznegar-title"
      onBack={navigation.goBack}
      headerAccessory={shareAccessory}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        testID="rooznegar-screen"
      >
        <SummaryMetricsRow
          glow={glow}
          lifetimeTotal={lifetimeTotal}
          onPressGlowInfo={() => setInfoDialog('glow')}
        />
        <PaceCard
          paceMetrics={paceMetrics}
          onPressPaceInfo={() => setInfoDialog('pace')}
        />
        <FullShamsiHeatmap
          monthRanges={monthRanges}
          completedSet={completedSet}
          todayKey={todayKey}
        />
        <LogicalDayNote />
      </ScrollView>

      <CalmDialog
        visible={infoDialog === 'glow'}
        title={FA.rooznegar.glowDialogTitle}
        body={FA.rooznegar.glowDialogBody}
        confirmLabel={FA.rooznegar.closeDialogButton}
        cancelLabel={FA.rooznegar.openGuideButton}
        onConfirm={() => setInfoDialog(null)}
        onCancel={openFullGuide}
        testID="rooznegar-glow-dialog"
      >
        <GlowTierLadder currentTier={glow.tier} mode="compact" />
      </CalmDialog>

      <CalmDialog
        visible={infoDialog === 'pace'}
        title={FA.rooznegar.paceDialogTitle}
        body={FA.rooznegar.paceDialogBody}
        confirmLabel={FA.rooznegar.closeDialogButton}
        cancelLabel={FA.rooznegar.openGuideButton}
        onConfirm={() => setInfoDialog(null)}
        onCancel={openFullGuide}
        testID="rooznegar-pace-dialog"
      />

      <ShareCardPreviewModal
        visible={sharePreviewVisible && canShare}
        completedDays={persistedState.completedDays}
        todayKey={todayKey}
        onClose={() => setSharePreviewVisible(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    direction: 'rtl',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  summaryRow: {
    direction: 'rtl',
    flexDirection: 'row',
    gap: SPACING.md,
  },
  summaryCard: {
    flex: 1,
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: SPACING.md,
    alignItems: 'flex-start',
    gap: SPACING.xs,
  },
  glowSummaryCard: {
    overflow: 'hidden',
  },
  glowWarmthBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  cardLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  cardHeaderRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  infoTrigger: {
    width: 24,
    height: 24,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTriggerPressed: {
    opacity: 0.72,
  },
  infoTriggerText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  headerShareButton: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: SPACING.sm + 4,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.button,
  },
  headerShareText: {
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  glowValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
  },
  statusDotActive: {
    backgroundColor: COLORS.accent,
  },
  statusDotMuted: {
    backgroundColor: COLORS.border,
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 22,
    writingDirection: 'rtl',
  },
  lifetimeValue: {
    color: COLORS.accent,
    fontFamily: FONTS.bold,
    fontSize: 22,
    writingDirection: 'rtl',
    marginTop: 2,
  },
  summarySubtext: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 18,
    writingDirection: 'rtl',
  },
  paceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  paceHeaderTrailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pacePill: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
  },
  pacePillText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  paceValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 22,
    writingDirection: 'rtl',
  },
  metricExplanation: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 21,
    writingDirection: 'rtl',
  },
  peekBar: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  peekPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  peekDate: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    writingDirection: 'rtl',
  },
  peekSeparator: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
  },
  peekStatus: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  peekStatusCompleted: {
    color: COLORS.accent,
  },
  peekWeekday: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  heatmapBody: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  heatmapPlaceholder: {
    flex: 1,
    height: HEATMAP_GRID_HEIGHT,
  },
  weekdayAnchorsCol: {
    alignItems: 'center',
  },
  monthHeaderSpacer: {
    height: MONTH_HEADER_HEIGHT,
  },
  weekdayAnchorBox: {
    height: TILE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekdayAnchorText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: TILE_SIZE,
    writingDirection: 'rtl',
  },
  monthsScrollContent: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: MONTH_GAP,
  },
  rtl: { direction: 'rtl' },
  ltr: { direction: 'ltr' },
  monthGap: { width: MONTH_GAP },
  monthBlock: {
    direction: 'rtl',
    alignItems: 'flex-start',
  },
  monthHeader: {
    height: MONTH_HEADER_HEIGHT,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
  },
  weeksRow: {
    flexDirection: 'row',
    gap: TILE_GAP,
  },
  weekCol: {
    gap: TILE_GAP,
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
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  tileMissed: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tileEmpty: {
    backgroundColor: 'transparent',
  },
  tileSelected: {
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
  },
  legendRow: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    flexWrap: 'wrap',
  },
  legendItems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  legendTile: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },
  legendLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  legendHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  noteText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 20,
    writingDirection: 'rtl',
  },
  noteLead: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
  },
});

const TILE_STATE_STYLES: Record<VisibleTileState, ViewStyle> = {
  completed: styles.tileCompleted,
  'today-incomplete': styles.tileTodayIncomplete,
  missed: styles.tileMissed,
};
