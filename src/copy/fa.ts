import { toPersianDigits } from '../domain/persian';
import widget from './widget.fa.json';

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
    adjustMinutes: '۵',
    addFive: 'افزودن ۵ دقیقه',
    subtractFive: 'کاهش ۵ دقیقه',
    pause: 'درنگ',
    resume: 'ادامه',
    reset: 'از نو',
    undoToday: 'شمارش از نو',
    keep: 'بماند',
    remindMe: 'یادآوری کن',
  },

  timer: {
    progressLabel: 'پیشرفت یک ساعت امروز',
  },

  completion: {
    badge: widget.completed,
  },

  hints: {
    idle: [
      'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
      'با خیال آسوده به کار دلخواهت بپرداز.',
      'هر وقت آماده بودی، آرام آغاز کن.',
    ],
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

  metrics: {
    glowLabel: widget.glow,
    glowPercentage: (value: number): string => `${toPersianDigits(value)}٪`,
    glowTiers: {
      unlit: 'خاموش',
      spark: 'سوسو',
      warm: 'گرم',
      glowing: 'فروزان',
      radiant: 'تابان',
    },
    lifetimeTotalLabel: 'مجموعِ تو',
    hoursCount: (hours: number): string => `${toPersianDigits(hours)} ${widget.hours}`,
    sinceShamsiDate: (shamsiDate: string): string => `از ${shamsiDate}`,
    lifetimeEmptySubtitle: 'نخستین روزنه‌ات را امروز روشن کن',
    paceLabel: 'روند سالانه',
    calibrationShort: (elapsedDays: number): string =>
      `سنجش روند (${toPersianDigits(elapsedDays)} از ۷)`,
    calibrationFull: (elapsedDays: number): string =>
      `سنجش روند (${toPersianDigits(elapsedDays)} از ۷ روز)`,
    annualizedPace: (hoursPerYear: number): string =>
      `${toPersianDigits(hoursPerYear)} ساعت در سال`,
    paceWindowSummary: (completed: number, windowDays: number): string =>
      `${toPersianDigits(completed)} از ${toPersianDigits(windowDays)} روز گذشته`,
    heatmapLabel: 'روزنگار',
    fullHeatmapLink: 'روزنگار کامل',
    weekdayShort: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const,
  },

  rooznegar: {
    glowExplanation:
      'هر روز روشن به فروغت می‌افزاید و اگر روزی را جا بیندازی، فروغت کم‌سو می‌شود و یک‌باره خاموش نمی‌شود.',
    paceCalibrationNote:
      'در ۷ روزِ نخست، روند سالانه در حال سنجش است؛ از روزِ هشتم برآورد سالانه روشن می‌شود.',
    paceAnnualizedNote: (windowDays: number): string =>
      `بر پایهٔ ${toPersianDigits(windowDays)} روزِ گذشته؛ تا پایان امروز، خاموش بودنِ امروز روندت را پایین نمی‌آورد و به‌محض روشن شدنِ روزنه در محاسبه می‌آید.`,
    statusCompleted: 'روز روشن',
    statusTodayOpen: 'امروز هنوز روشن نشده',
    statusMissed: 'روز خاموش',
    legendCompleted: 'روشن',
    legendToday: 'امروز',
    legendEmpty: 'خاموش',
    tapToPeekHint: 'برای تاریخ، روی هر روز بزن',
    logicalDayNoteLead: 'روزِ روزنه از ۴ بامداد تا ۴ بامداد فرداست.',
    logicalDayNoteBody:
      'اگر نشستی را پیش از ۴ بامداد آغاز کنی و به ۶۰ دقیقه برسانی، به نام همان شب می‌ماند.',
  },

  notifications: {
    ongoingTitle: widget.running,
    ongoingSubtitle: widget.idle,
    completionTitle: 'یک ساعتت پر شد',
    completionBody: 'روزنهٔ امروزت روشن شد.',
  },

  settings: {
    sittingSection: 'هنگام نشست',
    backupSection: 'پشتیبان',
    exportBackup: 'پشتیبان‌گیری آفلاین',
    exportBackupDescription: 'ذخیرهٔ روزهای روشن در یک فایل',
    restoreBackup: 'بازیابی از پشتیبان',
    restoreBackupDescription: 'افزودن روزهای تازه به روزنگار',
    backupSaved: 'فایل پشتیبان ذخیره شد.',
    backupSaveError: 'نتوانستیم فایل پشتیبان را ذخیره کنیم.',
    invalidBackup: 'این فایل پشتیبانِ روزنه نیست.',
    backupReadError: 'نتوانستیم فایل پشتیبان را بخوانیم.',
    noNewBackupDays: 'همهٔ روزهای این پشتیبان همین حالا در روزنگارت هست.',
    confirmBackupRestore: (total: number, added: number): string =>
      `${toPersianDigits(total)} روز روشن در این فایل است؛ ${toPersianDigits(added)} روز تازه به روزنگارت افزوده می‌شود.`,
    confirmRestore: 'بازیابی',
    closeBackup: 'بستن',
    acknowledgeBackup: 'فهمیدم',
    aboutSection: 'دربارهٔ روزنه',
    notificationLabel: 'اعلان پایان یک ساعت',
    notificationDescription: 'شمارش نشست و زنگ پایان',
    statusOn: 'روشن',
    statusOff: 'خاموش',
    notificationError: 'نتوانستیم تنظیمات اعلان را بررسی کنیم. دوباره بزن.',
    openNotificationError: 'نتوانستیم تنظیمات اعلان گوشی را باز کنیم. دوباره بزن.',
    openNotificationSettings: 'باز کردن تنظیمات اعلان گوشی',
    keepScreenAwakeLabel: 'روشن ماندن صفحه',
    keepScreenAwakeDescription:
      'در حالت خاموش، صفحه برای ذخیرهٔ باتری قفل می‌ماند',
    rulesDescription: 'یک ساعت روزانه و مرز روز',
    offline: '۱۰۰٪ آفلاین',
    version: (appVersion: string): string => {
      const version = toPersianDigits(appVersion);
      // Keep suffixes such as "-debug" inside the version's left-to-right run.
      return /[^\d.]/.test(appVersion)
        ? `نسخهٔ \u2066${version}\u2069`
        : `نسخهٔ ${version}`;
    },
  },

  welcome: {
    headline: 'هر روز یک ساعت، فقط برای خودت.',
    subtitle:
      'نه تایمر معمولی، نه فهرست کارهای بی‌پایان — تنها یک قرارِ روزانه و آرام با پروژهٔ شخصی خودت.',
    rules: [
      {
        title: 'یک ساعتِ واقعی و منعطف',
        body: 'میان نشست می‌توانی درنگ کنی یا با ±۵ دقیقه جابه‌جا شوی، اما روزِ تو با کامل شدن ۶۰ دقیقه روشن می‌شود؛ اگر هم خواستی، همان روز را از نو بشماری.',
      },
      {
        title: 'فروغ، نه زنجیرهٔ شکننده',
        body: 'با هر روز روشن به فروغت افزوده می‌شود و اگر روزی را جا بیندازی، به‌جای صفر شدن فقط آرام کم‌سو می‌شود.',
      },
      {
        title: 'هماهنگ با کارهای آخر شب',
        body: 'روز روزنه از ۴ بامداد تا ۴ بامداد فرداست تا نشست‌های نیمه‌شب به نام همان شب بماند.',
      },
      {
        title: 'کاملاً آفلاین و از آنِ خودت',
        body: 'بی‌حساب، بی‌تبلیغ و بدون دسترسی اینترنت؛ همهٔ روزنگارت فقط روی همین گوشی می‌ماند و می‌توانی آفلاین پشتیبان بگیری.',
      },
    ],
    enterButton: 'وارد روزنه شو',
    settingsHint: 'هر وقت خواستی می‌توانی این راهنما را در تنظیمات بخوانی.',
    rulesTitle: 'روزنه در یک نگاه',
  },
} as const;
