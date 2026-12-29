import { createRemoteJWKSet, decodeJwt, decodeProtectedHeader, jwtVerify } from "jose";
import { ApiError, readObject } from "./http";

export const DEMO_PROJECT = "demo-mathverse-payments";
export const LOCAL_WORKER = "http://127.0.0.1:8787";
const KEYS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
  { timeoutDuration: 3000 },
);

export interface AuthConfig {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_AUTH_MODE?: string;
}

export async function requireUid(request: Request, config: AuthConfig) {
  const project = config.FIREBASE_PROJECT_ID;
  const token = request.headers.get("Authorization")?.match(/^Bearer ([\w.-]{1,8192})$/i)?.[1];
  if (!token || !project) throw new ApiError(401, "invalid_identity");

  const issuer = `https://securetoken.google.com/${project}`;
  const local = config.FIREBASE_AUTH_MODE === "emulator";
  try {
    const header = decodeProtectedHeader(token);
    const now = Math.floor(Date.now() / 1000);
    if (local) {
      if (
        project !== DEMO_PROJECT ||
        new URL(request.url).origin !== LOCAL_WORKER ||
        header.alg !== "none" ||
        !token.endsWith(".")
      ) {
        throw new Error("Invalid emulator context");
      }
    } else if (project.startsWith("demo-") || header.alg !== "RS256" || !header.kid) {
      throw new Error("Invalid signed token");
    }
    const claims = local
      ? decodeJwt(token)
      : (
          await jwtVerify(token, KEYS, {
            algorithms: ["RS256"],
            audience: project,
            issuer,
            requiredClaims: ["sub", "iat", "exp", "auth_time"],
          })
        ).payload;
    if (
      claims.iss !== issuer ||
      claims.aud !== project ||
      typeof claims.sub !== "string" ||
      !claims.sub ||
      claims.sub.length > 128 ||
      typeof claims.exp !== "number" ||
      claims.exp <= now ||
      typeof claims.iat !== "number" ||
      claims.iat > now ||
      typeof claims.auth_time !== "number" ||
      claims.auth_time > now ||
      !claims.firebase ||
      typeof claims.firebase !== "object" ||
      !("sign_in_provider" in claims.firebase) ||
      !["password", "google.com"].includes(String(claims.firebase.sign_in_provider))
    ) {
      throw new Error("Invalid claims");
    }
    if (local) {
      const lookup = await fetch(
        "http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:lookup?key=demo-payments",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: token }),
          redirect: "error",
          signal: AbortSignal.timeout(3000),
        },
      );
      if (!lookup.ok) throw new Error("Unknown emulator identity");
      const { users } = await readObject(lookup, 16384);
      if (!Array.isArray(users) || users[0]?.localId !== claims.sub || users[0]?.disabled) {
        throw new Error("Unknown emulator identity");
      }
    }
    return claims.sub;
  } catch {
    throw new ApiError(401, "invalid_identity");
  }
}
