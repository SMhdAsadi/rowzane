import { toPersianDigits } from '../domain/persian';

export const FA = {
  appName: 'روزنه',

  actions: {
    start: 'آغاز',
    pause: 'درنگ',
    resume: 'ادامه',
    reset: 'از نو',
    keep: 'بماند',
    remindMe: 'یادآوری کن',
  },

  completion: {
    badge: 'روزنهٔ امروزت روشن شد',
  },

  resetDialog: {
    title: 'از نو آغاز کنیم؟',
    body: 'بخشی که تا اینجا رفتی پاک می‌شود و دوباره از ۶۰ می‌شماریم.',
    confirm: 'از نو',
    cancel: 'بماند',
  },

  notificationPrePrompt: {
    title: 'پایان یک ساعت را یادآوری کنیم؟',
    body: 'هنگامی که گوشی را کنار می‌گذاری، روزنه در پس‌زمینه می‌شمارد و پایان یک ساعت با زنگی آرام آگاهت می‌کند.',
    confirm: 'یادآوری کن',
    cancel: 'بماند',
  },

  metrics: {
    streakLabel: 'پیوستگی',
    bestStreak: (days: number): string =>
      `بهترین: ${toPersianDigits(days)} روز`,
    daysCount: (days: number): string => `${toPersianDigits(days)} روز`,
    paceLabel: 'روند سالانه',
    calibrationProgress: (elapsedDays: number): string =>
      `سنجش روند (${toPersianDigits(elapsedDays)} از ۷ روز)`,
    annualizedPace: (hoursPerYear: number): string =>
      `${toPersianDigits(hoursPerYear)} ساعت در سال`,
    heatmapLabel: 'روزنگار',
  },

  notifications: {
    ongoingTitle: 'روزنه روشن است',
    ongoingSubtitle: 'یک ساعت برای خودت',
    completionTitle: 'یک ساعتت پر شد',
    completionBody: 'روزنهٔ امروزت روشن شد.',
  },
} as const;
