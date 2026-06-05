export interface DailyLogInput {
  sleepHours: number;
  workoutDurationMinutes: number;
  nutrientWindowMet: boolean;
  dailySectorsCleared: number; // Max 5 (Arms, Abs, Forearms, Neck, Jaw)
  dietViolated: boolean; // Blacklisted food trigger
}

export interface EngineOutput {
  score: number;
  rank: 'DEMON BACK ACTIVATED' | 'GOLDEN ERA OAK' | 'MAINTENANCE MODE' | 'CATABOLIC CRISIS';
  themeColor: string; // Tailwind class string for text/borders
  glowColor: string;  // Tailwind class string for drop shadows
  testosteroneLevel: number;
  cortisolLevel: number;
}

export function calculateAnabolicState(log: DailyLogInput): EngineOutput {
  if (log.dietViolated) {
    return {
      score: 30,
      rank: 'CATABOLIC CRISIS',
      themeColor: 'text-rose-500 border-rose-500/20 bg-rose-950/10',
      glowColor: 'shadow-[0_0_15px_rgba(244,63,94,0.2)]',
      testosteroneLevel: 25,
      cortisolLevel: 95
    };
  }

  let sleepPoints = log.sleepHours >= 7.5 ? 30 : log.sleepHours >= 6 ? 15 : 0;
  
  let workoutPoints = 0;
  if (log.workoutDurationMinutes >= 45 && log.workoutDurationMinutes <= 70) workoutPoints = 25;
  else if (log.workoutDurationMinutes > 70 && log.workoutDurationMinutes <= 90) workoutPoints = 10;

  let nutrientPoints = log.nutrientWindowMet ? 25 : 0;
  let musclePoints = (log.dailySectorsCleared / 5) * 20;

  const totalScore = Math.min(100, sleepPoints + workoutPoints + nutrientPoints + musclePoints);

  let rank: EngineOutput['rank'] = 'MAINTENANCE MODE';
  let themeColor = 'text-zinc-400 border-zinc-800 bg-zinc-900/40';
  let glowColor = 'shadow-none';

  if (totalScore >= 90) {
    rank = 'DEMON BACK ACTIVATED';
    themeColor = 'text-rose-500 border-rose-500/30 bg-rose-950/10';
    glowColor = 'shadow-[0_0_15px_rgba(244,63,94,0.3)]';
  } else if (totalScore >= 75) {
    rank = 'GOLDEN ERA OAK';
    themeColor = 'text-amber-500 border-amber-500/30 bg-amber-950/10';
    glowColor = 'shadow-[0_0_15px_rgba(251,191,36,0.2)]';
  } else if (totalScore < 50) {
    rank = 'CATABOLIC CRISIS';
    themeColor = 'text-rose-600 border-rose-600/30 bg-rose-950/20';
    glowColor = 'shadow-[0_0_15px_rgba(225,29,72,0.3)]';
  }

  return {
    score: totalScore,
    rank,
    themeColor,
    glowColor,
    testosteroneLevel: Math.round(totalScore * 0.95),
    cortisolLevel: log.dietViolated ? 95 : Math.max(10, 100 - totalScore)
  };
}
