import { toPersianDigits } from '../domain/persian';

export const FA = {
  appName: 'روزنه',
  navigation: {
    settings: 'تنظیمات',
    back: 'بازگشت',
  },

  weekdayNames: [
    'شنبه',
    'یکشنبه',
    'دوشنبه',
    'سه‌شنبه',
    'چهارشنبه',
    'پنجشنبه',
    'جمعه',
  ],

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

  infoDialogs: {
    dismiss: 'فهمیدم',
    about: {
      title: 'روزنه',
      body: 'یک ساعت برای خودت؛ بی‌حساب، بی‌تنظیمات و بی‌نیاز از اینترنت. همهٔ داده‌هایت تنها روی همین گوشی می‌ماند.',
    },
    streak: {
      title: 'پیوستگی',
      body: 'روز روزنه از ۴ بامداد تا ۴ بامداد فرداست. اگر نشستت را پیش از ۴ بامداد آغاز کنی و به یک ساعت برسانی، به همان شب حساب می‌شود. با هر روزِ کامل پیوستگی‌ات بالا می‌رود و با یک روزِ خالی از نو آغاز می‌شود.',
    },
    paceCalibration: {
      title: 'سنجش روند',
      body: 'در هفت روزِ نخست پس از اولین روزِ روشنت، روزنه تنها روندت را می‌سنجد تا برآورد سالانه واقعی باشد. از روز هشتم به بعد، بر پایهٔ ۳۰ روزِ گذشته، پیش‌بینیِ ساعت‌های سالانه‌ات نمایش داده می‌شود.',
    },
    paceAnnualized: {
      title: 'روند سالانه',
      body: 'برآورد ساعت‌های یک‌سالهٔ تو بر پایهٔ ۳۰ روزِ گذشته است. تا وقتی امروز هنوز باز است، روزِ امروز روندت را پایین نمی‌آورد و به‌محض روشن شدنِ روزنهٔ امروز در محاسبه می‌آید.',
    },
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
