import mongoose from "mongoose";

let connectionPromise;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return true;
  if (connectionPromise) return connectionPromise;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI missing. API will start without database connection.");
    return false;
  }

  mongoose.set("strictQuery", true);
  mongoose.set("bufferCommands", false);

  connectionPromise = mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      console.log("MongoDB connected");
      return true;
    })
    .catch((error) => {
      connectionPromise = undefined;
      console.warn(`MongoDB unavailable: ${error.message}`);
      console.warn("Use MongoDB Atlas/local MongoDB for persistent backend data.");
      return false;
    });

  return connectionPromise;
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
