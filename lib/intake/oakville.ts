import type {
  IntakeOpportunity,
  IntakeSourceAdapter,
  SourceConfig,
} from "./types";

const APPLICATION_CLOSED = /\bapplication\s+closed\b/i;

function findDivClose(html: string, start: number): number {
  const tags = /<\/?div\b[^>]*>/gi;
  tags.lastIndex = start;
  let depth = 1;

  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    if (match[0].startsWith("</")) {
      depth--;
      if (depth === 0) return tags.lastIndex;
    } else if (!match[0].endsWith("/>")) {
      depth++;
    }
  }

  throw new Error("Unclosed div in Town of Oakville page");
}

function divsWithClass(html: string, className: string): string[] {
  const divTags = /<div\b[^>]*>/gi;
  const blocks: string[] = [];

  for (let match = divTags.exec(html); match; match = divTags.exec(html)) {
    const classes = match[0].match(/\bclass\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (!classes?.split(/\s+/).includes(className)) continue;

    const end = findDivClose(html, divTags.lastIndex);
    blocks.push(html.slice(match.index, end));
    divTags.lastIndex = end;
  }

  return blocks;
}

function decodeHtmlEntities(value: string): string {
  const namedEntities: Record<string, string> = {
    amp: "&",
    apos: "'",
    eacute: "é",
    Eacute: "É",
    gt: ">",
    ldquo: "“",
    lsquo: "‘",
    lt: "<",
    mdash: "—",
    nbsp: " ",
    ndash: "–",
    quot: '"',
    rdquo: "”",
    rsquo: "’",
  };

  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] === "#") {
      const isHex = code[1]?.toLowerCase() === "x";
      const point = Number.parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      return Number.isFinite(point) ? String.fromCodePoint(point) : entity;
    }

    return namedEntities[code] ?? entity;
  });
}

function textFromHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\b[^>]*>/gi, "\n")
      .replace(/<\/(?:p|li|h[1-6])\s*>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function divContentWithClass(html: string, className: string): string {
  const block = divsWithClass(html, className)[0];
  if (!block) throw new Error(`Missing ${className} in Town of Oakville page`);

  const openingTagEnd = block.indexOf(">") + 1;
  const closingTagStart = block.lastIndexOf("</div>");
  return block.slice(openingTagEnd, closingTagStart);
}

function headingSections(html: string): Array<{ title: string; content: string }> {
  const headings = [...html.matchAll(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi)];
  return headings.map((heading, index) => {
    const contentStart = heading.index! + heading[0].length;
    const contentEnd = headings[index + 1]?.index ?? html.length;
    return {
      title: textFromHtml(heading[1]),
      content: html.slice(contentStart, contentEnd),
    };
  });
}

function listItemsAfter(html: string, phrase: string): string[] {
  const phraseIndex = html.toLowerCase().indexOf(phrase.toLowerCase());
  if (phraseIndex === -1) return [];

  const listStart = html.indexOf("<ul", phraseIndex);
  const listEnd = html.indexOf("</ul>", listStart);
  if (listStart === -1 || listEnd === -1) return [];

  const list = html.slice(listStart, listEnd);
  return [...list.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((item) =>
    textFromHtml(item[1])
  );
}

function titleFromCard(title: string, body: string): string {
  if (/^aquatic volunteer opportunities$/i.test(title)) {
    return "Aquatic Volunteer";
  }

  if (/^oakville centre for the performing arts$/i.test(title)) {
    return "Front-of-House Volunteer";
  }

  const firstParagraph = body.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];
  const firstParagraphText = firstParagraph ? textFromHtml(firstParagraph) : "";
  const frontOfHouseTitle = firstParagraphText.match(
    /^(Front-of-House Volunteers?)(?:\s+\([^)]*\))?\s*:/i
  );
  if (frontOfHouseTitle) return "Front-of-House Volunteer";

  return title.replace(/\s*-\s*application closed\s*$/i, "").trim();
}

function makeOpportunity(
  title: string,
  body: string,
  source: SourceConfig
): IntakeOpportunity | null {
  if (!title || APPLICATION_CLOSED.test(title)) return null;

  const description = textFromHtml(body);
  if (!description) return null;

  const range = description.match(
    /(\d+(?:\.\d+)?)\s*(?:to|-)\s*(\d+(?:\.\d+)?)\s*hours?\b/i
  );
  const singleHours = description.match(/(\d+(?:\.\d+)?)\s*hours?\b/i);
  const hours = range
    ? Math.ceil(Number(range[2]))
    : singleHours
      ? Math.ceil(Number(singleHours[1]))
      : source.defaultHours;

  const commitment = /\bone[- ]time\b|\bone[- ]day\b/i.test(description)
    ? "One-Time"
    : /\bweekly\b|\bper week\b/i.test(description)
      ? "Weekly"
      : source.defaultCommitment;

  return {
    title,
    organization: source.organization,
    category: /park|forest|greenhouse|cleanup/i.test(title)
      ? "Environment"
      : source.category,
    commitment,
    hours: hours > 0 ? hours : source.defaultHours,
    description,
    requirements:
      "Review the Town of Oakville listing for current eligibility and application instructions.",
    location: source.location,
    link: source.baseUrl,
    sourceUrl: source.baseUrl,
  };
}

function parseCard(
  card: string,
  source: SourceConfig
): IntakeOpportunity[] {
  const titleMarkup = card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1];
  if (!titleMarkup) throw new Error("Opportunity card has no title");

  const cardTitle = textFromHtml(titleMarkup);
  const body = divContentWithClass(card, "accordion-body");
  if (APPLICATION_CLOSED.test(cardTitle)) return [];

  if (/^park ambassador$/i.test(cardTitle)) {
    const sections = headingSections(body);
    if (sections.length === 0) {
      throw new Error("Park Ambassador card has no opportunity headings");
    }
    return sections.flatMap(({ title, content }) => {
      const item = makeOpportunity(title, content, source);
      return item ? [item] : [];
    });
  }

  if (/^seniors services$/i.test(cardTitle)) {
    const roles = listItemsAfter(body, "Volunteers can share their skills");
    if (roles.length === 0) {
      throw new Error("Seniors services card has no opportunity list");
    }

    return roles.flatMap((role) => {
      const match = role.match(/^(.+?)[-–]\s+(.+)$/);
      if (!match) {
        throw new Error(`Unrecognized Seniors services role: ${role}`);
      }

      const item = makeOpportunity(
        `Senior Programs - ${match[1].trim()}`,
        match[2],
        source
      );
      return item ? [item] : [];
    });
  }

  const title = titleFromCard(cardTitle, body);
  const item = makeOpportunity(title, body, source);
  return item ? [item] : [];
}

export function parseOakvilleVolunteerPage(
  html: string,
  source: SourceConfig
): IntakeOpportunity[] {
  if (!/<h1\b[^>]*>[\s\S]*?Volunteer Opportunities[\s\S]*?<\/h1>/i.test(html)) {
    throw new Error("Town of Oakville volunteer page title was not found");
  }

  const cards = divsWithClass(html, "accordion-item");
  if (cards.length === 0) {
    throw new Error("Town of Oakville opportunity cards were not found");
  }

  return cards.flatMap((card) => parseCard(card, source));
}

export class OakvilleVolunteerSourceAdapter implements IntakeSourceAdapter {
  constructor(private readonly source: SourceConfig) {}

  get id(): string {
    return this.source.id;
  }

  async fetch(): Promise<IntakeOpportunity[]> {
    const response = await fetch(this.source.baseUrl, {
      headers: {
        accept: "text/html",
        "user-agent": "Volunteering-App opportunity sync",
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new Error(`Town of Oakville returned HTTP ${response.status}`);
    }

    return parseOakvilleVolunteerPage(await response.text(), this.source);
  }
}
