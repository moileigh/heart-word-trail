# Mastery, SRS, and Streak Plan

## Goals

- Make **mastery stars** the only star concept in the app.
- Award mastery and advance SRS only from evidence gathered in the full-round **Test**.
- Require independent spelling for full 5★ mastery.
- Keep mini-games and free play worthwhile for practice and stickers without inflating mastery.
- Keep save codes backward compatible while dropping generic stars and streak from portable codes.

## Core rules

### Mastery stars (per word, 0–5)

- Only the **full-round Test** changes mastery stars and SRS.
- A word can gain at most **+1 mastery star per full round**.
- **0★ → 4★:** first-try recognition on the Test adds +1 star.
  - Correct: +1 star, SRS box +1, schedule next review using the spaced intervals.
  - Missed or “Not sure”: no stars lost, SRS box resets to 0, due next round.
- **4★ → 5★:** the Test becomes a **spelling check with no Peek**.
  - Spell correctly without Peek: +1 star → 5★.
  - Misspell or use Peek: stays at 4★, SRS box resets to 0, due next round.
- **5★ reviews** also use the no-Peek spelling check so “mastered” keeps meaning “can spell it.”
  - Correct: stays 5★ and schedules the next spaced review.
  - Misspell: drops to 4★ and resets SRS so it must be spelled independently again to regain 5★.
- Level gating stays at **2★ per word**, now meaning at least two separate successful Test exposures.
- Level mastery stays at **5★**, now meaning spaced recognition plus independent spelling.

### SRS

- SRS updates happen only in the Test step.
- Full-round completion still advances `srsRoundCounter` so due intervals tick forward.
- Free play no longer advances `srsRoundCounter`, mastery, or SRS.
- Mini-games and free play no longer call SRS/mastery updates.
- Intervals remain round-based: `[0, 1, 2, 3, 5, 8]` by box.

### Mini-games and free play

- Practice/fun only: no mastery stars and no SRS changes.
- Full-round mini-games still increment `gamesPlayed` for their game.
- Free play still increments `gamesPlayed` for the chosen game.
- Free play no longer increments `roundsCompleted`; only finishing a full six-step round counts toward round stickers.
- Game stickers remain unlockable through both full-round games and free play.

### Streak

- Streak means consecutive first-try **Test** answers across full rounds in a session.
- Wrong Test answer or “Not sure” resets the current streak to 0.
- Mini-games and Peek do not affect the Test streak.
- Current streak resets on reload/new session; **best streak is saved in localStorage only**, never in save codes.
- Retune streak sticker thresholds to **8, 16, 24, 32, 40** (roughly one through five perfect Test rounds in a session).

### Remove generic stars currency

- Remove `totalStars` from progress state, storage normalization, save-code encoding, UI, and sticker conditions.
- Repurpose the legacy total-star stickers into mastery, round, word-check, and word-milestone stickers.
- Keep per-word mastery stars as the only “stars” shown.
- Update headers/summaries to show meaningful stats: mastery stars earned in the Test, Test correct, best session streak, first-try practice, words practiced.

### Save codes

- Keep the existing 3-, 4-, and 5-word CVCC bit layouts and checksums so old codes still decode.
- New codes write zero into the legacy generic-star and streak bit fields.
- Old 3/4/5-word codes and legacy `HWT1` codes keep decoding; legacy star/streak fields are ignored.
- Word-count selection now depends only on unlocked level index, mastered-word count, and rounds completed:
  - 3 words: up to 4 levels, 29 mastered, 31 rounds
  - 4 words: up to 8 levels, 63 mastered, 63 rounds
  - 5 words: beyond that

## Implementation checklist

1. Update progress types/storage: remove `totalStars`, keep local-only `bestStreak`, reset `currentStreak` on load.
2. Update SRS/round flow:
   - Test-only mastery/SRS updates and ordered Test results for streak calculation.
   - Spelling check enforcement for 4★/5★ words.
   - Remove practice SRS updates and free-play round counters.
3. Update Test UI:
   - Preserve ordered answers from the Test.
   - Add a no-Peek letter-tile spelling check for words at 4★+.
4. Update UI copy and stats:
   - Activity header, round summary, home summary, sticker album, profile/save-code modal, student gate.
   - Repurpose sticker catalog thresholds.
5. Update save codes with backward-compatible zeroed legacy fields.
6. Update/add tests for mastery, spelling, streak, practice-only mini-games/free play, save codes, and UI stats.
7. Run `npm run check` and `npm run build`.
