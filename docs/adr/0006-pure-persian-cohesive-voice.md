# Natural Persian Vocabulary and Conversational Warm Voice

All user-facing copy in Rowzaneh — across the app UI, widgets, notifications, store listings, screenshot captions, and changelogs — uses natural, everyday Persian in a single cohesive register: warm conversational Persian addressing the user as `تو` (with proper ZWNJ, `رو`, `اون`/`اون‌ها`, `اینجا`, `ه‌ی` after silent `ه`, and joined `میشه`/`نمیشه`/`میاد`/`میره`). Identity words that define Rowzaneh (`روزنه`, `فروغ`, `روزنگار`, `روشن`/`خاموش`, `از نو`, `سنتور`, `شمسه`, `قابِ روزنه`, `مجموعِ تو`) stay, while stiff, literary, or bureaucratic vocabulary (`درنگ`, `بماند`, `نشست`, `هنگام نشست`, `آغاز`, `نخست`, `نخستین`, `آگاهت می‌کند`, `بپرداز`, `سپری‌شده`, `سنجش روند`, `روز روزنه`, `تداوم`, `پیوستگی`, `رکورد`, `انصراف`, `تقویم`, `کارت`, `بهترین`) is replaced with everyday equivalents (`وقفه`, `بستن`, plain descriptions such as `هنگام کار`/`وسط کار` without a session noun, `شروع`, `اول`/`اولین`, `یادت میاره`, `برو سراغ کار دلخواهت`, `گذشته`, `۷ روز اول`, `توی روزنه روز ...`).

## Consequences

- Never switch between conversational and formal written verbs (`میشه` vs `می‌شود`, `می‌تونی` vs `می‌توانی`, `رو` vs `را`), never use em-dashes (`—`) in user-facing copy, and never use harsh/scolding phrasing (`آروم باش`, `بهونه دیگه کافیه`) or overly sloppy slang (`تا اینجاش`).
- All UI strings live in `src/copy/fa.ts` and `src/copy/widget.fa.json` (mirrored in `TimerNotifications.kt`) so voice and vocabulary stay auditable in one place.
