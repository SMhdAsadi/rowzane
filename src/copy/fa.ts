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
    glowInfoLabel: 'توضیح فروغ',
    paceInfoLabel: 'توضیح روند سالانه',
    paceCalibrationNote: 'در ۷ روزِ نخست، روند سالانه در حال سنجش است.',
    paceAnnualizedNote: (windowDays: number): string =>
      `بر پایهٔ ${toPersianDigits(windowDays)} روزِ گذشته؛ امروز تا پایان روز آن را پایین نمی‌آورد.`,
    glowDialogTitle: 'فروغ چیست؟',
    glowDialogBody:
      'فروغ (۰ تا ۱۰۰٪) نشانهٔ حضور اخیر توست؛ هر روز روشن آن را گرم‌تر می‌کند و یک روز خاموش، به‌جای صفر کردن، تنها آرام کم‌سویش می‌کند (حدود ۸ روز فاصله تا نیمه‌شدن).',
    paceDialogTitle: 'سنجش روند و روند سالانه',
    paceDialogBody:
      'در ۷ روزِ نخست پس از اولین روز روشن، روزنه در حال سنجش روند است. از روز هشتم به بعد، بر پایهٔ حداکثر ۳۰ روزِ گذشته برآورد می‌کند با همین آهنگ چند ساعت در سال برای خودت می‌سازی؛ خاموش بودنِ امروز هم تا پایان روز روندت را پایین نمی‌آورد.',
    openGuideButton: 'راهنما و پرسش‌ها',
    closeDialogButton: 'فهمیدم',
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
    rulesDescription: 'سطح‌های فروغ، مرز روز و پرسش‌های پرتکرار',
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

  guide: {
    title: 'راهنما و پرسش‌ها',
    overviewSection: 'روزنه در یک نگاه',
    glowSection: 'سطح‌های فروغ',
    glowLadderHint: 'برای دیدن ویژگی هر سطح، روی شمسهٔ آن بزن',
    currentTierBadge: 'سطح اکنونِ تو',
    faqSection: 'پرسش‌های پرتکرار',
    glowTierDetails: {
      unlit: {
        range: '۰٪',
        note: 'هنوز روز روشنی در روزنگارت نیست یا فاصلهٔ بلندی افتاده است. با نخستین ساعت، فروغ دوباره جان می‌گیرد.',
      },
      spark: {
        range: '۱–۲۹٪',
        note: 'آغاز راه یا بازگشت پس از یک وقفه؛ همان یک ساعتِ امروز کافی است تا شمسهٔ تو گرم‌تر شود.',
      },
      warm: {
        range: '۳۰–۶۴٪',
        note: 'آهنگ روزانه‌ات کم‌کم جا می‌افتد؛ هر روز روشن تازه گرمای این شمسه را به‌چشم بالاتر می‌برد.',
      },
      glowing: {
        range: '۶۵–۸۹٪',
        note: 'حضوری پایدار و دلگرم‌کننده ساخته‌ای؛ اگر یک روز استراحت کنی، فروغت تنها آرام کمی کم‌سو می‌شود.',
      },
      radiant: {
        range: '۹۰–۱۰۰٪',
        note: 'شمسهٔ تو در گرم‌ترین حالت خود می‌تابد؛ حاصل حضورِ تقریباً هرروزه در هفته‌های گذشته.',
      },
    },
    faqs: [
      {
        id: 'glow-vs-slit',
        question: '«فروغ» چه فرقی با خط کهربایی زیر شمارنده دارد؟',
        answer:
          'خط کهرباییِ زیر شمارنده فقط پیشرفت ۶۰ دقیقهٔ امروز را نشان می‌دهد و هر روز از نو پر می‌شود. اما «فروغ» (۰ تا ۱۰۰٪) نشانهٔ حضور تو در روزهای گذشته است و از خاموش تا تابان گرم‌تر می‌شود.',
      },
      {
        id: 'glow-decay',
        question: 'اگر چند روز را جا بیندازم، فروغم صفر می‌شود؟',
        answer:
          'نه. فروغ زنجیرهٔ شکننده نیست که با یک روز غیبت بشکند. با هر روز روشن بالاتر می‌رود و در روزهای خاموش فقط آرام کم‌سو می‌شود؛ حدود ۸ روز فاصلهٔ پیاپی لازم است تا فروغت به نیمه برسد.',
      },
      {
        id: 'multi-sitting',
        question: 'آیا می‌توانم یک ساعت را در چند «نشست» پر کنم؟',
        answer:
          'بله. هر وقت خواستی می‌توانی «درنگ» کنی (حتی از روی اعلان زنده) و بعدتر ادامه بدهی. هنگام نشست یا در درنگ هم می‌توانی با ±۵ دقیقه باقی‌ماندهٔ ساعت را صادقانه اصلاح کنی؛ روز تو با کامل شدن ۶۰ دقیقه روشن می‌شود.',
      },
      {
        id: 'logical-day',
        question: 'چرا «روزِ روزنه» از ساعت ۴ بامداد آغاز می‌شود؟',
        answer:
          'تا کارهای آخر شب به نام همان شب بماند. هر روزِ روزنه از ۰۴:۰۰ تا ۰۳:۵۹ بامداد فرداست. اگر نشستی را پیش از ۴ بامداد آغاز کنی و از ۴ بگذری، همان نشست به روز آغازش پیوسته می‌ماند.',
      },
      {
        id: 'pace',
        question: '«سنجش روند» و «روند سالانه» چگونه حساب می‌شوند؟',
        answer:
          'در ۷ روزِ نخست پس از اولین روز روشنت، روزنه فقط در حال «سنجش روند» است. از روز هشتم به بعد، بر پایهٔ حداکثر ۳۰ روزِ گذشته برآورد می‌کند با همین آهنگ چند ساعت در سال برای خودت می‌سازی؛ خاموش بودنِ امروز هم تا پایان روز روندت را پایین نمی‌آورد.',
      },
      {
        id: 'undo-today',
        question: 'اگر امروز را اشتباهی روشن کنم، می‌توانم برگردانم؟',
        answer:
          'بله. تا پیش از ساعت ۴ بامداد همان روز می‌توانی با «شمارش از نو» روز روشنِ امروز را پاک کنی و دوباره از ۶۰ دقیقه آغاز کنی. روزهای روشنِ پیشین ثابت می‌مانند تا سابقهٔ تو همیشه صادقانه بماند.',
      },
      {
        id: 'offline-backup',
        question: 'پشتیبان‌گیری آفلاین چگونه کار می‌کند؟',
        answer:
          'در «تنظیمات» می‌توانی یک فایل پشتیبان از روزهای روشنت ذخیره کنی. هنگام بازیابی روی گوشی تازه، روزهای جدیدِ داخل فایل بدون پاک کردن روزهای کنونی به روزنگارت افزوده می‌شوند.',
      },
      {
        id: 'zero-network',
        question: 'آیا روزنه به اینترنت وصل می‌شود یا داده‌ای می‌فرستد؟',
        answer:
          'هرگز. روزنه هیچ مجوز اینترنتی ندارد، بی‌حساب و بی‌تبلیغ است و همهٔ داده‌هایت فقط روی همین گوشی می‌ماند.',
      },
    ],
  },

  shareCard: {
    title: 'قابِ روزنه',
    shareAction: 'اشتراک‌گذاری',
    chooserTitle: 'اشتراک‌گذاری قابِ روزنه',
    aspectPost: '۴:۵ · پست',
    aspectStory: '۹:۱۶ · استوری',
    close: 'بستن',
    loading: 'در حال آماده‌سازی قابِ روزنه…',
    error: 'نتوانستیم قابِ روزنه را بسازیم. دوباره بزن.',
    milestoneSevenBadge: '۷ روز روشن',
    milestoneSevenSubtitle: 'پایان سنجش روند',
    milestoneDaysBadge: (days: number): string =>
      `${toPersianDigits(days)} روز روشن`,
    milestoneHoursBadge: (hours: number): string =>
      `${toPersianDigits(hours)} ساعت برای خودت`,
    radiantBadge: 'فروغِ تابان',
    defaultBadge: 'یک ساعت برای خودت',
    footer: 'روزنه · یک ساعت برای خودت',
    glowSummary: (tierLabel: string): string => `فروغ · ${tierLabel}`,
    calibrationSubtitle: 'سنجش در ۷ روزِ نخست',
  },
} as const;
