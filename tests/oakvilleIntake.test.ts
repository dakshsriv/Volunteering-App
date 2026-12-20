import { test } from "node:test";
import assert from "node:assert/strict";
import { parseOakvilleVolunteerPage } from "../lib/intake/oakville";
import type { SourceConfig } from "../lib/intake/types";

const source: SourceConfig = {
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
};

const html = `
  <h1>Volunteer Opportunities</h1>
  <div class="accordion-item">
    <h3>Forest Health Ambassador - Application closed</h3>
    <div class="accordion-body"><p>Help monitor local trees.</p></div>
  </div>
  <div class="accordion-item">
    <h3>Park Ambassador</h3>
    <div class="accordion-body">
      <h4>Park Ambassador - Adopt a park or trail - Application closed</h4>
      <p>Adopted park description.</p>
      <h4>Park and Trail Steward Volunteer</h4>
      <p>Support community cleanups on an ongoing basis.</p>
      <h4>One-Time Community Cleanup Volunteer</h4>
      <p>Join a one-time cleanup of a local park.</p>
    </div>
  </div>
  <div class="accordion-item">
    <h3>Seniors services</h3>
    <div class="accordion-body">
      <p>Volunteers can share their skills and gain experience through a variety of opportunities:</p>
      <ul>
        <li>Café services- Welcome participants and serve refreshments. Minimum commitment: weekly.</li>
        <li>Program volunteer - Help deliver community programs.</li>
        <li>Drop-in convenors - Welcome participants to activities.</li>
      </ul>
    </div>
  </div>
  <div class="accordion-item">
    <h3>Special events - Application closed</h3>
    <div class="accordion-body"><p>Family Day volunteer details.</p></div>
  </div>
`;

test("Town of Oakville parser includes open roles and excludes closed roles", () => {
  const opportunities = parseOakvilleVolunteerPage(html, source);

  assert.deepEqual(
    opportunities.map((opportunity) => opportunity.title),
    [
      "Park and Trail Steward Volunteer",
      "One-Time Community Cleanup Volunteer",
      "Senior Programs - Café services",
      "Senior Programs - Program volunteer",
      "Senior Programs - Drop-in convenors",
    ]
  );
  assert.equal(opportunities[1].commitment, "One-Time");
  assert.equal(opportunities[2].commitment, "Weekly");
  assert.ok(
    opportunities.every(
      (opportunity) => opportunity.organization === "Town of Oakville"
    )
  );
});

test("Town of Oakville parser refuses an unrecognized page", () => {
  assert.throws(
    () => parseOakvilleVolunteerPage("<h1>Something else</h1>", source),
    /page title was not found/
  );
});

test("Town of Oakville parser recognizes a valid page with no open roles", () => {
  const closedPage = `
    <h1>Volunteer Opportunities</h1>
    <div class="accordion-item">
      <h3>Program Volunteer - Application closed</h3>
      <div class="accordion-body"><p>Program details.</p></div>
    </div>
  `;

  assert.deepEqual(parseOakvilleVolunteerPage(closedPage, source), []);
});
