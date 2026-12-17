import mongoose from "mongoose";
import { seed } from "./src/services/publishing.js";
if (!process.env.CMS_TARGET_URI) throw Error("Set CMS_TARGET_URI explicitly");
await mongoose.connect(process.env.CMS_TARGET_URI);
try {
  await seed();
} finally {
  await mongoose.disconnect();
}
