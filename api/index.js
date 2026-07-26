import app from "../server/src/app.js";
import { connectDatabase } from "../server/src/config/database.js";

await connectDatabase();

export default app;
