import { FA } from '../copy/fa';
import {
  HeatmapTileState,
  buildCurrentShamsiWeek,
  buildHeatmapWeeks,
} from './heatmap';
import { LogicalDayKey } from './logicalDay';
import {
  Glow,
  GlowTier,
  computeGlow,
  computeLifetimeTotal,
  computePaceMetrics,
} from './metrics';
import { formatShamsiDateWithYear } from './shamsi';

export type ShareCardAspect = '4:5' | '9:16';
export type ShareCardHeaderKind = 'milestone' | 'radiant' | 'default';

export interface ShareCardHeader {
  kind: ShareCardHeaderKind;
  badge: string;
  subtitle: string;
}

export interface ShareCardPayload {
  aspect: ShareCardAspect;
  headerKind: ShareCardHeaderKind;
  headerBadge: string;
  headerSubtitle: string;
  glowPercentage: number;
  glowPercentageLabel: string;
  glowTier: GlowTier;
  glowTierLabel: string;
  glowSummaryLabel: string;
  lifetimeLabel: string;
  lifetimeValue: string;
  lifetimeSubtitle: string;
  paceLabel: string;
  paceValue: string;
  paceSubtitle: string;
  heatmapLabel: string;
  heatmapMode: 'week' | 'weeks';
  weekdayShort: readonly string[];
  weekTiles: readonly HeatmapTileState[];
  weeksGrid: readonly (readonly HeatmapTileState[])[];
  footerText: string;
  appName: string;
}

const FIXED_MILESTONES = new Set([7, 30, 50, 100, 200, 365]);
const SHARE_CARD_TRAILING_WEEKS = 12;

export function isCompletedDayMilestone(totalHours: number): boolean {
  if (FIXED_MILESTONES.has(totalHours)) {
    return true;
  }
  return totalHours > 365 && (totalHours - 365) % 100 === 0;
}

export function resolveShareCardHeader(
  totalHours: number,
  glow: Glow,
  todayKey: LogicalDayKey,
): ShareCardHeader {
  const shamsiDate = formatShamsiDateWithYear(todayKey);

  if (isCompletedDayMilestone(totalHours)) {
    if (totalHours === 7) {
      return {
        kind: 'milestone',
        badge: FA.shareCard.milestoneSevenBadge,
        subtitle: FA.shareCard.milestoneSevenSubtitle,
      };
    }
    if (totalHours >= 100) {
      return {
        kind: 'milestone',
        badge: FA.shareCard.milestoneHoursBadge(totalHours),
        subtitle: shamsiDate,
      };
    }
    return {
      kind: 'milestone',
      badge: FA.shareCard.milestoneDaysBadge(totalHours),
      subtitle: shamsiDate,
    };
  }

  if (glow.tier === 'radiant') {
    return {
      kind: 'radiant',
      badge: FA.shareCard.radiantBadge,
      subtitle: shamsiDate,
    };
  }

  return {
    kind: 'default',
    badge: FA.shareCard.defaultBadge,
    subtitle: shamsiDate,
  };
}

export function buildShareCardPayload(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
  aspect: ShareCardAspect,
): ShareCardPayload {
  const glow = computeGlow(completedDays, todayKey);
  const lifetime = computeLifetimeTotal(completedDays);
  const pace = computePaceMetrics(completedDays, todayKey);
  const header = resolveShareCardHeader(lifetime.totalHours, glow, todayKey);

  const glowTierLabel = FA.metrics.glowTiers[glow.tier];
  const isCalibration = pace.mode === 'calibration';

  const weekTiles = buildCurrentShamsiWeek(completedDays, todayKey).map(
    cell => cell.state,
  );
  const weeksGrid = isCalibration
    ? []
    : buildHeatmapWeeks(completedDays, todayKey, SHARE_CARD_TRAILING_WEEKS)
        .slice(0, SHARE_CARD_TRAILING_WEEKS)
        .map(week => week.cells.map(cell => cell.state));

  return {
    aspect,
    headerKind: header.kind,
    headerBadge: header.badge,
    headerSubtitle: header.subtitle,
    glowPercentage: glow.percentage,
    glowPercentageLabel: FA.metrics.glowPercentage(glow.percentage),
    glowTier: glow.tier,
    glowTierLabel,
    glowSummaryLabel: FA.shareCard.glowSummary(glowTierLabel),
    lifetimeLabel: FA.metrics.lifetimeTotalLabel,
    lifetimeValue: FA.metrics.hoursCount(lifetime.totalHours),
    lifetimeSubtitle:
      lifetime.firstCompletedShamsiDate !== null
        ? FA.metrics.sinceShamsiDate(lifetime.firstCompletedShamsiDate)
        : FA.metrics.lifetimeEmptySubtitle,
    paceLabel: FA.metrics.paceLabel,
    paceValue:
      pace.mode === 'calibration'
        ? FA.metrics.calibrationShort(pace.elapsedDays)
        : FA.metrics.annualizedPace(pace.hoursPerYear),
    paceSubtitle:
      pace.mode === 'calibration'
        ? FA.shareCard.calibrationSubtitle
        : FA.metrics.paceWindowSummary(pace.completedInWindow, pace.windowDays),
    heatmapLabel: FA.metrics.heatmapLabel,
    heatmapMode: isCalibration ? 'week' : 'weeks',
    weekdayShort: FA.metrics.weekdayShort,
    weekTiles,
    weeksGrid,
    footerText: FA.shareCard.footer,
    appName: FA.appName,
  };
}
