import dotenv from "dotenv";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

dotenv.config();

const port = process.env.PORT || 5001;
const host = process.env.HOST || "127.0.0.1";

await connectDatabase();

app.listen(port, host, () => {
  console.log(`Smart Hydration API running at http://${host}:${port}`);
});
