import { OAuth2Client } from "google-auth-library";
import { createHash, randomBytes } from "node:crypto";
import env from "../config/env.js";

const google = new OAuth2Client();
const graph = "https://graph.facebook.com/v23.0";
export const random = () => randomBytes(32).toString("base64url");

export function configuration(provider) {
  const isGoogle = provider === "google";
  if (!isGoogle && provider !== "facebook") throw Error();
  const id = isGoogle ? process.env.GOOGLE_CLIENT_ID : process.env.FACEBOOK_APP_ID;
  const secret = isGoogle ? process.env.GOOGLE_CLIENT_SECRET : process.env.FACEBOOK_APP_SECRET;
  const redirect = isGoogle ? process.env.GOOGLE_CALLBACK_URL : process.env.FACEBOOK_CALLBACK_URL;
  const origin = new URL(env.clientUrl);
  if (!id || !secret || !env.jwt.secret || origin.origin !== env.clientUrl ||
      (origin.protocol !== "https:" && (env.isProd || origin.hostname !== "localhost")) ||
      redirect !== origin.origin + "/api/v1/auth/social/" + provider + "/callback") throw Error();
  return { id, secret, redirect, isGoogle };
}

export function authorization(provider, state, verifier, nonce) {
  const { id, redirect, isGoogle } = configuration(provider);
  const url = new URL(isGoogle ? "https://accounts.google.com/o/oauth2/v2/auth"
    : "https://www.facebook.com/v23.0/dialog/oauth");
  url.search = new URLSearchParams({
    client_id: id, redirect_uri: redirect, state, response_type: "code",
    scope: isGoogle ? "openid email profile" : "public_profile,email",
    ...(isGoogle && {
      nonce, prompt: "select_account", code_challenge_method: "S256",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    }),
  });
  return url.href;
}

async function request(url, options) {
  const response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw Error();
  return response.json();
}

export async function identity(provider, code, flow) {
  const { id, secret, redirect, isGoogle } = configuration(provider);
  const tokens = await request(isGoogle ? "https://oauth2.googleapis.com/token" : graph + "/oauth/access_token", {
    method: "POST",
    body: new URLSearchParams({
      code, client_id: id, client_secret: secret, redirect_uri: redirect,
      grant_type: "authorization_code", ...(isGoogle && { code_verifier: flow.verifier }),
    }),
  });
  if (isGoogle) {
    const ticket = await google.verifyIdToken({ idToken: tokens.id_token, audience: id });
    const p = ticket.getPayload();
    if (!p?.sub || p.nonce !== flow.nonce || p.exp <= Date.now()/1000 ||
        (p.azp && p.azp !== id)) throw Error();
    return { subject: p.sub, email: p.email, emailVerified: p.email_verified === true,
      name: p.name, avatar: p.picture };
  }
  const token = tokens.access_token;
  if (!token) throw Error();
  const { data } = await request(graph + "/debug_token?input_token=" + encodeURIComponent(token), {
    headers: { Authorization: "Bearer " + id + "|" + secret },
  });
  if (!data?.is_valid || data.app_id !== id || !data.user_id || data.type !== "USER" ||
      !(data.expires_at > Date.now()/1000)) throw Error();
  const p = await request(graph + "/me?fields=id,name,email,picture.type(large)", {
    headers: { Authorization: "Bearer " + token },
  });
  if (p.id !== data.user_id) throw Error();
  return { subject: p.id, email: p.email, name: p.name, avatar: p.picture?.data?.url };
}
