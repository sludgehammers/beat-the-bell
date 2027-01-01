// Local prototype progress. Replace with a server-side account store when available.
const STORAGE_KEY = 'btb-quiz-progress-v1';
type Subject = 'Maths' | 'English' | 'Science';
type Progress = { balance: number; best: Record<Subject, number> };
const empty = (): Progress => ({ balance: 0, best: { Maths: 0, English: 0, Science: 0 } });
let fallback = empty();
let storageUnavailable = false;

function safeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function readProgress(): Progress {
  if (storageUnavailable) return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const data = JSON.parse(raw);
    return {
      balance: safeNumber(data?.balance),
      best: {
        Maths: safeNumber(data?.best?.Maths),
        English: safeNumber(data?.best?.English),
        Science: safeNumber(data?.best?.Science)
      }
    };
  } catch { return fallback; }
}

export function getRewardBalance(): number {
  return readProgress().balance;
}

export function recordQuizResult(subject: Subject, score: number, correctAnswers: number) {
  const progress = readProgress();
  const previousBest = progress.best[subject];
  progress.best[subject] = Math.max(previousBest, safeNumber(score));
  progress.balance = Math.min(Number.MAX_SAFE_INTEGER, progress.balance + safeNumber(correctAnswers) * 10);
  fallback = progress;
  let saved = false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    saved = true;
  } catch { storageUnavailable = true; }
  return { bestScore: progress.best[subject], isNewBest: score > previousBest, saved };
}
