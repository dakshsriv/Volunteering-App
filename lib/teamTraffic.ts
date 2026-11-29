// Marks the team's own browsers so their clicks can be left out of apply stats.
// No runtime Prisma or Next imports, so tests can use a fake store.
import { createHmac } from "crypto";
import { isKeyValid } from "./security";

export const TEAM_COOKIE_NAME = "team_device";
export const TEAM_COOKIE_MAX_AGE = 31536000;

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createTeamCookie(secret: string, nowMs: number): string {
  const payload = `v1.${nowMs + TEAM_COOKIE_MAX_AGE * 1000}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function isTeamCookie(
  value: string | undefined,
  secret: string | undefined,
  nowMs: number
): boolean {
  if (!value || !secret) return false;

  const [version, expires, signature, ...rest] = value.split(".");
  if (version !== "v1" || !signature || rest.length > 0) return false;

  return (
    isKeyValid(signature, sign(`${version}.${expires}`, secret)) &&
    Number(expires) > nowMs
  );
}

export type InternalIdStore = {
  internalAnonymousId: {
    upsert(args: {
      where: { anonymousId: string };
      create: { anonymousId: string };
      update: Record<string, never>;
    }): Promise<unknown>;
    findMany(): Promise<{ anonymousId: string }[]>;
  };
};

export async function markInternal(db: InternalIdStore, anonymousId: string): Promise<void> {
  await db.internalAnonymousId.upsert({
    where: { anonymousId },
    create: { anonymousId },
    update: {},
  });
}

export async function getInternalIds(db: InternalIdStore): Promise<string[]> {
  const rows = await db.internalAnonymousId.findMany();
  return rows.map((row) => row.anonymousId);
}
