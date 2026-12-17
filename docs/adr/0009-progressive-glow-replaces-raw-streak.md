# Progressive Glow Replaces Raw Streak

Rowzaneh replaces consecutive-day Streak (`پیوستگی`) and Best Streak (`بهترین`) with **Glow** (`فروغ`), an exponentially weighted consistency score (`۰–۱۰۰٪`) using an 8-day half-life (`α = 1 − 0.5^(1/8)`), paired with five warm visual tiers (`خاموش`, `سوسو`, `گرم`, `فروزان`, `تابان`) and the never-shrinking Lifetime Total (`مجموعِ تو`). Raw streaks punish a single missed day after months of effort with an abrupt reset to zero, which contradicts Rowzaneh's calm, honest tone; an 8-day EMA climbs steadily (`۷d ≈ ۴۵٪`, `۳۰d ≈ ۹۳٪`, `۶۰d ≈ ۹۹٪`, `۶۲d = ۱۰۰٪`), softens gently after one missed day (`~۹۱٪`), and cools meaningfully only after sustained absence.

## Considered Options

- **Raw consecutive Streak (`پیوستگی`)**: Familiar habit-tracker convention, rejected because resetting `60 → 0` on a single missed day is emotionally dishonest and guilt-driven.
- **Grace-tolerant Streak (1–2 free skip days)**: Softens resets, rejected because explicit skip allowances feel gamey and still collapse abruptly after the grace window.
- **14-day half-life EMA (or normalized 10-day EMA)**: Slower decay, rejected because 60 consecutive days never organically reached `۱۰۰٪` without an artificial scaling constant, whereas a pure 8-day half-life stays single-parameter while hitting `~۱۰۰٪` right around two months.

## Consequences

- `Glow` is purely derived from `completedDays` with the same morning-drop-free rule as `Annualized Pace` (an open, incomplete current Logical Day does not decay the score at `04:00`; completing today lifts it immediately).
- Spoken hints on Home no longer reference streaks or numeric scores, staying unconditionally positive and guilt-free.
