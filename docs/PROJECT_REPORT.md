# Project Report

## Objective

Develop a smart hydration monitoring web application that provides personalized water intake recommendations using weather conditions, physical activity, and body metrics.

## Problem Statement

Most hydration applications use fixed goals. This project dynamically adjusts recommendations using body weight, BMI, lifestyle, activity, temperature, humidity, and climate.

## Architecture

```text
React UI -> Axios API Client -> Express REST API -> Services -> MongoDB
                                      |
                                      +-> OpenWeather API
```

## Hydration Formula

```text
Daily Water Goal =
Body weight x 35ml
+ BMI adjustment
+ Lifestyle bonus
+ Activity bonus
+ Weather adjustment
```

## Risk Prediction

```text
score = consumedMl / finalGoalMl * 100
score < 35 = high risk
score < 70 = moderate risk
score >= 70 = low risk
```

## Functional Requirements

- Register/login/logout
- Profile management
- Personalized hydration goal
- Weather intelligence
- Quick-add and manual water logging
- Activity logging
- Smart reminders
- Analytics charts
- Gamification badges
- Admin monitoring

## Non-Functional Requirements

- Responsive UI
- Secure password hashing
- JWT protected APIs
- Scalable folders
- Environment-based configuration
- MongoDB indexing for user/date queries

## API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/users/profile`
- `GET /api/hydration/today`
- `POST /api/hydration/intake`
- `POST /api/hydration/recommend`
- `GET /api/activity`
- `POST /api/activity`
- `GET /api/weather/current`
- `GET /api/analytics/overview`
- `GET /api/admin/overview`

## Viva Questions

**What is new in this system?**  
It adjusts hydration dynamically using weather, body profile, and activity instead of using a fixed goal.

**Why MongoDB?**  
It stores flexible profile, activity, weather, and hydration log documents.

**How is risk calculated?**  
The system compares consumed water against the dynamic goal and classifies the score.

**What is future scope?**  
Wearable integration, push notifications, ML predictions, doctor dashboard, and mobile APK.
