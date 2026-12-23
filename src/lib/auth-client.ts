"use client";

import { createAuthClient } from "better-auth/react";

const API_ORIGIN =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace(
    /\/api\/v1\/?$/,
    ""
  );

/**
 * Better Auth client used for Google OAuth sign-in against api.shikhaibd.com.
 * After Google verifies identity, `/auth/google-callback` bridges the session
 * to our standard HttpOnly JWT cookie.
 */
export const authClient = createAuthClient({
  baseURL: API_ORIGIN,
  fetchOptions: {
    credentials: "include",
  },
});
