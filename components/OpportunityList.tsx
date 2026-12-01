"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Opportunity } from "@prisma/client";
import { BadgePill } from "@/components/BadgePill";
import { OpportunityImageGallery } from "@/components/OpportunityImageGallery";
import {
  BADGES,
  FLAG_BADGES,
  formatEditedLabel,
  type FlagBadge,
  COMMITMENT_TYPES,
  VOLUNTEER_CATEGORIES,
} from "@/lib/opportunityOptions";

interface OpportunityListProps {
  opportunities: Opportunity[];
}

const PAGE_SIZE = 9;

function formatOpportunityDate(eventDate: Date): string {
  if (
    eventDate.getUTCHours() === 0 &&
    eventDate.getUTCMinutes() === 0 &&
    eventDate.getUTCSeconds() === 0
  ) {
    return new Intl.DateTimeFormat("en-CA", {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(eventDate);
  }

  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(eventDate);
}

export function OpportunityList({ opportunities }: OpportunityListProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [commitmentFilter, setCommitmentFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [minimumHours, setMinimumHours] = useState("");
  const [badgeFilter, setBadgeFilter] = useState("");
  const [shownFlags, setShownFlags] = useState<FlagBadge[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pagination, setPagination] = useState({
    filterKey: "",
    count: PAGE_SIZE,
  });

  // Collapsing only applies on phones; the count keeps hidden filters noticeable.
  const extraFilterClass = filtersOpen ? "" : "max-sm:hidden";
  const activeFilterCount =
    [dateFilter, minimumHours, categoryFilter, commitmentFilter, badgeFilter].filter(
      Boolean
    ).length + shownFlags.length;
  const paginationKey = JSON.stringify([
    search,
    categoryFilter,
    commitmentFilter,
    dateFilter,
    minimumHours,
    badgeFilter,
    shownFlags,
  ]);
  const visibleCount =
    pagination.filterKey === paginationKey ? pagination.count : PAGE_SIZE;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return opportunities.filter((opp) => {
      const matchesSearch =
        !term ||
        opp.title.toLowerCase().includes(term) ||
        opp.organization.toLowerCase().includes(term) ||
        opp.location.toLowerCase().includes(term);
      const matchesCategory =
        !categoryFilter || opp.category === categoryFilter;
      const matchesCommitment =
        !commitmentFilter || opp.commitment === commitmentFilter;
      const matchesDate =
        !dateFilter ||
        (opp.eventDate && opp.eventDate.toISOString().slice(0, 10) === dateFilter);

      const matchesDuration =
        !minimumHours || opp.hours >= Number.parseInt(minimumHours, 10);

      const matchesBadge =
        !badgeFilter || opp.badges.includes(badgeFilter);

      // Flagged listings are hidden unless that flag is shown or explicitly selected.
      const hiddenByFlag = FLAG_BADGES.some(
        (flag) =>
          opp.badges.includes(flag) &&
          !shownFlags.includes(flag) &&
          badgeFilter !== flag
      );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCommitment &&
        matchesDate &&
        matchesDuration &&
        matchesBadge &&
        !hiddenByFlag
      );
    });
  }, [
    opportunities,
    search,
    categoryFilter,
    commitmentFilter,
    dateFilter,
    minimumHours,
    badgeFilter,
    shownFlags,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-3xl border border-sky-100 bg-white/80 p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, organization, or location"
            className="w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            className="w-full rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 sm:hidden"
          >
            {filtersOpen ? "Hide filters" : "Filters"}
            {activeFilterCount > 0 && ` (${activeFilterCount})`}
          </button>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className={`w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 ${extraFilterClass}`}
          />
          <input
            type="number"
            min="1"
            value={minimumHours}
            onChange={(e) => setMinimumHours(e.target.value)}
            placeholder="Minimum hours"
            aria-label="Filter by minimum duration"
            className={`w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 ${extraFilterClass}`}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 ${extraFilterClass}`}
          >
            <option value="">All categories</option>
            {VOLUNTEER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <select
          value={commitmentFilter}
          onChange={(e) => setCommitmentFilter(e.target.value)}
          className={`w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 sm:w-44 ${extraFilterClass}`}
        >
          <option value="">All commitments</option>
          {COMMITMENT_TYPES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={badgeFilter}
          onChange={(e) => setBadgeFilter(e.target.value)}
          className={`w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 sm:w-44 ${extraFilterClass}`}
        >
          <option value="">All badges</option>
          {[...BADGES, ...FLAG_BADGES].map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div
        className={`flex flex-wrap items-center gap-4 rounded-3xl border border-sky-100 bg-white/80 px-4 py-3 text-sm text-slate-700 shadow-sm ${extraFilterClass}`}
      >
        <span className="font-medium">Show flagged listings:</span>
        {FLAG_BADGES.map((flag) => (
          <label key={flag} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={shownFlags.includes(flag)}
              onChange={(e) =>
                setShownFlags((current) =>
                  e.target.checked
                    ? [...current, flag]
                    : current.filter((f) => f !== flag)
                )
              }
              className="h-4 w-4 accent-sky-600"
            />
            {flag}
          </label>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sky-200 bg-white/70 p-10 text-center text-slate-600 shadow-sm">
          {opportunities.length === 0
            ? "No opportunities are listed right now. Check back soon."
            : "No opportunities match your filters."}
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-600" aria-live="polite">
            Showing {Math.min(visibleCount, filtered.length)} of{" "}
            {filtered.length} opportunities
          </p>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.slice(0, visibleCount).map((opp) => (
              <Link
                key={opp.id}
                href={`/opportunities/${opp.id}`}
                className="flex h-full cursor-pointer flex-col rounded-3xl border border-sky-100 bg-white/80 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-900">
                    {opp.category}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {opp.commitment}
                  </span>
                </div>
                {opp.badges.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {opp.badges.map((badge) => (
                      <BadgePill key={badge} badge={badge} />
                    ))}
                  </div>
                )}
                <h2 className="text-xl font-semibold text-slate-900">
                  {opp.title}
                </h2>
                {Array.isArray(opp.imageLinks) && opp.imageLinks.length > 0 && (
                  <div className="mt-3">
                    <OpportunityImageGallery
                      imageLinks={opp.imageLinks}
                      title={opp.title}
                      compact
                    />
                  </div>
                )}
                <p className="mt-1 text-sm font-medium text-sky-700">
                  {opp.organization}
                </p>
                {opp.eventDate && (
                  <p className="mt-2 text-xs font-medium text-slate-500">
                    Starts {formatOpportunityDate(opp.eventDate)}
                  </p>
                )}
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600">
                  {opp.description}
                </p>
                {formatEditedLabel(opp.lastEditedAt, opp.lastEditedBy) && (
                  <p className="mt-3 text-xs text-slate-500">
                    {formatEditedLabel(opp.lastEditedAt, opp.lastEditedBy)}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between pt-4">
                  <p className="text-sm font-semibold text-slate-800">
                    {opp.hours} {opp.hours === 1 ? "hour" : "hours"}
                  </p>
                  <span className="rounded-full bg-sky-100 px-4 py-2 text-sm font-medium text-sky-800">
                    View details
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {visibleCount < filtered.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setPagination({
                    filterKey: paginationKey,
                    count: Math.min(visibleCount + PAGE_SIZE, filtered.length),
                  })
                }
                className="rounded-full border border-sky-200 bg-white px-6 py-3 text-sm font-semibold text-sky-800 shadow-sm transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                Load more opportunities
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
