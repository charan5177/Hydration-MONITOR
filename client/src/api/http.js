import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const isStaticHosted = window.location.hostname.endsWith("github.io");
const storageKey = "smartHydrationLocalApi";

function readStore() {
  const fallback = {
    users: [],
    hydrationLogs: [],
    activities: []
  };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(storageKey) || "{}") };
  } catch {
    return fallback;
  }
}

function writeStore(store) {
  localStorage.setItem(storageKey, JSON.stringify(store));
}

function currentUser(store = readStore()) {
  const token = localStorage.getItem("token");
  if (!token) return null;
  const userId = token.replace("local-token-", "");
  return store.users.find((user) => user.id === userId) || null;
}

function response(data, status = 200) {
  return Promise.resolve({ data, status });
}

function reject(message, status = 400) {
  return Promise.reject({ response: { data: { message }, status } });
}

function defaultProfile() {
  return {
    age: 21,
    gender: "other",
    heightCm: 170,
    weightKg: 70,
    lifestyle: "moderate",
    city: "Hyderabad",
    countryCode: "IN"
  };
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    streak: user.streak || 7,
    profile: user.profile
  };
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function todayPayload(store, user) {
  const today = todayKey();
  const logs = store.hydrationLogs
    .filter((log) => log.userId === user.id && log.date === today)
    .sort((a, b) => new Date(a.consumedAt) - new Date(b.consumedAt));
  const consumedMl = logs.reduce((sum, log) => sum + log.amountMl, 0);
  const weight = user.profile?.weightKg || 70;
  const weather = {
    temperatureC: 35,
    humidity: 70,
    condition: "hot",
    heatIntensity: "high",
    fetchedAt: new Date().toISOString()
  };
  const activityBonusMl = 700;
  const weatherBonusMl = 500;
  const baseMl = Math.round(weight * 35);
  const finalGoalMl = baseMl + activityBonusMl + weatherBonusMl;
  const hydrationScore = Math.min(100, Math.round((consumedMl / finalGoalMl) * 100));
  const goal = {
    baseMl,
    bmi: 24.2,
    bmiAdjustmentMl: 0,
    lifestyleBonusMl: 200,
    activityBonusMl,
    weatherBonusMl,
    finalGoalMl,
    consumedMl,
    remainingMl: Math.max(0, finalGoalMl - consumedMl),
    hydrationScore,
    riskLevel: hydrationScore < 35 ? "high" : hydrationScore < 70 ? "moderate" : "low"
  };
  return {
    logs,
    activities: store.activities.filter((activity) => activity.userId === user.id),
    weather,
    goal,
    reminder: weather.temperatureC >= 34
      ? "Today is hot. Recommended water intake increased by 500ml."
      : "Hydration pace looks healthy. Keep sipping consistently.",
    badges: ["7 Day Streak", "Heat Warrior", "Goal Crusher"]
  };
}

function analyticsPayload(store, user) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date.toISOString().slice(0, 10);
  });
  return {
    hydration: days.map((date, index) => ({
      _id: date,
      totalMl: store.hydrationLogs
        .filter((log) => log.userId === user.id && log.date === date)
        .reduce((sum, log) => sum + log.amountMl, 2200 + index * 180)
    })),
    activities: days.map((date, index) => ({ _id: date, steps: 4200 + index * 650, calories: 180 + index * 25 })),
    goals: days.map((date, index) => ({ date, finalGoalMl: 3200 + index * 60 }))
  };
}

function localApi(method, url, payload = {}) {
  const store = readStore();

  if (method === "post" && url === "/auth/register") {
    const exists = store.users.some((user) => user.email.toLowerCase() === payload.email.toLowerCase());
    if (exists) return reject("Email already registered in this browser. Use Login or a different email.", 409);
    const user = {
      id: crypto.randomUUID?.() || String(Date.now()),
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: store.users.length === 0 ? "admin" : "user",
      streak: 7,
      profile: defaultProfile()
    };
    store.users.push(user);
    writeStore(store);
    localStorage.setItem("token", `local-token-${user.id}`);
    localStorage.setItem("user", JSON.stringify(publicUser(user)));
    return response({ token: `local-token-${user.id}`, user: publicUser(user) }, 201);
  }

  if (method === "post" && url === "/auth/login") {
    const user = store.users.find((item) => item.email.toLowerCase() === payload.email.toLowerCase() && item.password === payload.password);
    if (!user) return reject("Invalid email or password. Register once on this live page first.", 401);
    localStorage.setItem("token", `local-token-${user.id}`);
    localStorage.setItem("user", JSON.stringify(publicUser(user)));
    return response({ token: `local-token-${user.id}`, user: publicUser(user) });
  }

  const user = currentUser(store);
  if (!user) return reject("Please login again.", 401);

  if (method === "get" && url === "/auth/me") return response({ user: publicUser(user) });

  if (method === "get" && url === "/hydration/today") return response(todayPayload(store, user));

  if (method === "post" && url === "/hydration/intake") {
    const log = {
      _id: crypto.randomUUID?.() || String(Date.now()),
      userId: user.id,
      amountMl: Number(payload.amountMl),
      source: payload.source || "manual",
      date: todayKey(),
      consumedAt: new Date().toISOString()
    };
    store.hydrationLogs.push(log);
    writeStore(store);
    return response({ log }, 201);
  }

  if (method === "get" && url === "/analytics/overview") return response(analyticsPayload(store, user));

  if (method === "patch" && url === "/users/profile") {
    user.profile = { ...user.profile, ...payload.profile };
    writeStore(store);
    localStorage.setItem("user", JSON.stringify(publicUser(user)));
    return response({ user: publicUser(user) });
  }

  if (method === "get" && url === "/admin/overview") {
    return response({
      users: store.users.length,
      hydrationLogs: store.hydrationLogs.length,
      activityLogs: store.activities.length,
      latestUsers: store.users.slice(-10).reverse().map(publicUser)
    });
  }

  return reject(`Local API route not implemented: ${url}`, 404);
}

async function request(method, url, payload) {
  try {
    return await http[method](url, payload);
  } catch (error) {
    if (isStaticHosted || !error.response) {
      return localApi(method, url, payload);
    }
    throw error;
  }
}

export const api = {
  get: (url) => request("get", url),
  post: (url, payload) => request("post", url, payload),
  patch: (url, payload) => request("patch", url, payload)
};
