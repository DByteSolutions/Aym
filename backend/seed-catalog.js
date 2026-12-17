import "dotenv/config";
import mongoose from "mongoose";
import env from "./src/config/env.js";
import { seedOfficialCatalog } from "./src/services/seedCatalog.js";

await mongoose.connect(env.mongoUri || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/aym_lms");
const summary = await seedOfficialCatalog();
console.log("Official AYM catalog seeded:", JSON.stringify(summary));
await mongoose.disconnect();
