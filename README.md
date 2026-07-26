# Smart Hydration Monitoring System

Full-stack MERN health-tech project:

**Smart Hydration Monitoring System with Personalized Water Intake Recommendation Using Weather and Activity-Based Analysis**

## Stack

- Frontend: React.js, Tailwind CSS, Framer Motion, Recharts
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Auth: JWT, bcrypt
- Weather: OpenWeather API, with a local estimate only when no API key is configured

## Run

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5001`

## Run With Local MongoDB

If MongoDB is installed locally, start it in one terminal:

```bash
cd /Users/charanreddy/Documents/Codex/2026-05-12/act-as-a-senior-full-stack
mkdir -p mongo-data
mongod --dbpath ./mongo-data --bind_ip 127.0.0.1 --port 27017 --nounixsocket
```

Then start the app in another terminal:

```bash
cd /Users/charanreddy/Documents/Codex/2026-05-12/act-as-a-senior-full-stack
npm start
```

Open:

```text
http://127.0.0.1:5002
```

## Authentication

Register a real account after MongoDB is running. The first registered account becomes admin automatically when the database is empty.

To create or promote an admin manually:

```bash
npm run seed:admin --prefix server
```

## Real Backend Usage

1. Start MongoDB locally or create MongoDB Atlas.
2. Set `MONGODB_URI` in `server/.env`.
3. Set `JWT_SECRET`.
4. Optional: add `OPENWEATHER_API_KEY`.
5. Register a user from the frontend.

## Modules

- Authentication
- Smart hydration goal calculator
- Weather-based hydration intelligence
- Water intake tracker
- Activity tracker
- Reminder engine
- Dehydration risk prediction
- Analytics dashboard
- Gamification
- Admin dashboard

## Quality Gate and Selenium Testing

This repository includes a professional GitHub Actions workflow at `.github/workflows/selenium-e2e.yml`.

The workflow runs:

- Backend hydration algorithm tests with 1000 generated cases
- Selenium end-to-end web tests in Chrome desktop
- Android mobile-browser end-to-end tests using Chrome Android emulation
- Excel-compatible analysis reports as workflow artifacts
- GitHub Pages deployment for the React web UI after tests pass

Local test commands:

```bash
npm test --prefix server
npm run test:all --prefix tests/selenium
npm run report --prefix tests/selenium
```

The generated local report files are saved in:

```text
tests/selenium/reports/selenium-results.json
tests/selenium/reports/selenium-analysis.xls
```

Note: the current Android automation validates the responsive Android mobile web experience. A true installable APK/Appium device pipeline requires adding a Capacitor/Android project or native Android wrapper.

## Deployment

- Frontend: Vercel or Netlify, build command `npm run build`, output `dist`
- Backend: Render or Railway, start command `npm start`
- Database: MongoDB Atlas

## Deploy Full Stack on Vercel

This repository includes `vercel.json` and `api/index.js` so Vercel can deploy the React frontend and Express API together.

1. Create a MongoDB Atlas database.
2. In Vercel project settings, add environment variables:

```text
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER/smart_hydration
JWT_SECRET=replace_with_long_random_secret
JWT_EXPIRES_IN=7d
OPENWEATHER_API_KEY=your_openweather_key
CLIENT_URL=https://your-vercel-app.vercel.app
```

3. Deploy:

```bash
npm install -g vercel
vercel login
vercel --prod
```
