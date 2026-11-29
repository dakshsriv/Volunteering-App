// Query filters that leave team browsers out of apply stats.

export function parseSince(value: string | undefined): Date | undefined {
  if (!value) return undefined;

  const since = new Date(value);
  if (Number.isNaN(since.getTime())) {
    // Failing beats silently counting every old test click.
    throw new Error("METRICS_SINCE is not a valid date");
  }
  return since;
}

function sinceFilter(since?: Date) {
  return since ? { createdAt: { gte: since } } : {};
}

export function applyWhere(internalIds: string[], since?: Date) {
  return { anonymousId: { notIn: internalIds }, ...sinceFilter(since) };
}

export function blockedWhere(internalIds: string[], since?: Date) {
  return {
    // SQL NOT IN alone would also drop attempts that have no ID.
    OR: [{ anonymousId: null }, { anonymousId: { notIn: internalIds } }],
    ...sinceFilter(since),
  };
}
