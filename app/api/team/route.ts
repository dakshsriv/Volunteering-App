import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp, isKeyValid, rateLimit } from "@/lib/security";
import {
  createTeamCookie,
  isTeamCookie,
  markInternal,
  TEAM_COOKIE_MAX_AGE,
  TEAM_COOKIE_NAME,
} from "@/lib/teamTraffic";

const ATTEMPT_LIMIT = 5;
const WINDOW_MS = 60_000;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function GET() {
  const value = (await cookies()).get(TEAM_COOKIE_NAME)?.value;
  return NextResponse.json({
    excluded: isTeamCookie(value, process.env.TEAM_COOKIE_SECRET, Date.now()),
  });
}

export async function POST(request: Request) {
  const teamCode = process.env.TEAM_CODE;
  const secret = process.env.TEAM_COOKIE_SECRET;
  if (!prisma || !teamCode || !secret) {
    return fail("Team exclusion is not configured on this site", 503);
  }

  const key = `team:ip:${hashIp(getClientIp(request))}`;
  if (!rateLimit(key, ATTEMPT_LIMIT, WINDOW_MS)) {
    return fail("Too many attempts. Wait a minute and try again.", 429);
  }

  const body = await request.json().catch(() => null);
  if (!body) return fail("Invalid request", 400);

  if (typeof body.code !== "string" || !isKeyValid(body.code.trim(), teamCode)) {
    return fail("Incorrect team code", 401);
  }

  const anonymousId =
    typeof body.anonymousId === "string" ? body.anonymousId.trim() : "";
  if (anonymousId.length < 8 || anonymousId.length > 100) {
    return fail("This browser did not send a valid ID", 400);
  }

  await markInternal(prisma, anonymousId);
  (await cookies()).set(TEAM_COOKIE_NAME, createTeamCookie(secret, Date.now()), {
    ...cookieOptions,
    maxAge: TEAM_COOKIE_MAX_AGE,
  });

  return NextResponse.json({ excluded: true });
}

// The browser's ID stays listed, so its earlier test clicks stay excluded.
export async function DELETE() {
  (await cookies()).set(TEAM_COOKIE_NAME, "", { ...cookieOptions, maxAge: 0 });
  return NextResponse.json({ excluded: false });
}
