import type { SourceConfig } from "./types";

export const SOURCES: SourceConfig[] = [
  {
    id: "town-of-oakville-volunteer-opportunities",
    name: "Town of Oakville Volunteer Opportunities",
    baseUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    type: "html",
    consentStatus: "ok",
    enabled: true,
    organization: "Town of Oakville",
    category: "Community",
    location: "Oakville, ON",
    defaultHours: 2,
    defaultCommitment: "Flexible",
    maxItems: 50,
  },
  {
    id: "example-community-feed",
    name: "Example Community Volunteer Feed",
    baseUrl: "https://example.com/volunteer-feed.xml",
    type: "rss",
    consentStatus: "ok",
    enabled: false, // enable only once a real, consent-approved feed is configured
    organization: "Example Community Org",
    category: "Community",
    location: "Oakville, ON",
    defaultHours: 2,
    defaultCommitment: "One-Time",
    maxItems: 20,
  },
];