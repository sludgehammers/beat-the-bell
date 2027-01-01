
import { getRewardBalance, recordQuizResult } from './quizProgress';
import {
  mathsQuestions,
  englishQuestions,
  scienceQuestions
} from './questionBank';

export interface QuizQuestion {
  question: string;
  answers: string[];
  correctAnswer: number;
}



export function renderQuiz(): string {
  const subjectName =
    window.location.hash === '#english'
      ? 'English'
      : window.location.hash === '#science'
        ? 'Science'
        : 'Maths';

  return `
    <section class="quiz-container" aria-labelledby="quiz-title">
      <h2 id="quiz-title">GCSE ${subjectName} Challenge</h2>

      <div class="quiz-header">
        <p>Time Remaining: <span id="quiz-timer">02:00</span></p>
        <p>Score: <span id="quiz-score">0</span></p>
        <p>Streak: <span id="quiz-streak">0</span></p>
        <p>Multiplier: <span id="quiz-multiplier">x1</span></p>
        <p>Difficulty: <span id="quiz-difficulty" data-difficulty="easy">Easy</span></p>
      </div>

      <div class="quiz-question">
        <h3 id="question-text"></h3>
        <div class="quiz-answers"></div>
      </div>

      <p id="quiz-combo-message" aria-live="polite"></p>
      <p id="quiz-feedback" aria-live="polite"></p>
    </section>
  `;
}

export function bindQuiz(): void {
  const subjectName =
    window.location.hash === '#english'
      ? 'English'
      : window.location.hash === '#science'
        ? 'Science'
        : 'Maths';

  const selectedSubject =
    subjectName === 'English'
      ? englishQuestions
      : subjectName === 'Science'
        ? scienceQuestions
        : mathsQuestions;



  const questionText = document.querySelector<HTMLElement>('#question-text');
  const answersContainer = document.querySelector<HTMLElement>('.quiz-answers');
  const feedback = document.querySelector<HTMLElement>('#quiz-feedback');
  const scoreDisplay = document.querySelector<HTMLElement>('#quiz-score');
  const streakDisplay = document.querySelector<HTMLElement>('#quiz-streak');
  const multiplierDisplay = document.querySelector<HTMLElement>('#quiz-multiplier');
  const timerDisplay = document.querySelector<HTMLElement>('#quiz-timer');

  if (
    !questionText || !answersContainer || !feedback ||
    !scoreDisplay || !streakDisplay || !multiplierDisplay || !timerDisplay
  ) {
    return;
  }

  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let correctAnswers = 0;
  let totalAnswered = 0;
  let answered = false;
  let quizFinished = false;
  const quizContainer = questionText.closest<HTMLElement>('.quiz-container');
  const mistakes: { question: string; selected: string; correct: string }[] = [];

  const quizDuration = 120;
  const endTime = Date.now() + quizDuration * 1000;

  let nextQuestionTimeout: number | undefined;
  let countdown: number | undefined;

  

  
type Difficulty = 'Easy' | 'Medium' | 'Hard';

function getDifficulty(): Difficulty {
  if (streak >= 7) return 'Hard';
  if (streak >= 4) return 'Medium';
  return 'Easy';
}

// Question positions are 1-based in these lists.
const easyPositions: Record<string, number[]> = {
  Maths: [
    1, 2, 3, 5, 7, 11, 13, 16, 17, 19,
    21, 23, 24, 25, 28, 30, 33, 41, 43, 44,
    50, 51, 53, 54, 59, 60
  ],
  English: [
    1, 2, 3, 4, 5, 6, 7, 11, 12, 13,
    14, 15, 16, 21, 22, 24, 31, 35, 44, 47,
    48, 49, 61, 62, 65, 66, 70, 71, 81, 95
  ],
  Science: [
    1, 2, 3, 4, 5, 7, 8, 9, 13, 19,
    20, 25, 28, 29, 31, 32, 35, 41, 42, 43,
    44, 49, 50, 60, 61, 62, 63, 64, 68, 70,
    72, 82, 85, 95
  ]
};

const hardPositions: Record<string, number[]> = {
  Maths: [
    47, 48, 49, 61, 62, 63, 64, 65, 66, 67,
    68, 69, 70, 71, 72, 73, 74, 75, 76, 77,
    78, 79, 80, 81, 82, 83, 84, 85, 86, 87,
    88, 89, 90, 93, 98, 99, 100
  ],
  English: [
    17, 18, 20, 23, 27, 28, 30, 37, 39, 41,
    42, 43, 45, 46, 51, 53, 56, 59, 63, 67,
    72, 73, 76, 78, 80, 86, 88, 99
  ],
  Science: [
    10, 11, 12, 14, 23, 24, 27, 34, 38, 39,
    46, 48, 51, 53, 55, 58, 59, 67, 69, 73,
    74, 76, 77, 78, 80, 84, 87, 90, 91, 93,
    94, 97, 100
  ]
};

const easySet = new Set(easyPositions[subjectName]);
const hardSet = new Set(hardPositions[subjectName]);

const difficultyBanks: Record<Difficulty, QuizQuestion[]> = {
  Easy: [],
  Medium: [],
  Hard: []
};

selectedSubject.forEach((question, index) => {
  const position = index + 1;

  const difficulty: Difficulty = easySet.has(position)
    ? 'Easy'
    : hardSet.has(position)
      ? 'Hard'
      : 'Medium';

  difficultyBanks[difficulty].push(question);
});

const queues: Record<Difficulty, QuizQuestion[]> = {
  Easy: [],
  Medium: [],
  Hard: []
};

let currentQuestion: QuizQuestion;
let previousQuestion: QuizQuestion | undefined;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char] ?? char));
}

function getNextQuestion(difficulty: Difficulty): QuizQuestion {
  if (queues[difficulty].length === 0) {
    queues[difficulty] = shuffle(difficultyBanks[difficulty]);
    const last = queues[difficulty].length - 1;
    if (last > 0 && queues[difficulty][last] === previousQuestion) {
      [queues[difficulty][last], queues[difficulty][0]] =
        [queues[difficulty][0], queues[difficulty][last]];
    }
  }
  const question = queues[difficulty].pop()!;
  previousQuestion = question;
  const choices = shuffle(question.answers.map((answer, index) => ({ answer, index })));
  return {
    question: question.question,
    answers: choices.map(choice => choice.answer),
    correctAnswer: choices.findIndex(choice => choice.index === question.correctAnswer)
  };
}

  function getMultiplier(): number {
    return Math.max(1, streak - 2);
  }

  
function updateDisplay(): void {
  scoreDisplay!.textContent = String(score);
  streakDisplay!.textContent = String(streak);
  multiplierDisplay!.textContent = `x${getMultiplier()}`;

  // Update the multiplier glow.
  multiplierDisplay!.classList.toggle(
    'combo-active',
    streak >= 4 && streak < 7
  );

  multiplierDisplay!.classList.toggle(
    'combo-fire',
    streak >= 7
  );
}

function showComboEffect(correct: boolean): void {
  const comboMessage =
    document.querySelector<HTMLElement>('#quiz-combo-message');

  if (!comboMessage) return;

  // Restart the animation on each answer.
  multiplierDisplay!.classList.remove('combo-pop');
  comboMessage.classList.remove(
    'combo-message-animate',
    'combo-message-fire'
  );

  void multiplierDisplay!.offsetWidth;

  if (correct) {
    if (streak >= 10) {
      comboMessage.textContent =
        `💥 UNSTOPPABLE! x${getMultiplier()}`;
    } else if (streak >= 7) {
      comboMessage.textContent =
        `🔥 ON FIRE! x${getMultiplier()}`;
    } else if (streak >= 4) {
      comboMessage.textContent =
        `⚡ COMBO! x${getMultiplier()}`;
    } else {
      comboMessage.textContent = '';
    }

    multiplierDisplay!.classList.add('combo-pop');

    if (streak >= 4) {
      comboMessage.classList.add('combo-message-animate');
    }

    if (streak >= 7) {
      comboMessage.classList.add('combo-message-fire');
    }
  } else {
    comboMessage.textContent = '💔 STREAK LOST!';
    comboMessage.classList.add('combo-message-animate');
  }
}


  function showQuestion(): void {
    if (quizFinished || !quizContainer?.isConnected) return;

    if (Date.now() >= endTime) {
      showResults();
      return;
    }

    
const difficulty = getDifficulty();

currentQuestion = getNextQuestion(difficulty);
answered = false;

const difficultyDisplay =
  document.querySelector<HTMLElement>('#quiz-difficulty');

if (difficultyDisplay) {
  difficultyDisplay.textContent = difficulty;
  difficultyDisplay.dataset.difficulty = difficulty.toLowerCase();
}


    questionText!.textContent = currentQuestion.question;
    feedback!.textContent = '';

    answersContainer!.innerHTML = currentQuestion.answers
      .map((answer, index) => `
        <button type="button" class="quiz-answer" data-answer="${index}">
          ${escapeHtml(answer)}
        </button>
      `).join('');

    answersContainer!.querySelectorAll<HTMLButtonElement>('.quiz-answer')
      .forEach((button) => {
        button.addEventListener('click', () => {
          checkAnswer(Number(button.dataset.answer));
        });
      });
  }

  function checkAnswer(selectedAnswer: number): void {
    if (answered || quizFinished || !quizContainer?.isConnected) return;

    if (Date.now() >= endTime) {
      showResults();
      return;
    }

    answered = true;
    totalAnswered++;

    if (selectedAnswer === currentQuestion.correctAnswer) {
      streak++;
      correctAnswers++;

      bestStreak = Math.max(bestStreak, streak);

      const multiplier = getMultiplier();
      const earnedPoints = 10 * multiplier;

      score += earnedPoints;

      feedback!.textContent =
        `Correct! +${earnedPoints} points (x${multiplier})`;
    } else {
      streak = 0;
      mistakes.push({
        question: currentQuestion.question,
        selected: currentQuestion.answers[selectedAnswer],
        correct: currentQuestion.answers[currentQuestion.correctAnswer]
      });

      feedback!.textContent =
        `Incorrect! The correct answer was ${
          currentQuestion.answers[currentQuestion.correctAnswer]
        }. Multiplier reset to x1.`;
    }

    updateDisplay();

showComboEffect(
  selectedAnswer === currentQuestion.correctAnswer
);


    answersContainer!.querySelectorAll<HTMLButtonElement>('button')
      .forEach((button) => {
        const index = Number(button.dataset.answer);
        if (index === currentQuestion.correctAnswer) {
          button.classList.add('answer-correct');
          button.textContent += ' ✓';
        } else if (index === selectedAnswer) {
          button.classList.add('answer-incorrect');
          button.textContent += ' ✗';
        }
        button.disabled = true;
      });

    nextQuestionTimeout = window.setTimeout(() => {
      nextQuestionTimeout = undefined;
      showQuestion();
    }, 800);
  }

  function updateTimer(): void {
    if (quizFinished) return;

    const timeRemaining = Math.max(
      0,
      Math.ceil((endTime - Date.now()) / 1000)
    );

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;

    timerDisplay!.textContent =
      `${String(minutes).padStart(2, '0')}:` +
      `${String(seconds).padStart(2, '0')}`;

    if (timeRemaining <= 0) {
      showResults();
    }
  }

  function showResults(): void {
    if (quizFinished) return;

    quizFinished = true;

    if (countdown !== undefined) {
      window.clearInterval(countdown);
    }

    if (nextQuestionTimeout !== undefined) {
      window.clearTimeout(nextQuestionTimeout);
    }

    const container = quizContainer;
    if (!container?.isConnected) return;
    const result = recordQuizResult(subjectName, score, correctAnswers);
    const rewardPoints = correctAnswers * 10;

   
    
const accuracy = totalAnswered > 0
  ? Math.round((correctAnswers / totalAnswered) * 100)
  : 0;

const grade =
  totalAnswered === 0 ? '—' : accuracy >= 90 ? 'S' :
  accuracy >= 80 ? 'A' :
  accuracy >= 70 ? 'B' :
  accuracy >= 60 ? 'C' :
  accuracy >= 50 ? 'D' : 'E';

const gradeMessage =
  totalAnswered === 0 ? 'TRY AGAIN!' : accuracy >= 90 ? 'LEGENDARY PERFORMANCE!' :
  accuracy >= 80 ? 'AMAZING WORK!' :
  accuracy >= 70 ? 'GREAT JOB!' :
  accuracy >= 60 ? 'NICE WORK!' :
  'KEEP PRACTISING!';

container.innerHTML = `
  <div class="quiz-results arcade-results">

    <div class="results-heading">
      <div class="results-trophy">🏆</div>
      <h2>TIME'S UP!</h2>
      <p>THE BELL HAS RUNG!</p>
    </div>

    <div class="results-score-card">
      <p class="results-label">YOUR FINAL SCORE</p>
      <h1 id="animated-final-score">0</h1>
      <div class="results-grade">
        ARCADE RANK ${grade} · ${gradeMessage}
      </div>
    </div>

    <div class="results-stats">
      <div class="results-stat-card">
        <span class="stat-icon">📝</span>
        <strong>${totalAnswered}</strong>
        <span>Questions</span>
      </div>

      <div class="results-stat-card">
        <span class="stat-icon">✅</span>
        <strong>${correctAnswers}</strong>
        <span>Correct</span>
      </div>

      <div class="results-stat-card">
        <span class="stat-icon">🎯</span>
        <strong>${accuracy}%</strong>
        <span>Accuracy</span>
      </div>

      <div class="results-stat-card">
        <span class="stat-icon">🔥</span>
        <strong>${bestStreak}</strong>
        <span>Best Streak</span>
      </div>
    </div>

    <div class="quiz-progress-summary">
      <p><strong>⭐ +${rewardPoints} reward points</strong> · 10 per correct answer</p>
      <p>Balance: <strong>${getRewardBalance().toLocaleString('en-GB')} pts</strong></p>
      <p>${subjectName} personal best: <strong>${result.bestScore.toLocaleString('en-GB')}</strong>${result.isNewBest ? ' · NEW BEST!' : ''}</p>
      ${result.saved ? '' : '<p>Browser storage is unavailable. Progress could not be saved.</p>'}
    </div>
    <details class="quiz-review">
      <summary>Review missed answers (${mistakes.length})</summary>
      ${mistakes.length ? '<ol>' + mistakes.map(item => `<li>
        <strong>${escapeHtml(item.question)}</strong>
        <p class="review-incorrect">Your answer: ${escapeHtml(item.selected)}</p>
        <p class="review-correct">Correct answer: ${escapeHtml(item.correct)}</p>
      </li>`).join('') + '</ol>' : '<p>' + (totalAnswered ? 'No incorrect answers!' : 'No questions answered.') + '</p>'}
    </details>
    <div class="results-actions">
      <button type="button" id="play-again" class="results-play-button">
        🔄 PLAY AGAIN
      </button>

      <a href="#student" class="results-back-button">
        RETURN TO STUDENT DASHBOARD
      </a>
    </div>

  </div>
`;

// Animate the final score.
const animatedScore =
  document.querySelector<HTMLElement>('#animated-final-score');

if (animatedScore) {
  const duration = 1000;
  const start = performance.now();

  function animateScore(now: number): void {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    animatedScore!.textContent =
      String(Math.round(score * eased));

    if (progress < 1 && animatedScore!.isConnected) {
      requestAnimationFrame(animateScore);
    }
  }

  requestAnimationFrame(animateScore);
}


    document.querySelector<HTMLButtonElement>('#play-again')
      ?.addEventListener('click', () => {
        container.outerHTML = renderQuiz();
        bindQuiz();
      });
  }

  // Stop the timer if the quiz is removed from the page.
  countdown = window.setInterval(() => {
    if (!timerDisplay!.isConnected) {
      window.clearInterval(countdown);
      if (nextQuestionTimeout !== undefined) {
        window.clearTimeout(nextQuestionTimeout);
      }
      quizFinished = true;
      return;
    }

    updateTimer();
  }, 200);

  updateDisplay();
  showQuestion();
}

