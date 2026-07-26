import assert from "node:assert/strict";
import test from "node:test";
import { calculateHydrationGoal } from "./hydration.service.js";

test("calculates adaptive hydration goal", () => {
  const goal = calculateHydrationGoal({
    profile: { weightKg: 70, heightCm: 175, lifestyle: "active" },
    weather: { temperatureC: 35, humidity: 70 },
    activities: [{ durationMinutes: 45, steps: 6000, caloriesBurned: 300, intensity: "medium" }],
    consumedMl: 1800
  });

  assert.equal(goal.baseMl, 2450);
  assert.ok(goal.finalGoalMl > 3000);
  assert.equal(goal.riskLevel, "moderate");
});
