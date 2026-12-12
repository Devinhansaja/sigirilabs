import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "./session";
import { StoreError } from "./store";

/** Second check inside every admin API route (the proxy is the first). */
export async function requireAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySession(token) ? null : NextResponse.json({ message: "Not signed in." }, { status: 401 });
}

export function fail(err: unknown) {
  if (err instanceof StoreError) return NextResponse.json({ message: err.message }, { status: err.status });
  console.error("[admin]", err);
  return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
}
