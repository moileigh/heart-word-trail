import { expect, test, type Locator, type Page } from '@playwright/test';

interface SeedWord {
  id: string;
  setId: string;
}

interface SeedWordProgress {
  attempts: number;
  correct: number;
  stars: number;
  box: number;
  lastSeenRound: number;
  dueAfterRound: number;
}

function buildSeedProgress(words: SeedWord[]) {
  const calendarSetId = words.find((word) => word.id === 'wednesday')?.setId;
  if (!calendarSetId) {
    throw new Error('Expected Wednesday in the loaded word data');
  }

  const wordsMastered: Record<string, SeedWordProgress> = {};
  for (const { id, setId } of words) {
    const isCalendarLevel = setId === calendarSetId;
    // Unlock every level without creating mastered 5-star words (which would
    // switch Quick Check into spelling mode), keep the calendar level in
    // recognition mode, and guarantee Wednesday is selected so the longest
    // calendar word is always exercised.
    const stars = !isCalendarLevel ? 2 : id === 'wednesday' ? 0 : 1;
    wordsMastered[id] = {
      attempts: stars,
      correct: stars,
      stars,
      box: stars,
      lastSeenRound: 0,
      dueAfterRound: 0,
    };
  }

  return {
    username: 'Layout Tester',
    roundsCompleted: 0,
    srsRoundCounter: 0,
    quickChecksCompleted: 0,
    wordsTaughtCount: 0,
    bestStreak: 0,
    currentStreak: 0,
    wordsMastered,
    gamesPlayed: {
      'bubble-pop': 0,
      'tile-builder': 0,
      'heart-detective': 0,
      'sentence-bridge': 0,
    },
    unlockedStickers: [],
    pendingRevealIds: [],
    customWords: [],
    muted: true,
    showHeartHints: false,
    activeRound: null,
  };
}

async function enterSeededApp(page: Page) {
  // Read the app's real auto-discovered word data from the dev server rather than
  // duplicating a CSV parser here.
  await page.goto('/');
  const words = await page.evaluate(async () => {
    const modulePath = '/src/data/words.ts';
    const wordsModule = (await import(/* @vite-ignore */ modulePath)) as {
      HEART_WORDS: { id: string; setId: string }[];
    };
    return wordsModule.HEART_WORDS.map(({ id, setId }) => ({ id, setId }));
  });
  const progress = buildSeedProgress(words);

  await page.addInitScript((seeded) => {
    window.localStorage.setItem('heart-word-trail-progress-v1', JSON.stringify(seeded));
    window.localStorage.setItem(
      'heart-word-trail-profiles-v1',
      JSON.stringify({ 'layout tester': seeded }),
    );
  }, progress);
  await page.reload();

  await page.getByRole('button', { name: /^Layout Tester Level/ }).click();
  await expect(page.getByText('Play a full round and unlock mystery stickers.')).toBeVisible();
}

async function expectNoPageOverflow(page: Page) {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth + 1);
}

async function expectInsideViewport(locator: Locator, page: Page) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(-0.5);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width + 0.5);
}

async function expectNoTextOverflow(locator: Locator) {
  const metrics = await locator.evaluate((el) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function clickChoiceUntilSolved(page: Page, choiceTestId: string, successText: string) {
  const texts = await page.getByTestId(choiceTestId).allTextContents();
  for (const rawText of texts) {
    const text = rawText.trim();
    const choice = page
      .getByTestId(choiceTestId)
      .filter({ hasText: new RegExp(`^${escapeRegExp(text)}$`) });
    if ((await choice.count()) === 0) continue;
    await choice.first().click();
    // Let React commit the click result, then check whether this was the answer.
    await page.evaluate(
      () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
    );
    if (await page.getByText(successText).isVisible()) return text;
  }
  throw new Error(`Could not solve ${choiceTestId} using choices: ${texts.join(', ')}`);
}

test('Bubble Pop bubbles stay inside the meadow stage and long words fit', async ({ page }) => {
  await enterSeededApp(page);
  await page.getByRole('button', { name: /Play Bubble Pop/ }).click();

  let checkedWednesday = false;
  for (let index = 0; index < 8; index++) {
    const options = page.getByTestId('bubble-option');
    await expect(options.first()).toBeVisible();
    const stage = await page.getByTestId('bubble-stage').boundingBox();
    expect(stage).not.toBeNull();

    const optionCount = await options.count();
    const bubbleBoxes: { x: number; y: number; width: number; height: number }[] = [];
    for (let optionIndex = 0; optionIndex < optionCount; optionIndex++) {
      const option = options.nth(optionIndex);
      const box = await option.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(stage!.x - 0.5);
      expect(box!.y).toBeGreaterThanOrEqual(stage!.y - 0.5);
      expect(box!.x + box!.width).toBeLessThanOrEqual(stage!.x + stage!.width + 0.5);
      expect(box!.y + box!.height).toBeLessThanOrEqual(stage!.y + stage!.height + 0.5);
      bubbleBoxes.push(box!);
      await expectNoTextOverflow(option);
    }
    for (let first = 0; first < bubbleBoxes.length; first++) {
      for (let second = first + 1; second < bubbleBoxes.length; second++) {
        const a = bubbleBoxes[first];
        const b = bubbleBoxes[second];
        const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        expect(
          overlapX <= 0.5 || overlapY <= 0.5,
          `bubbles ${first} and ${second} overlap`,
        ).toBe(true);
      }
    }
    await expectNoPageOverflow(page);

    const solvedWord = await clickChoiceUntilSolved(page, 'bubble-option', 'Great reading!');
    if (solvedWord === 'Wednesday') {
      const parts = page.getByTestId('word-part');
      await expect(parts.first()).toBeVisible();
      const boxes = await parts.evaluateAll((els) =>
        els.map((el) => {
          const rect = el.getBoundingClientRect();
          return { top: rect.top, left: rect.left, right: rect.right };
        }),
      );
      const firstTop = boxes[0].top;
      for (const box of boxes) {
        expect(Math.abs(box.top - firstTop)).toBeLessThan(1.5);
        expect(box.left).toBeGreaterThanOrEqual(-0.5);
      }
      const viewport = page.viewportSize()!;
      expect(Math.max(...boxes.map((box) => box.right))).toBeLessThanOrEqual(viewport.width + 0.5);
      await expectNoPageOverflow(page);
      checkedWednesday = true;
      break;
    }

    await page.getByRole('button', { name: /Next Word/ }).click();
  }

  expect(checkedWednesday).toBe(true);
});

test('Sentence Bridge option buttons fit long calendar words', async ({ page }) => {
  await enterSeededApp(page);
  await page.getByRole('button', { name: /Play Sentence Bridge/ }).click();

  let checkedWednesday = false;
  for (let index = 0; index < 8; index++) {
    const choices = page.getByTestId('sentence-choice');
    await expect(choices.first()).toBeVisible();
    const count = await choices.count();
    const texts: string[] = [];
    for (let choiceIndex = 0; choiceIndex < count; choiceIndex++) {
      const choice = choices.nth(choiceIndex);
      texts.push((await choice.textContent())?.trim() ?? '');
      await expectInsideViewport(choice, page);
      await expectNoTextOverflow(choice);
    }
    await expectNoPageOverflow(page);

    if (texts.includes('Wednesday')) {
      checkedWednesday = true;
      break;
    }

    await clickChoiceUntilSolved(page, 'sentence-choice', 'Wonderful sentence reading!');
    await page.getByRole('button', { name: /Next Word/ }).click();
  }

  expect(checkedWednesday).toBe(true);
});

test('Quick Check recognition options fit long calendar words', async ({ page }) => {
  await enterSeededApp(page);
  await page.getByRole('button', { name: /Start Full Round/ }).click();

  let checkedWednesday = false;
  for (let index = 0; index < 8; index++) {
    const choices = page.getByTestId('test-choice');
    await expect(choices.first()).toBeVisible();
    const count = await choices.count();
    const texts: string[] = [];
    for (let choiceIndex = 0; choiceIndex < count; choiceIndex++) {
      const choice = choices.nth(choiceIndex);
      texts.push((await choice.textContent())?.trim() ?? '');
      await expectInsideViewport(choice, page);
      await expectNoTextOverflow(choice);
    }
    await expectNoPageOverflow(page);

    if (texts.includes('Wednesday')) {
      checkedWednesday = true;
      break;
    }

    await page.getByRole('button', { name: /Not sure yet/ }).click();
    await expect(page.getByText(new RegExp(`Word ${index + 2} of 8`))).toBeVisible();
  }

  expect(checkedWednesday).toBe(true);
});

test('Tile Builder letter slots stay on one row for long words', async ({ page }) => {
  await enterSeededApp(page);
  await page.getByRole('button', { name: /Play Tile Builder/ }).click();

  let checkedWednesday = false;
  for (let index = 0; index < 8; index++) {
    const peekButton = page.getByRole('button', { name: 'Peek' });
    await expect(peekButton).toBeVisible();
    await peekButton.click();

    const peekWord = page.getByTestId('peek-word');
    await expect(peekWord).toBeVisible();
    const word = (await peekWord.textContent())?.trim().toLowerCase() ?? '';
    expect(word.length).toBeGreaterThan(0);

    const slots = page.getByRole('button', { name: /^(Empty slot|Remove letter)/ });
    await expect(slots).toHaveCount(word.length);
    const boxes = await slots.evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return { top: rect.top, left: rect.left, right: rect.right };
      }),
    );
    const firstTop = boxes[0].top;
    for (const box of boxes) {
      expect(Math.abs(box.top - firstTop)).toBeLessThan(1.5);
      expect(box.left).toBeGreaterThanOrEqual(-0.5);
    }
    const viewport = page.viewportSize()!;
    expect(Math.max(...boxes.map((box) => box.right))).toBeLessThanOrEqual(viewport.width + 0.5);
    await expectNoPageOverflow(page);

    if (word === 'wednesday') {
      checkedWednesday = true;
      break;
    }

    await page.keyboard.type(word, { delay: 20 });
    await expect(page.getByText('Spelled perfectly!')).toBeVisible();
    await page.getByRole('button', { name: /Next Word/ }).click();
  }

  expect(checkedWednesday).toBe(true);
});
