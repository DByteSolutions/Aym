import jwt from "jsonwebtoken";
import crypto from "crypto";
import env from "../config/env.js";

export const signToken = (payload) =>
  jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

export const verifyToken = (token) => jwt.verify(token, env.jwt.secret);

const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || "30d";

export const signRefreshToken = (payload) =>
  jwt.sign({ ...payload, type: "refresh" }, env.jwt.secret, {
    expiresIn: REFRESH_EXPIRES,
  });

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.secret);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
