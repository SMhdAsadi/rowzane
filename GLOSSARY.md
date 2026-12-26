# Rowzaneh (روزنه)

Rowzaneh is an offline-only Persian Android app that helps people with repetitive day jobs dedicate one personal hour every day to their own side project.

## Language

### Brand & Identity

**Brand Tagline** (`یه روزنه‌ی امید برای خودت`):
The outward-facing promise used on marketing and introductory surfaces (store title, feature graphic, landing page hero, README opening, Welcome screen) — used at most once per surface so it stays heartfelt rather than sloganeering, while framing Rowzaneh around being completely free and ad-free (with offline-only as a supporting technical guarantee) and addressing tangible personal goals (`آرزوهات`, not `رویاهات`) during hard days (`روزهای سخت`).
_Avoid_: `تایمر تمرکز ۶۰ دقیقه‌ای`, `رویاهات`, `روزهای شلوغ`

### Time & Daily Goal

**Logical Day** (`توی روزنه روز ...`):
A 24-hour calendar window running from 04:00 to 03:59 local time the next morning, so late-night work after midnight still counts toward that evening without hurting your stats.
_Avoid_: Calendar day, date, day, `روز تقویمی`, `روز روزنه`

**Daily Hour** (`یه ساعت برای خودت`):
The fixed 60-minute focus goal for a Logical Day, strictly binary (either completed or incomplete) with no overtime or partial credit — long enough for deep focus, light enough to sustain daily, fixed to avoid decision fatigue, and round enough to track easily. Used on functional in-app surfaces (widget idle label, ongoing notification subtitle, Home hint, Share Card footer) instead of the Brand Tagline.
_Avoid_: Target, session, goal, quota, `هدف روزانه`, `یک ساعت خودت`

**Sitting** (no special Persian term — describe plainly as `وسط کار` / `هنگام کار` / `بخش`):
A single uninterrupted start-to-pause or start-to-complete interval of the timer; a Daily Hour can span multiple intervals, an active or paused interval can be adjusted in 5-minute steps to stay honest to real focus time, and an active interval remains anchored to the Logical Day in which it began even if it crosses 04:00.
_Avoid_: Session, run, interval, `جلسه`, `نشست`, `هنگام نشست`

**Completed Day** (`روز روشن`):
A Logical Day whose Daily Hour reached 60 minutes, locking further timer activity until the next Logical Day starts at 04:00 unless the user explicitly undoes today's completion before 04:00 (prior Completed Days are immutable).
_Avoid_: Done day, finished day, logged day, `روز ثبت‌شده`

**Focus Mode** (no special Persian term — dimmed state while the timer is running):
The quiet, dimmed state while the timer is actively running.
_Avoid_: Active state, running mode, `حالت تمرکز`, `هنگام نشست`

### Progress & Metrics

**Amber Slit**:
The straight horizontal line of amber light that identifies روزنه. On Home, its lit length shows how much of the current Daily Hour has accumulated across intervals, including time corrections.
_Avoid_: Glow, streak, consistency indicator

**Glow** (`فروغ`):
The progressive measure of recent daily consistency (`۰–۱۰۰٪`) and its matching visual warmth cue, rising with each Completed Day and softening gently on missed days rather than resetting to zero.
_Avoid_: Streak, best streak, habit score, chain, `پیوستگی`, `بهترین`, `تداوم`, `نمره`

**Lifetime Total** (`مجموعِ تو`):
The cumulative count of all Completed Days (total dedicated hours) since the user's first Completed Day.
_Avoid_: Total score, all-time count, `کل ساعات`

**Calibration Period** (`در حال تخمین` / `۷ روز اول`):
The first 7 elapsed Logical Days starting from the user's first Completed Day, during which Home and the widget show `در حال تخمین` instead of a yearly projection (while Rooznegar explains that at least a week is needed to estimate the pace).
_Avoid_: Warmup, onboarding period, trial, `دوره آزمایشی`, `سنجش روند`

**Annualized Pace** (`روند سالانه`):
The projected yearly focus hours calculated after the Calibration Period from a trailing rolling window of up to 30 closed Logical Days (including today once completed, excluding today while incomplete).
_Avoid_: Yearly rate, velocity, projection, `نرخ سالانه`

**Heatmap** (`روزنگار`):
The right-to-left, Saturday-first Shamsi grid of past Logical Days showing completed and missed days across weeks.
_Avoid_: Calendar, contribution graph, `تقویم`

**Share Card** (`قابِ روزنه`):
A locally generated dark-mode progress image summarizing Glow, Lifetime Total, Annualized Pace, and recent Heatmap for offline sharing via Android’s Share sheet, carrying a commemorative header on milestone counts.
_Avoid_: Card, badge, poster, `کارت`, `پوستر`, `نشان`
