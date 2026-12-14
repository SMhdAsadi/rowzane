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
    undoToday: 'شمارش از نو',
    keep: 'بماند',
    remindMe: 'یادآوری کن',
  },

  completion: {
    badge: 'روزنهٔ امروزت روشن شد',
  },

  hints: {
    idleFresh: 'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
    idleActiveStreak: (streakDays: number): string =>
      `${toPersianDigits(streakDays)} روز پیوستگی داری؛ امروز هم نوبت توست.`,
    idleReturning: 'مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.',
    running: 'در آرامش روی کار خودت بمان.',
    paused: 'هر وقت آماده بودی، ادامه بده.',
    completed: 'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
  },

  resetDialog: {
    title: 'از نو آغاز کنیم؟',
    body: 'بخشی که تا اینجا رفتی پاک می‌شود و دوباره از ۶۰ می‌شماریم.',
    confirm: 'از نو',
    cancel: 'بماند',
  },

  undoDialog: {
    title: 'امروز را از نو بشماریم؟',
    body: 'روز روشنِ امروز پاک می‌شود و دوباره می‌توانی یک ساعتت را از ۶۰ دقیقه آغاز کنی.',
    confirm: 'از نو بشمار',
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
    streakDaysSummary: (days: number): string =>
      `${toPersianDigits(days)} روز پیوستگی`,
    paceLabel: 'روند سالانه',
    calibrationProgress: (elapsedDays: number): string =>
      `سنجش روند (${toPersianDigits(elapsedDays)} از ۷ روز)`,
    calibrationShort: (elapsedDays: number): string =>
      `سنجش روند (${toPersianDigits(elapsedDays)} از ۷)`,
    annualizedPace: (hoursPerYear: number): string =>
      `${toPersianDigits(hoursPerYear)} ساعت در سال`,
    paceWindowSummary: (completed: number, windowDays: number): string =>
      `${toPersianDigits(completed)} از ${toPersianDigits(windowDays)} روز گذشته`,
    heatmapLabel: 'روزنگار',
    fullHeatmapLink: 'روزنگار کامل',
    weekdayShort: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const,
  },

  notifications: {
    ongoingTitle: 'روزنه روشن است',
    ongoingSubtitle: 'یک ساعت برای خودت',
    completionTitle: 'یک ساعتت پر شد',
    completionBody: 'روزنهٔ امروزت روشن شد.',
  },

  welcome: {
    headline: 'هر روز یک ساعت، فقط برای خودت.',
    subtitle:
      'نه تایمر معمولی، نه فهرست کارهای بی‌پایان — تنها یک قرارِ روزانه و آرام با پروژهٔ شخصی خودت.',
    rules: [
      {
        title: 'یک ساعتِ واقعی و روشن',
        body: 'میان کار می‌توانی درنگ کنی و بعد ادامه دهی، اما روزِ تو تنها با کامل شدن ۶۰ دقیقه روشن می‌شود.',
      },
      {
        title: 'هماهنگ با کارهای آخر شب',
        body: 'روز روزنه از ۴ بامداد تا ۴ بامداد فرداست تا نشست‌های نیمه‌شب به نام همان شب بماند.',
      },
      {
        title: 'کاملاً آفلاین و از آنِ خودت',
        body: 'بی‌حساب، بی‌تبلیغ و بدون دسترسی اینترنت؛ همهٔ روزنگارت فقط روی همین گوشی می‌ماند.',
      },
    ],
    enterButton: 'وارد روزنه شو',
    settingsHint: 'هر وقت خواستی می‌توانی این قوانین را در تنظیمات ببینی.',
    rulesTitle: 'قوانین و فلسفهٔ روزنه',
  },
} as const;
