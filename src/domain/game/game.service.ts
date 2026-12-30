import { prisma } from '../../prisma';
import { z } from 'zod';
import { BIBLE_WORDLE_CATALOG, SEED_TRIVIA_QUESTIONS } from './game.catalog';

export { BIBLE_WORDLE_CATALOG, SEED_TRIVIA_QUESTIONS };

const BONUS_POINTS_PER_CORRECT = 10;
const DAILY_BONUS_POINT_CAP = 100;
const BONUS_ROUND_SIZE = 5;

export const submitAnswerSchema = z.object({
  questionId: z.string().uuid(),
  answer: z.string().min(1, 'Jawaban tidak boleh kosong'),
});

export const submitWordleSchema = z.object({
  wordleId: z.string().uuid(),
  guess: z.string().min(3).max(10),
});

export class GameService {
  /**
   * Helper to get today's date string in Asia/Jakarta timezone
   */
  private getJakartaTodayStr(): string {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const parts = formatter.formatToParts(new Date());
    const year = parts.find((p) => p.type === 'year')!.value;
    const month = parts.find((p) => p.type === 'month')!.value.padStart(2, '0');
    const day = parts.find((p) => p.type === 'day')!.value.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // =========================================================================
  // 1. WORDLE FIRMAN (DAILY BIBLE WORDLE)
  // =========================================================================

  /**
   * Mengambil atau membuat tantangan Wordle Firman untuk hari ini.
   */
  async getTodayWordle(memberId: string, tenantId: string) {
    const dateStr = this.getJakartaTodayStr();

    // 1. Cari data Wordle hari ini
    let wordleDay = await prisma.bibleWordleDay.findFirst({
      where: {
        dateStr,
        OR: [{ tenantId }, { tenantId: null }]
      }
    });

    // 2. Jika belum ada, ambil kata dari katalog berdasarkan index tanggal
    if (!wordleDay) {
      // Formula hari deterministik
      const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
      const catalogItem = BIBLE_WORDLE_CATALOG[dayOfYear % BIBLE_WORDLE_CATALOG.length];

      wordleDay = await prisma.bibleWordleDay.create({
        data: {
          tenantId,
          dateStr,
          word: catalogItem.word.toUpperCase(),
          clue: catalogItem.clue,
          passageReference: catalogItem.passageReference,
          passageText: catalogItem.passageText,
          devotionalSnippet: catalogItem.devotionalSnippet,
          points: 30
        }
      });
    }

    // 3. Ambil riwayat tebakan member hari ini
    const attempt = await prisma.bibleWordleAttempt.findUnique({
      where: {
        memberId_wordleDayId: {
          memberId,
          wordleDayId: wordleDay.id
        }
      }
    });

    const guesses = (attempt?.guesses as string[]) || [];
    const isSolved = attempt?.isSolved || false;
    const isGameOver = isSolved || guesses.length >= 6;

    // Evaluasi riwayat tebakan menjadi kotak warna
    const evaluatedGuesses = guesses.map(g => this.evaluateWordleGuess(g, wordleDay!.word));

    return {
      id: wordleDay.id,
      dateStr: wordleDay.dateStr,
      wordLength: wordleDay.word.length,
      clue: wordleDay.clue,
      points: wordleDay.points,
      guesses,
      evaluatedGuesses,
      isSolved,
      isGameOver,
      remainingAttempts: Math.max(0, 6 - guesses.length),
      // Hanya kirim kata rahasia dan renungan jika permainan sudah selesai
      word: isGameOver ? wordleDay.word : null,
      passageReference: isGameOver ? wordleDay.passageReference : null,
      passageText: isGameOver ? wordleDay.passageText : null,
      devotionalSnippet: isGameOver ? wordleDay.devotionalSnippet : null,
    };
  }

  /**
   * Evaluasi tebakan Wordle (CORRECT = hijau, PRESENT = kuning, ABSENT = abu-abu)
   */
  private evaluateWordleGuess(guess: string, targetWord: string) {
    const target = targetWord.toUpperCase();
    const g = guess.toUpperCase();
    const result: { letter: string; status: 'CORRECT' | 'PRESENT' | 'ABSENT' }[] = [];
    const targetLetters = target.split('');
    const matched = new Array(target.length).fill(false);

    // Langkah 1: Cek posisi yang tepat (Hijau)
    for (let i = 0; i < g.length; i++) {
      if (g[i] === target[i]) {
        result[i] = { letter: g[i], status: 'CORRECT' };
        matched[i] = true;
      }
    }

    // Langkah 2: Cek huruf yang ada tapi beda posisi (Kuning)
    for (let i = 0; i < g.length; i++) {
      if (result[i]) continue;

      let foundIndex = -1;
      for (let j = 0; j < targetLetters.length; j++) {
        if (!matched[j] && targetLetters[j] === g[i]) {
          foundIndex = j;
          break;
        }
      }

      if (foundIndex !== -1) {
        result[i] = { letter: g[i], status: 'PRESENT' };
        matched[foundIndex] = true;
      } else {
        result[i] = { letter: g[i], status: 'ABSENT' };
      }
    }

    return result;
  }

  /**
   * Submit tebakan kata Wordle Firman
   */
  async submitWordleGuess(memberId: string, tenantId: string, data: { wordleId: string; guess: string }) {
    const parsed = submitWordleSchema.parse(data);
    const cleanGuess = parsed.guess.trim().toUpperCase();

    const wordleDay = await prisma.bibleWordleDay.findUnique({
      where: { id: parsed.wordleId }
    });
    if (!wordleDay) {
      throw new Error('Data Wordle tidak ditemukan');
    }

    if (cleanGuess.length !== wordleDay.word.length) {
      throw new Error(`Panjang kata harus ${wordleDay.word.length} huruf.`);
    }

    // Ambil atau inisialisasi attempt
    let attempt = await prisma.bibleWordleAttempt.findUnique({
      where: {
        memberId_wordleDayId: {
          memberId,
          wordleDayId: wordleDay.id
        }
      }
    });

    if (attempt?.isSolved) {
      throw new Error('Anda sudah berhasil menyelesaikan Wordle Firman hari ini!');
    }

    const currentGuesses = (attempt?.guesses as string[]) || [];
    if (currentGuesses.length >= 6) {
      throw new Error('Kesempatan menebak hari ini telah habis (maksimal 6 kali).');
    }

    const newGuesses = [...currentGuesses, cleanGuess];
    const isSolved = cleanGuess === wordleDay.word.toUpperCase();
    const isGameOver = isSolved || newGuesses.length >= 6;

    // Hitung poin: makin sedikit tebakan makin tinggi poin (bonus)
    let pointsEarned = 0;
    if (isSolved) {
      const attemptsCount = newGuesses.length;
      if (attemptsCount === 1) pointsEarned = 50;
      else if (attemptsCount <= 3) pointsEarned = 35;
      else pointsEarned = 25;
    }

    // Simpan attempt
    if (attempt) {
      attempt = await prisma.bibleWordleAttempt.update({
        where: { id: attempt.id },
        data: {
          guesses: newGuesses,
          isSolved,
          pointsEarned
        }
      });
    } else {
      attempt = await prisma.bibleWordleAttempt.create({
        data: {
          wordleDayId: wordleDay.id,
          memberId,
          guesses: newGuesses,
          isSolved,
          pointsEarned
        }
      });
    }

    // Update profil skor jika berhasil
    if (pointsEarned > 0) {
      await this.addPointsAndStreak(memberId, tenantId, pointsEarned);
    }

    const evaluation = this.evaluateWordleGuess(cleanGuess, wordleDay.word);
    const evaluatedGuesses = newGuesses.map(g => this.evaluateWordleGuess(g, wordleDay.word));

    return {
      evaluation,
      evaluatedGuesses,
      guesses: newGuesses,
      isSolved,
      isGameOver,
      pointsEarned,
      remainingAttempts: Math.max(0, 6 - newGuesses.length),
      word: isGameOver ? wordleDay.word : null,
      passageReference: isGameOver ? wordleDay.passageReference : null,
      passageText: isGameOver ? wordleDay.passageText : null,
      devotionalSnippet: isGameOver ? wordleDay.devotionalSnippet : null,
    };
  }

  // =========================================================================
  // 2. TANGGA IMAN (THEMED BIBLE TRIVIA)
  // =========================================================================

  /**
   * Seed & top-up soal otomatis agar tenant selalu mendapatkan seluruh bank soal terbaru
   */
  private async ensureTriviaQuestionsSeeded(tenantId: string) {
    const existing = await prisma.bibleQuestion.findMany({
      where: { tenantId, type: 'QUIZ' },
      select: { question: true },
    });
    const existingSet = new Set(existing.map((e) => e.question));
    const missing = SEED_TRIVIA_QUESTIONS.filter((q) => !existingSet.has(q.question));

    if (missing.length > 0) {
      await prisma.bibleQuestion.createMany({
        data: missing.map((q) => ({
          tenantId,
          type: 'QUIZ',
          category: q.category,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          passageReference: q.passageReference,
          explanation: q.explanation,
          points: q.points,
        })),
      });
    }
  }

  /**
   * Mengambil daftar pertanyaan Tangga Iman (Pilihan Ganda Bersih)
   */
  async getTriviaQuestions(memberId: string, tenantId: string, category?: string) {
    await this.ensureTriviaQuestionsSeeded(tenantId);

    const whereClause: any = {
      tenantId,
      type: 'QUIZ',
    };
    if (category && category !== 'ALL') {
      whereClause.category = category;
    }

    const questions = await prisma.bibleQuestion.findMany({
      where: whereClause,
      orderBy: { createdAt: 'asc' },
      take: 100
    });

    const questionIds = questions.map(q => q.id);
    const attempts = await prisma.bibleGameAttempt.findMany({
      where: {
        memberId,
        questionId: { in: questionIds }
      }
    });

    return questions.map(q => {
      const attempt = attempts.find(a => a.questionId === q.id);
      let optionsArray: string[] = [];
      if (Array.isArray(q.options)) {
        optionsArray = q.options as string[];
      } else if (typeof q.options === 'string') {
        try { optionsArray = JSON.parse(q.options); } catch { optionsArray = []; }
      }

      return {
        id: q.id,
        category: q.category || 'UMUM',
        question: q.question,
        options: optionsArray,
        points: q.points,
        passageReference: attempt ? q.passageReference : null,
        explanation: attempt ? q.explanation : null,
        correctAnswer: attempt ? q.correctAnswer : null,
        isAttempted: !!attempt,
        isCorrect: attempt ? attempt.isCorrect : null,
        userAnswer: attempt ? (attempt as any).userAnswer || null : null
      };
    });
  }

  /**
   * Submit jawaban Tangga Iman (Pilihan Ganda)
   */
  async submitTriviaAnswer(memberId: string, tenantId: string, data: { questionId: string; answer: string }) {
    const parsed = submitAnswerSchema.parse(data);
    const { questionId, answer } = parsed;

    const question = await prisma.bibleQuestion.findFirst({
      where: { id: questionId, tenantId },
    });
    if (!question) {
      throw new Error('Pertanyaan tidak ditemukan');
    }

    const existingAttempt = await prisma.bibleGameAttempt.findUnique({
      where: {
        memberId_questionId: {
          memberId,
          questionId,
        },
      },
    });
    if (existingAttempt) {
      throw new Error('Pertanyaan ini sudah pernah Anda jawab');
    }

    // Bersihkan dan periksa kecocokan pilihan ganda
    const cleanUser = answer.trim().toLowerCase();
    const cleanCorrect = question.correctAnswer.trim().toLowerCase();
    const isCorrect = cleanUser === cleanCorrect;
    const pointsEarned = isCorrect ? question.points : 0;

    await prisma.bibleGameAttempt.create({
      data: {
        tenantId,
        memberId,
        questionId,
        isCorrect,
        pointsEarned,
      },
    });

    if (pointsEarned > 0) {
      await this.addPointsAndStreak(memberId, tenantId, pointsEarned);
    }

    return {
      isCorrect,
      pointsEarned,
      correctAnswer: question.correctAnswer,
      passageReference: question.passageReference,
      explanation: question.explanation || 'Terus belajar firman Tuhan setiap hari untuk menumbuhkan iman.',
    };
  }

  // =========================================================================
  // 2B. RONDE BONUS / MAIN LAGI (ENDLESS RANDOMIZED WITH DAILY POINT CAP)
  // =========================================================================

  private async getDailyBonusStatus(memberId: string, tenantId: string) {
    const todayStr = this.getJakartaTodayStr();
    const actionKey = `GAME_BONUS_WIN:${todayStr}`;
    const winsToday = await prisma.memberActivityLog.count({
      where: { tenantId, memberId, action: actionKey },
    });
    const dailyBonusEarned = Math.min(DAILY_BONUS_POINT_CAP, winsToday * BONUS_POINTS_PER_CORRECT);
    const remainingBonusPoints = Math.max(0, DAILY_BONUS_POINT_CAP - dailyBonusEarned);
    return {
      todayStr,
      actionKey,
      dailyBonusEarned,
      dailyBonusCap: DAILY_BONUS_POINT_CAP,
      remainingBonusPoints,
      pointsPerCorrect: BONUS_POINTS_PER_CORRECT,
    };
  }

  async getBonusTriviaRound(memberId: string, tenantId: string, category?: string) {
    await this.ensureTriviaQuestionsSeeded(tenantId);

    const whereClause: any = { tenantId, type: 'QUIZ' };
    if (category && category !== 'ALL') {
      whereClause.category = category;
    }

    const allQuestions = await prisma.bibleQuestion.findMany({ where: whereClause });
    // Fisher-Yates shuffle
    const shuffled = [...allQuestions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const picked = shuffled.slice(0, BONUS_ROUND_SIZE).map((q) => {
      let optionsArray: string[] = [];
      if (Array.isArray(q.options)) {
        optionsArray = [...(q.options as string[])];
      } else if (typeof q.options === 'string') {
        try { optionsArray = JSON.parse(q.options); } catch { optionsArray = []; }
      }
      // Shuffle options for fresh challenge
      for (let i = optionsArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [optionsArray[i], optionsArray[j]] = [optionsArray[j], optionsArray[i]];
      }

      return {
        id: q.id,
        category: q.category || 'UMUM',
        question: q.question,
        options: optionsArray,
        points: BONUS_POINTS_PER_CORRECT,
      };
    });

    const bonusStatus = await this.getDailyBonusStatus(memberId, tenantId);

    return {
      questions: picked,
      dailyBonusEarned: bonusStatus.dailyBonusEarned,
      dailyBonusCap: bonusStatus.dailyBonusCap,
      remainingBonusPoints: bonusStatus.remainingBonusPoints,
      pointsPerCorrect: bonusStatus.pointsPerCorrect,
    };
  }

  async submitBonusTriviaAnswer(memberId: string, tenantId: string, data: { questionId: string; answer: string }) {
    const parsed = submitAnswerSchema.parse(data);
    const { questionId, answer } = parsed;

    const question = await prisma.bibleQuestion.findFirst({
      where: { id: questionId, tenantId },
    });
    if (!question) {
      throw new Error('Pertanyaan tidak ditemukan');
    }

    const cleanUser = answer.trim().toLowerCase();
    const cleanCorrect = question.correctAnswer.trim().toLowerCase();
    const isCorrect = cleanUser === cleanCorrect;

    const bonusStatus = await this.getDailyBonusStatus(memberId, tenantId);
    let pointsEarned = 0;

    if (isCorrect && bonusStatus.remainingBonusPoints > 0) {
      pointsEarned = Math.min(BONUS_POINTS_PER_CORRECT, bonusStatus.remainingBonusPoints);
      await prisma.memberActivityLog.create({
        data: {
          tenantId,
          memberId,
          action: bonusStatus.actionKey,
          device: 'MOBILE',
        },
      });
      await this.addPointsAndStreak(memberId, tenantId, pointsEarned);
    }

    const updatedStatus = await this.getDailyBonusStatus(memberId, tenantId);

    return {
      isCorrect,
      pointsEarned,
      capReached: isCorrect && pointsEarned === 0,
      dailyBonusEarned: updatedStatus.dailyBonusEarned,
      dailyBonusCap: updatedStatus.dailyBonusCap,
      remainingBonusPoints: updatedStatus.remainingBonusPoints,
      correctAnswer: question.correctAnswer,
      passageReference: question.passageReference,
      explanation: question.explanation || 'Terus belajar firman Tuhan setiap hari untuk menumbuhkan iman.',
    };
  }

  // =========================================================================
  // 3. STATISTIK & LEADERBOARD
  // =========================================================================

  private async addPointsAndStreak(memberId: string, tenantId: string, points: number) {
    let score = await prisma.memberGameScore.findUnique({
      where: { memberId },
    });

    const todayStr = this.getJakartaTodayStr();
    const today = new Date(`${todayStr}T00:00:00.000+07:00`);
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayStr = `${yesterday.getFullYear()}-${(yesterday.getMonth() + 1).toString().padStart(2, '0')}-${yesterday.getDate().toString().padStart(2, '0')}`;

    let newStreak = 1;

    if (score) {
      if (score.lastPlayedAt) {
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Jakarta',
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
        });
        const parts = formatter.formatToParts(new Date(score.lastPlayedAt));
        const lastYear = parts.find((p) => p.type === 'year')!.value;
        const lastMonth = parts.find((p) => p.type === 'month')!.value.padStart(2, '0');
        const lastDay = parts.find((p) => p.type === 'day')!.value.padStart(2, '0');
        const lastPlayedStr = `${lastYear}-${lastMonth}-${lastDay}`;

        if (lastPlayedStr === todayStr) {
          newStreak = score.currentStreak;
        } else if (lastPlayedStr === yesterdayStr) {
          newStreak = score.currentStreak + 1;
        } else {
          newStreak = 1;
        }
      }

      const maxStreak = Math.max(score.maxStreak, newStreak);

      await prisma.memberGameScore.update({
        where: { memberId },
        data: {
          totalPoints: score.totalPoints + points,
          currentStreak: newStreak,
          maxStreak,
          lastPlayedAt: new Date(),
        },
      });
    } else {
      await prisma.memberGameScore.create({
        data: {
          tenantId,
          memberId,
          totalPoints: points,
          currentStreak: newStreak,
          maxStreak: newStreak,
          lastPlayedAt: new Date(),
        },
      });
    }
  }

  async getGameProfile(memberId: string, tenantId: string) {
    let score = await prisma.memberGameScore.findUnique({
      where: { memberId },
    });

    if (!score) {
      return {
        totalPoints: 0,
        currentStreak: 0,
        maxStreak: 0,
        rank: '-',
      };
    }

    const higherScoresCount = await prisma.memberGameScore.count({
      where: {
        tenantId,
        totalPoints: {
          gt: score.totalPoints,
        },
      },
    });

    return {
      totalPoints: score.totalPoints,
      currentStreak: score.currentStreak,
      maxStreak: score.maxStreak,
      lastPlayedAt: score.lastPlayedAt,
      rank: higherScoresCount + 1,
    };
  }

  async getLeaderboard(tenantId: string, limit = 20) {
    const scores = await prisma.memberGameScore.findMany({
      where: { tenantId },
      orderBy: { totalPoints: 'desc' },
      take: limit,
      include: {
        member: {
          select: {
            firstName: true,
            lastName: true,
            photoUrl: true,
          },
        },
      },
    });

    return scores.map((s, index) => ({
      rank: index + 1,
      memberId: s.memberId,
      name: `${s.member.firstName} ${s.member.lastName || ''}`.trim(),
      photoUrl: s.member.photoUrl,
      totalPoints: s.totalPoints,
      currentStreak: s.currentStreak,
    }));
  }

  // Backward compatibility alias
  async getTodayQuestions(memberId: string, tenantId: string) {
    return this.getTriviaQuestions(memberId, tenantId);
  }

  async submitAnswer(memberId: string, tenantId: string, data: { questionId: string; answer: string }) {
    return this.submitTriviaAnswer(memberId, tenantId, data);
  }
}

