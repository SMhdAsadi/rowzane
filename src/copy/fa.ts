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
    start: 'شروع',
    adjustMinutes: '۵',
    addFive: 'اضافه‌کردن ۵ دقیقه',
    subtractFive: 'کم‌کردن ۵ دقیقه',
    pause: 'وقفه',
    resume: 'ادامه',
    reset: 'از نو',
    undoToday: 'شمارش از نو',
    keep: 'بستن',
    remindMe: 'یادم بیار',
  },

  timer: {
    progressLabel: 'پیشرفت یه ساعت امروز',
  },

  completion: {
    badge: widget.completed,
  },

  hints: {
    idle: [
      'یه ساعت برای خودت؛ هر وقت آماده بودی شروع کن.',
      'با خیال راحت برو سراغ کار دلخواهت.',
      'زیاد فکر نکن؛ فقط شروعش کن.',
    ],
    running: 'حالا وقت توئه؛ آروم روی کارت پیش برو.',
    paused: 'هر وقت آماده بودی، ادامه بده.',
    completed: 'کارت برای امروز تموم شد؛ با خیال راحت استراحت کن.',
  },

  resetDialog: {
    title: 'از نو شروع کنیم؟',
    body: 'دقیقه‌هایی که تا اینجا رفتی پاک میشه و دوباره از ۶۰ دقیقه شروع می‌کنیم.',
    confirm: 'از نو',
    cancel: 'بستن',
  },

  undoDialog: {
    title: 'امروز رو از نو بشماریم؟',
    body: 'روز روشنِ امروز پاک میشه و دوباره می‌تونی یه ساعتت رو از ۶۰ دقیقه شروع کنی.',
    confirm: 'از نو بشمار',
    cancel: 'بستن',
  },

  notificationPrePrompt: {
    title: 'پایان یه ساعت رو یادت بیاریم؟',
    body: 'وقتی گوشی رو می‌ذاری کنار، روزنه توی پس‌زمینه می‌شماره و پایان یه ساعت با یه زنگ آروم یادت میاره.',
    confirm: 'یادم بیار',
    cancel: 'فعلاً نه',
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
    lifetimeEmptySubtitle: 'اولین روزنه‌ات رو امروز روشن کن',
    paceLabel: 'روند سالانه',
    calibrationShort: (_elapsedDays: number): string => widget.calibration,
    calibrationFull: (elapsedDays: number): string =>
      `${widget.calibration} · ${toPersianDigits(elapsedDays)} از ۷ روز`,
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
    paceCalibrationNote:
      'برای تخمین روند سالانه، حداقل به یه هفته زمان لازمه.',
    paceAnnualizedNote: (windowDays: number): string =>
      `بر پایه‌ی ${toPersianDigits(windowDays)} روز گذشته؛ امروز تا پایان روز اون رو پایین نمیاره.`,
    glowDialogTitle: 'فروغ چیه؟',
    glowDialogBody:
      'فروغ (۰ تا ۱۰۰٪) نشونه‌ی حضور اخیر توئه؛ هر روز روشن گرم‌ترش می‌کنه و یه روز خاموش، به‌جای صفر کردن، فقط آروم کم‌سوش می‌کنه (حدود ۸ روز فاصله تا نصف شدن).',
    paceDialogTitle: '۷ روز اول و روند سالانه',
    paceDialogBody:
      'توی ۷ روز اول بعد از اولین روز روشنت، روزنه فقط آهنگ واقعیت رو می‌سنجه. از روز هشتم به بعد، بر پایه‌ی حداکثر ۳۰ روز گذشته برآورد می‌کنه با همین روند چند ساعت در سال برای خودت می‌سازی؛ خاموش بودن امروز هم تا پایان روز آمارت رو پایین نمیاره.',
    openGuideButton: 'راهنما و پرسش‌ها',
    closeDialogButton: 'فهمیدم',
    statusCompleted: 'روز روشن',
    statusTodayOpen: 'امروز هنوز روشن نشده',
    statusMissed: 'روز خاموش',
    legendCompleted: 'روشن',
    legendToday: 'امروز',
    legendEmpty: 'خاموش',
    tapToPeekHint: 'برای تاریخ، روی هر روز بزن',
    logicalDayNoteLead: 'توی روزنه روز از ۴ صبح تا ۴ صبح فرداست.',
    logicalDayNoteBody:
      'این‌طوری اگه بعد از ۱۲ شب هم کار کنی آمارت خراب نمیشه؛ اگه قبل از ۴ صبح شروع کنی و به ۶۰ دقیقه برسونی، به اسم همون شب می‌مونه.',
  },

  notifications: {
    ongoingTitle: widget.running,
    ongoingSubtitle: widget.idle,
    completionTitle: 'یه ساعتت پر شد',
    completionBody: 'روزنه‌ی امروزت روشن شد.',
  },

  settings: {
    sittingSection: 'هنگام کار',
    backupSection: 'پشتیبان',
    exportBackup: 'پشتیبان‌گیری آفلاین',
    exportBackupDescription: 'ذخیره‌ی روزهای روشن توی یه فایل',
    restoreBackup: 'بازیابی از پشتیبان',
    restoreBackupDescription: 'اضافه‌کردن روزهای تازه به روزنگار',
    backupSaved: 'فایل پشتیبان ذخیره شد.',
    backupSaveError: 'نتونستیم فایل پشتیبان رو ذخیره کنیم.',
    invalidBackup: 'این فایل پشتیبان روزنه نیست.',
    backupReadError: 'نتونستیم فایل پشتیبان رو بخونیم.',
    noNewBackupDays: 'همه‌ی روزهای این پشتیبان همین الان توی روزنگارت هست.',
    confirmBackupRestore: (total: number, added: number): string =>
      `${toPersianDigits(total)} روز روشن توی این فایل هست؛ ${toPersianDigits(added)} روز تازه به روزنگارت اضافه میشه.`,
    confirmRestore: 'بازیابی',
    closeBackup: 'بستن',
    acknowledgeBackup: 'فهمیدم',
    aboutSection: 'درباره‌ی روزنه',
    notificationLabel: 'اعلان پایان یه ساعت',
    notificationDescription: 'شمارش توی پس‌زمینه و زنگ پایان',
    statusOn: 'روشن',
    statusOff: 'خاموش',
    notificationError: 'نتونستیم تنظیمات اعلان رو بررسی کنیم. دوباره بزن.',
    openNotificationError: 'نتونستیم تنظیمات اعلان گوشی رو باز کنیم. دوباره بزن.',
    openNotificationSettings: 'باز کردن تنظیمات اعلان گوشی',
    keepScreenAwakeLabel: 'روشن موندن صفحه',
    keepScreenAwakeDescription:
      'اگه خاموش باشه، صفحه برای صرفه‌جویی توی باتری قفل میشه',
    rulesDescription: 'سطح‌های فروغ، مرز روز و پرسش‌های پرتکرار',
    offline: '۱۰۰٪ آفلاین',
    version: (appVersion: string): string => {
      const version = toPersianDigits(appVersion);
      // Keep suffixes such as "-debug" inside the version's left-to-right run.
      return /[^\d.]/.test(appVersion)
        ? `نسخه‌ی \u2066${version}\u2069`
        : `نسخه‌ی ${version}`;
    },
  },

  welcome: {
    headline: 'یه روزنه‌ی امید برای خودت',
    subtitle:
      'توی این روزهای سخت، بعد از کلی کار و تلاش آخر شب می‌رسی به جایی که حس می‌کنی بازم از علایق و آرزوهات عقب افتادی. وقت کمه، درست؛ ولی همین وقت کم رو هم بی‌برنامه از دست میدیم و همه‌چیز رو میندازیم برای «بعداً». روزنه اینجاست تا با هر روز یه ساعت، همین چرخه رو بشکنی.',
    rules: [
      {
        title: 'چرا ۶۰ دقیقه‌ی ثابت؟',
        body: 'کمتر از یه ساعت فرصت تمرکز عمیق نمیده؛ بیشتر از اون هم استمرار رو سخت می‌کنه. ثابت بودنش جلوی چونه زدن توی روزهای خسته رو می‌گیره و جمع زدنش توی ماه و سال ساده‌ست. وسطش می‌تونی وقفه بزنی یا ±۵ دقیقه تنظیمش کنی؛ همون روز هم می‌تونی از نو بشماری.',
      },
      {
        title: 'فروغ، نه زنجیره‌ی شکننده',
        body: 'با هر روز روشن به فروغت اضافه میشه و اگه روزی جا بیفته، به‌جای صفر شدن فقط آروم کم‌سو میشه.',
      },
      {
        title: 'هماهنگ با شب‌زنده‌داری',
        body: 'توی روزنه روز از ۴ صبح تا ۴ صبح فرداست. این‌طوری اگه بعد از ۱۲ شب هم کار کنی آمارت خراب نمیشه.',
      },
      {
        title: 'رایگان، بدون تبلیغ و مال خودت',
        body: 'کاملاً رایگان، بی‌حساب، بی‌تبلیغ و بدون دسترسی اینترنت؛ همه‌ی روزنگارت فقط روی همین گوشی می‌مونه و می‌تونی آفلاین پشتیبان بگیری.',
      },
    ],
    enterButton: 'وارد روزنه شو',
    settingsHint: 'هر وقت خواستی می‌تونی این راهنما رو توی تنظیمات بخونی.',
    rulesTitle: 'روزنه در یه نگاه',
  },

  guide: {
    title: 'راهنما و پرسش‌ها',
    overviewSection: 'روزنه در یه نگاه',
    glowSection: 'سطح‌های فروغ',
    glowLadderHint: 'برای دیدن ویژگی هر سطح، روی شمسه‌ی اون بزن',
    currentTierBadge: 'سطح الان تو',
    faqSection: 'پرسش‌های پرتکرار',
    glowTierDetails: {
      unlit: {
        range: '۰٪',
        note: 'هنوز روز روشنی توی روزنگارت نیست یا فاصله‌ی بلندی افتاده. با اولین ساعت، فروغ دوباره جان می‌گیره.',
      },
      spark: {
        range: '۱–۲۹٪',
        note: 'شروع راه یا برگشتن بعد از چند روز فاصله؛ همون یه ساعت امروز کافیه تا شمسه‌ی تو گرم‌تر بشه.',
      },
      warm: {
        range: '۳۰–۶۴٪',
        note: 'آهنگ روزانه‌ات کم‌کم جا میفته؛ هر روز روشن تازه گرمای این شمسه رو بالاتر می‌بره.',
      },
      glowing: {
        range: '۶۵–۸۹٪',
        note: 'حضور پایدار و دلگرم‌کننده‌ای ساختی؛ اگه یه روز استراحت کنی، فروغت فقط یه کم کم‌سو میشه.',
      },
      radiant: {
        range: '۹۰–۱۰۰٪',
        note: 'شمسه‌ی تو توی گرم‌ترین حالت خودش می‌تابه؛ نتیجه‌ی حضور تقریباً هرروزه توی هفته‌های گذشته.',
      },
    },
    faqs: [
      {
        id: 'why-60-minutes',
        question: 'چرا فقط ۶۰ دقیقه و نمیشه تغییرش داد؟',
        answer:
          '۶۰ دقیقه کمترین وقتیه که می‌تونی وارد تمرکز عمیق بشی و کار رو واقعاً جلو ببری، ولی اون‌قدر سنگین نیست که توی روزهای خسته رهاش کنی. ثابت بودنش هم باعث میشه شب‌ها با خودت چونه نزنی و راحت‌تر تبدیل به عادت بشه؛ عدد رندیه و جمع زدنش توی ماه و سال ساده‌ست. اگه روزی بیشتر کار کردی، چه بهتر. مهم اینه که اون روز روشن شده.',
      },
      {
        id: 'glow-vs-slit',
        question: '«فروغ» چه فرقی با خط کهربایی زیر شمارنده داره؟',
        answer:
          'خط کهربایی زیر شمارنده فقط پیشرفت ۶۰ دقیقه‌ی امروز رو نشون میده و هر روز از نو پر میشه. اما «فروغ» (۰ تا ۱۰۰٪) نشونه‌ی حضور تو توی روزهای گذشته‌ست و از خاموش تا تابان گرم‌تر میشه.',
      },
      {
        id: 'glow-decay',
        question: 'اگه چند روز جا بیفته، فروغم صفر میشه؟',
        answer:
          'نه. فروغ زنجیره‌ی شکننده نیست که با یه روز غیبت بشکنه. با هر روز روشن بالاتر میره و توی روزهای خاموش فقط آروم کم‌سو میشه؛ حدود ۸ روز فاصله‌ی پیاپی لازمه تا فروغت نصف بشه.',
      },
      {
        id: 'multi-sitting',
        question: 'میشه یه ساعت رو توی چند بخش پر کرد؟',
        answer:
          'آره. هر وقت خواستی می‌تونی «وقفه» بزنی (حتی از روی اعلان زنده) و بعدتر ادامه بدی. حین کار یا توی وقفه هم می‌تونی با ±۵ دقیقه باقی‌مونده‌ی ساعت رو صادقانه اصلاح کنی؛ روز تو با کامل شدن ۶۰ دقیقه روشن میشه.',
      },
      {
        id: 'logical-day',
        question: 'چرا توی روزنه روز از ساعت ۴ صبح شروع میشه؟',
        answer:
          'توی روزنه روز از ۴ صبح تا ۴ صبح فرداست؛ این‌طوری اگه بعد از ۱۲ شب هم کار کنی آمارت خراب نمیشه. اگه قبل از ۴ صبح شروع کنی و از ۴ بگذره، همون شمارش به اسم همون شب می‌مونه.',
      },
      {
        id: 'pace',
        question: '«۷ روز اول» و «روند سالانه» چطور حساب میشن؟',
        answer:
          'توی ۷ روز اول بعد از اولین روز روشنت، روزنه فقط آهنگ واقعیت رو نشون میده. از روز هشتم به بعد، بر پایه‌ی حداکثر ۳۰ روز گذشته برآورد می‌کنه با همین روند چند ساعت در سال برای خودت می‌سازی؛ خاموش بودن امروز هم تا پایان روز آمارت رو پایین نمیاره.',
      },
      {
        id: 'undo-today',
        question: 'اگه امروز رو اشتباهی روشن کنم، می‌تونم برگردونم؟',
        answer:
          'آره. تا قبل از ساعت ۴ صبح همون روز می‌تونی با «شمارش از نو» روز روشن امروز رو پاک کنی و دوباره از ۶۰ دقیقه شروع کنی. روزهای روشن قبلی ثابت می‌مونن تا سابقه‌ات همیشه صادقانه بمونه.',
      },
      {
        id: 'offline-backup',
        question: 'پشتیبان‌گیری آفلاین چطور کار می‌کنه؟',
        answer:
          'توی «تنظیمات» می‌تونی یه فایل پشتیبان از روزهای روشنت ذخیره کنی. موقع بازیابی روی گوشی تازه، روزهای جدید داخل فایل بدون پاک کردن روزهای فعلی به روزنگارت اضافه میشن.',
      },
      {
        id: 'zero-network',
        question: 'روزنه به اینترنت وصل میشه یا داده‌ای می‌فرسته؟',
        answer:
          'هیچ‌وقت. روزنه کاملاً رایگان، بی‌حساب و بی‌تبلیغه، هیچ مجوز اینترنتی نداره و همه‌ی داده‌هات فقط روی همین گوشی می‌مونه.',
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
    error: 'نتونستیم قابِ روزنه رو بسازیم. دوباره بزن.',
    milestoneSevenBadge: '۷ روز روشن',
    milestoneSevenSubtitle: 'پایان ۷ روز اول',
    milestoneDaysBadge: (days: number): string =>
      `${toPersianDigits(days)} روز روشن`,
    milestoneHoursBadge: (hours: number): string =>
      `${toPersianDigits(hours)} ساعت برای خودت`,
    radiantBadge: 'فروغِ تابان',
    defaultBadge: 'یه ساعت برای خودت',
    footer: 'روزنه · یه ساعت برای خودت',
    glowSummary: (tierLabel: string): string => `فروغ · ${tierLabel}`,
    calibrationSubtitle: 'توی ۷ روز اول',
  },
} as const;
