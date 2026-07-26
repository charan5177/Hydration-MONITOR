import assert from "node:assert/strict";
import test from "node:test";
import { calculateHydrationGoal } from "../services/hydration.service.js";

const lifestyles = ["sedentary", "moderate", "active"];
const genders = ["male", "female", "other"];

for (let index = 1; index <= 1000; index += 1) {
  test(`hydration recommendation case ${index.toString().padStart(4, "0")}`, () => {
    const weightKg = 45 + (index % 76);
    const activityMinutes = index % 121;
    const temperatureC = 18 + (index % 24);
    const humidity = 35 + (index % 56);
    const steps = 1000 + (index * 37) % 19000;

    const result = calculateHydrationGoal({
      profile: {
        weightKg,
        age: 18 + (index % 55),
        heightCm: 145 + (index % 55),
        gender: genders[index % genders.length],
        lifestyle: lifestyles[index % lifestyles.length]
      },
      weather: {
        temperatureC,
        humidity,
        condition: temperatureC >= 33 ? "hot" : "clear"
      },
      activities: [{
        type: activityMinutes > 45 ? "running" : "walking",
        durationMinutes: activityMinutes,
        steps,
        caloriesBurned: Math.round(activityMinutes * 6),
        intensity: activityMinutes > 60 ? "high" : activityMinutes > 20 ? "medium" : "low"
      }]
    });

    const expectedBase = weightKg * 35;

    assert.equal(result.baseMl, expectedBase);
    assert.ok(result.activityBonusMl >= 0);
    assert.ok(result.weatherBonusMl >= 0);
    assert.equal(result.finalGoalMl, result.baseMl + result.bmiAdjustmentMl + result.lifestyleBonusMl + result.activityBonusMl + result.weatherBonusMl);
    assert.ok(result.finalGoalMl >= expectedBase);
    assert.ok(Array.isArray(result.explanation));
    assert.match(result.explanation.join(" "), /hydration|Weather|Activity/i);
  });
}
