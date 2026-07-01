import { ProgressionPrediction } from '@workspace/shared';

// Male weight caps in kg
const MALE_CAPS: Record<string, number> = {
  'Barbell Bench Press': 140,
  'بنش بريس بالبار': 140,
  'Barbell Squat': 180,
  'سكوات بالبار': 180,
  'Deadlift': 200,
  'ديدليفت': 200,
  'Overhead Press': 90,
  'أوفرهيد برس بالبار': 90,
  'Barbell Row': 120,
  'بارب رو': 120,
  'Dumbbell Curl': 30,
  'Lateral Raises': 20
};

export function calculateProgression(params: {
  userId: string;
  exerciseId: string;
  exerciseName: string;
  startingWeightKg: number;
  currentWeightKg: number;
  totalSessions: number;
  splitMultiplier: number;
  userGender: 'MALE' | 'FEMALE';
  isCompound: boolean;
}): ProgressionPrediction[] {
  const {
    exerciseName,
    startingWeightKg,
    currentWeightKg,
    totalSessions,
    splitMultiplier,
    userGender,
    isCompound
  } = params;

  // Determine cap
  let rawCap = 100; // Default cap
  if (MALE_CAPS[exerciseName]) {
    rawCap = MALE_CAPS[exerciseName];
  } else if (isCompound) {
    rawCap = 130;
  } else {
    rawCap = 40;
  }

  const cap = userGender === 'FEMALE' ? rawCap * 0.65 : rawCap;

  // Classify lifter level
  // 1 session per week roughly. 3 months ~= 12 sessions. 12 months ~= 48 sessions.
  const isBeginner = totalSessions < 12;

  // Calculate historical rate if we have history
  let actualWeeklyRate = 0;
  if (totalSessions > 1) {
    const totalWeeks = Math.max(1, totalSessions / 2); // Assume average 2 sessions per week per muscle group/lift
    actualWeeklyRate = Math.max(0, (currentWeightKg - startingWeightKg) / totalWeeks);
  }

  const isAdvanced = totalSessions >= 48 || (totalSessions >= 12 && actualWeeklyRate < 0.5);
  const isIntermediate = !isBeginner && !isAdvanced;

  const targetWeeks = [4, 8, 12, 24, 52];
  const labels = ["بعد شهر", "بعد شهرين", "بعد 3 شهور", "بعد 6 شهور", "بعد سنة"];

  return targetWeeks.map((weeks, idx) => {
    let predictedKg = currentWeightKg;

    if (isBeginner) {
      // Linear progression: +2.5kg compound, +1.25kg isolation per week
      const incrementPerWeek = isCompound ? 2.5 : 1.25;
      const weeklyRate = incrementPerWeek * splitMultiplier;
      predictedKg = startingWeightKg + (weeks * weeklyRate);
    } else if (isIntermediate) {
      // Use real rate with split multiplier and diminishing returns
      const weeklyRate = (actualWeeklyRate || (isCompound ? 1.0 : 0.5)) * splitMultiplier;
      // diminishing returns factor: 0.85^(weeks/4)
      const diminishingFactor = Math.pow(0.85, weeks / 4);
      predictedKg = currentWeightKg + (weeklyRate * weeks * diminishingFactor);
    } else {
      // Advanced progression: monthly rate projection
      const monthlyRate = Math.max(0.25, (actualWeeklyRate * 4) || (isCompound ? 0.75 : 0.35)) * splitMultiplier;
      const months = weeks / 4;
      predictedKg = currentWeightKg + (monthlyRate * months);
    }

    // Never exceed the gender-based cap
    if (predictedKg > cap) {
      predictedKg = cap;
    }

    // Round to nearest 2.5kg (standard plate increments)
    const roundedKg = Math.round(predictedKg / 2.5) * 2.5;

    return {
      week: weeks,
      predictedKg: Math.max(currentWeightKg, roundedKg),
      label: labels[idx]
    };
  });
}
