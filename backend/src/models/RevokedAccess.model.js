import mongoose from "mongoose";

export default mongoose.model("RevokedAccess", new mongoose.Schema({
  _id: String,
  expiresAt: { type: Date, expires: 0 },
}));
