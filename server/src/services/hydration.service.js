function bmi(profile) {
  if (!profile.heightCm || !profile.weightKg) return null;
  const heightM = profile.heightCm / 100;
  return Number((profile.weightKg / (heightM * heightM)).toFixed(1));
}

function lifestyleBonus(lifestyle) {
  return {
    sedentary: 0,
    moderate: 200,
    active: 400,
    athlete: 700
  }[lifestyle || "moderate"];
}

function weatherBonus(weather) {
  if (!weather) return 0;
  const temperature = weather.temperatureC ?? 25;
  const humidity = weather.humidity ?? 50;
  let bonus = 0;
  if (temperature >= 40) bonus += 900;
  else if (temperature >= 34) bonus += 650;
  else if (temperature >= 29) bonus += 450;
  else if (temperature <= 10) bonus += 150;
  if (humidity >= 75) bonus += 250;
  return bonus;
}

function activityBonus(activities = []) {
  return Math.round(activities.reduce((sum, activity) => {
    const duration = activity.durationMinutes * (activity.intensity === "high" ? 18 : activity.intensity === "low" ? 8 : 12);
    const steps = Math.floor((activity.steps || 0) / 1000) * 60;
    const calories = Math.floor((activity.caloriesBurned || 0) / 100) * 80;
    return sum + duration + steps + calories;
  }, 0));
}

export function calculateHydrationGoal({ profile, weather, activities = [], consumedMl = 0 }) {
  const weight = profile.weightKg || 70;
  const baseMl = Math.round(weight * 35);
  const bmiValue = bmi(profile);
  const bmiAdjustmentMl = bmiValue && bmiValue >= 30 ? 250 : 0;
  const lifestyleBonusMl = lifestyleBonus(profile.lifestyle);
  const activityBonusMl = activityBonus(activities);
  const weatherBonusMl = weatherBonus(weather);
  const finalGoalMl = Math.round(baseMl + bmiAdjustmentMl + lifestyleBonusMl + activityBonusMl + weatherBonusMl);
  const hydrationScore = Math.max(0, Math.min(100, Math.round((consumedMl / finalGoalMl) * 100)));
  const riskLevel = hydrationScore < 35 ? "high" : hydrationScore < 70 ? "moderate" : "low";

  return {
    baseMl,
    bmi: bmiValue,
    bmiAdjustmentMl,
    lifestyleBonusMl,
    activityBonusMl,
    weatherBonusMl,
    finalGoalMl,
    consumedMl,
    remainingMl: Math.max(0, finalGoalMl - consumedMl),
    hydrationScore,
    riskLevel,
    explanation: [
      `Base hydration: ${baseMl}ml from body weight`,
      `Lifestyle adjustment: ${lifestyleBonusMl}ml`,
      `Activity adjustment: ${activityBonusMl}ml`,
      `Weather adjustment: ${weatherBonusMl}ml`
    ]
  };
}

export function generateReminder({ lastDrinkAt, goal, weather }) {
  const last = lastDrinkAt ? new Date(lastDrinkAt).getTime() : 0;
  const hoursSinceDrink = last ? (Date.now() - last) / 36e5 : 999;

  if (hoursSinceDrink >= 2) return "You have not consumed water in 2 hours. Drink 250ml now.";
  if ((weather?.temperatureC || 0) >= 34) return "Today is hot. Recommended water intake increased. Drink 300ml more.";
  if ((goal?.remainingMl || 0) > 1000) return "Your daily hydration goal is incomplete. Plan two hydration breaks.";
  return "Hydration pace looks healthy. Keep sipping consistently.";
}
