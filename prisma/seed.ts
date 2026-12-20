import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const opportunities = [
  {
    title: "Recreation and Culture Program Volunteer",
    organization: "Town of Oakville",
    category: "Community",
    commitment: "Weekly",
    hours: 1,
    description:
      "Shadow Town staff and support community programs for children and youth, including sports, dance, arts, and general-interest activities. Volunteers can indicate their preferred community centre and program area. The Town currently lists a Winter 2027 application.",
    requirements:
      "Minimum commitment is one 1-hour shift per week. Review the Town's page for the current application form and seasonal dates.",
    location: "Oakville community centres",
    link: "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
  },
  {
    title: "Learn to Lead Camp Volunteer",
    organization: "Town of Oakville",
    category: "Community",
    commitment: "One-Time",
    hours: 1,
    description:
      "Support Town camp staff with setup and cleanup, preparing materials, welcoming participants, and encouraging campers during activities.",
    requirements:
      "Youth must complete the Learn to Lead leadership course before placement. The minimum commitment is one consecutive week; check registration for current ages and camp dates.",
    location: "Town of Oakville camps",
    link: "https://townofoakville.perfectmind.com/Contacts/BookMe4BookingPages/BookingCoursesPage?widgetId=15f6af07-39c5-473e-b053-96653f77a406&calendarId=a53335bf-76d4-475f-bea9-63298591f548&singleCalendarWidget=False",
    sourceUrl:
      "https://www.oakville.ca/parks-recreation-culture/programs-activities/youth-services/",
  },
  {
    title: "Pool Pals Aquatic Volunteer",
    organization: "Town of Oakville",
    category: "Sports",
    commitment: "Weekly",
    hours: 1,
    description:
      "Assist swim instructors with basic lesson support and pool-deck tasks under staff direction, helping create a safe and engaging lesson environment.",
    requirements:
      "Current aquatic certifications are required. Commit to one shift per week for a program session; confirm current registration and eligibility with the Town.",
    location: "Town of Oakville pools",
    link: "https://townofoakville.perfectmind.com/Contacts/BookMe4BookingPages/BookingCoursesPage?calendarId=619126d7-b925-4cee-8273-7c05e801039b&widgetId=15f6af07-39c5-473e-b053-96653f77a406&embed=False",
    sourceUrl:
      "https://www.oakville.ca/parks-recreation-culture/programs-activities/youth-services/",
  },
  {
    title: "Aquatic Leader in Training",
    organization: "Town of Oakville",
    category: "Sports",
    commitment: "Flexible",
    hours: 1,
    description:
      "Build aquatic leadership skills and gain hands-on placement experience while preparing for future volunteer and employment roles in swimming instruction or lifeguarding.",
    requirements:
      "This youth training and placement program may require aquatic courses or certifications. Check the Town's current registration details for eligibility, dates, and placement requirements.",
    location: "Town of Oakville pools",
    link: "https://townofoakville.perfectmind.com/Contacts/BookMe4BookingPages/BookingCoursesPage?calendarId=619126d7-b925-4cee-8273-7c05e801039b&widgetId=15f6af07-39c5-473e-b053-96653f77a406&embed=False",
    sourceUrl:
      "https://www.oakville.ca/parks-recreation-culture/programs-activities/youth-services/",
  },
  {
    title: "Park and Trail Steward",
    organization: "Town of Oakville",
    category: "Environment",
    commitment: "Flexible",
    hours: 1,
    description:
      "Help care for Oakville parks and trails by participating in community cleanups and environmental stewardship activities. This ongoing role is not assigned to a specific park or trail.",
    requirements:
      "Flexible schedule. Confirm upcoming cleanup dates and shift length with the Town when applying.",
    location: "Oakville parks and trails",
    link: "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    badges: ["Eco-Friendly"],
  },
  {
    title: "One-Time Community Cleanup Volunteer",
    organization: "Town of Oakville",
    category: "Environment",
    commitment: "One-Time",
    hours: 1,
    description:
      "Organize or join a one-time cleanup of an Oakville park, trail, creek, or natural area. The Town identifies this as an option for students completing high school community involvement hours.",
    requirements:
      "Coordinate the cleanup and confirm its duration with the Town before participating.",
    location: "Oakville parks, trails, creeks, or natural areas",
    link: "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    badges: ["Eco-Friendly"],
  },
  {
    title: "Youth Library Leaders",
    organization: "Oakville Public Library",
    category: "Community",
    commitment: "Flexible",
    hours: 2,
    description:
      "Join OPL's teen volunteer leadership program to share ideas, plan activities, and help develop a Youth Week initiative while earning volunteer hours.",
    requirements:
      "For Oakville teens aged 14–18 who are enrolled in secondary school. The program requires monthly 2-hour meetings from October to May; registration is seasonal and participants are expected to attend scheduled sessions.",
    location:
      "Glen Abbey, Central, White Oaks, or Iroquois Ridge branch",
    link: "https://opl.ca/about-opl/volunteer/youth-library-leaders",
    sourceUrl: "https://opl.ca/about-opl/volunteer/youth-library-leaders",
  },
  {
    title: "Front-of-House Student Volunteer",
    organization: "Oakville Centre for the Performing Arts",
    category: "Arts & Tech",
    commitment: "Weekly",
    hours: 4,
    description:
      "Welcome patrons, distribute programs, provide directions, and support coat check services during performances.",
    requirements:
      "Volunteers must be 16 or older. Minimum commitment is one 3.5–4-hour shift per week, with evening and weekend availability.",
    location: "Oakville Centre for the Performing Arts",
    link: "https://www.oakvillecentre.ca/support-the-centre/volunteer-work-with-us/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
  },
  {
    title: "Oakvillegreen Youth Stewards",
    organization: "Oakvillegreen Conservation Association",
    category: "Environment",
    commitment: "Flexible",
    hours: 2,
    description:
      "Take part in hands-on environmental stewardship activities, build skills, and earn volunteer hours while helping care for Oakville's natural areas.",
    requirements:
      "Youth Stewards are ages 13–18. Activities and schedules vary; check with Oakvillegreen for current events and shift details.",
    location: "Oakville natural areas",
    link: "https://www.oakvillegreen.org/volunteer-with-us",
    sourceUrl: "https://www.oakvillegreen.org/volunteer-with-us",
    badges: ["Eco-Friendly"],
  },
  {
    title: "Visitor Services, Events, and Education Volunteer",
    organization: "Oakville Galleries",
    contactInfo: "volunteering@oakvillegalleries.com",
    category: "Arts & Tech",
    commitment: "Flexible",
    hours: 2,
    description:
      "Support gallery visitor services, exhibitions, public programs, special events, or year-round education programs by welcoming visitors and helping with activities.",
    requirements:
      "Applications are accepted on an ongoing basis for education volunteering. Age requirements and schedules vary by role; confirm eligibility with Oakville Galleries before applying.",
    location: "Gairloch Gardens or Centennial Square",
    link: "https://www.oakvillegalleries.com/volunteer",
    sourceUrl: "https://www.oakvillegalleries.com/volunteer",
  },
  {
    title: "Leaders in Training",
    organization: "Kerr Street Mission",
    category: "Community",
    commitment: "Weekly",
    eventDate: new Date("2027-02-15T00:00:00.000Z"),
    hours: 2,
    description:
      "A high school leadership program combining professional training with hands-on volunteer work in areas such as Kids' Club and food services. The next listed semester runs February 15 to June 30, 2027.",
    requirements:
      "Commit to one full semester, at least two volunteer sessions per week, bi-weekly training, and a weekend retreat. Semester dates listed are September 21, 2026 to January 29, 2027, and February 15 to June 30, 2027. The program currently lists a $500 fee; check the site for registration and subsidy details.",
    location: "Kerr Street Mission, Oakville",
    link: "https://www.kerrstreet.com/lit/",
    sourceUrl: "https://www.kerrstreet.com/lit/",
  },
  {
    title: "School Year Food Bag Delivery Volunteer",
    organization: "Food4Kids Halton",
    contactInfo: "jeannie@food4kidshalton.ca",
    category: "Community",
    commitment: "Flexible",
    hours: 2,
    description:
      "Deliver food bags to Oakville schools on Thursdays every other week during the school year.",
    requirements:
      "Volunteers must be at least 16 and have a criminal record check. Ask Food4Kids Halton about route details and shift duration.",
    location: "Oakville schools",
    link: "https://form.jotform.com/242745464230252",
    sourceUrl: "https://food4kidshalton.ca/volunteer/",
  },
  {
    title: "Fresh Food Packer or Market Volunteer",
    organization: "Food for Life",
    contactInfo: "volunteer@foodforlife.ca",
    category: "Community",
    commitment: "Flexible",
    hours: 2,
    description:
      "Help sort and pack fresh food, support a community market, assist with food delivery, or contribute to a special event. High school students may volunteer for community involvement hours.",
    requirements:
      "Volunteers 14 and older may participate independently; ages 12–13 may volunteer in the pack room with a registered adult. Register for shifts in advance, attend the required orientations, and wear closed-toe, closed-heel shoes. Confirm hours with your school.",
    location: "Food for Life, Burlington",
    link: "https://foodforlife.ca/volunteer/",
    sourceUrl: "https://foodforlife.ca/volunteer/",
  },
  {
    title: "YMCA Program and Event Volunteer",
    organization: "YMCA of Oakville",
    category: "Community",
    commitment: "Flexible",
    hours: 2,
    description:
      "Support YMCA programs and events, contribute skills, and help children, teens, families, and adults in the community.",
    requirements:
      "Open to volunteers age 14 and up. A valid, clear Criminal Reference Check with Vulnerable Sector Screening is required before placement. Current roles and schedules vary.",
    location: "YMCA of Oakville",
    link: "https://ymcaofoakville.org/volunteer/apply/",
    sourceUrl: "https://ymcaofoakville.org/volunteer/",
  },
  {
    title: "Oakville Youth Action Committee",
    organization: "Town of Oakville",
    category: "Community",
    commitment: "Flexible",
    hours: 2,
    description:
      "Work with other youth to plan local events and initiatives, advocate for youth, and help shape recreation and culture activities in Oakville.",
    requirements:
      "For youth ages 13–18 with a connection to Oakville. Members commit to monthly meetings from September to June and at least two youth events per year. Applications for 2026/2027 are closed and the Town says applications will reopen in 2027.",
    location: "QEPCCC and Oakville community events",
    link: "https://www.oakville.ca/parks-recreation-culture/programs-activities/youth-services/oakville-youth-action-committee/",
    sourceUrl:
      "https://www.oakville.ca/parks-recreation-culture/programs-activities/youth-services/oakville-youth-action-committee/",
  },
  {
    title: "Municipal Greenhouse Volunteer",
    organization: "Town of Oakville",
    category: "Environment",
    commitment: "Weekly",
    hours: 3,
    description:
      "Assist Town staff with transplanting plants for Oakville's floral displays and community spaces.",
    requirements:
      "Seasonal program running 6–8 weeks from March to April. Weekday shifts are 9 a.m.–noon or 12:30–3 p.m. Confirm the next intake and student age eligibility with the Town.",
    location: "Municipal Greenhouse and Conservatory, Oakville",
    link: "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
  },
  {
    title: "Oakville Museum Visitor Experience Volunteer",
    organization: "Town of Oakville",
    category: "Arts & Tech",
    commitment: "Flexible",
    hours: 2,
    description:
      "Help museum staff with school programs, workshops, public programs, and special events on an as-needed basis.",
    requirements:
      "Opportunities depend on museum programming and volunteer availability. Contact the Town to confirm student age eligibility and current openings.",
    location: "Oakville Museum",
    link: "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
  },
  {
    title: "Humane Heroes or Leader-in-Training Youth Volunteer",
    organization: "Humane Society of Oakville, Milton & Halton",
    category: "Animal Welfare",
    commitment: "Flexible",
    hours: 2,
    description:
      "Explore youth volunteering through the Humane Heroes teen program or the Leader-in-Training summer camp program.",
    requirements:
      "Most regular volunteer roles are for adults 18 and up; youth roles have separate eligibility and seasonal requirements. Check the current youth program details before applying.",
    location: "Oakville",
    link: "https://hsomh.ca/volunteer",
    sourceUrl: "https://hsomh.ca/volunteer",
  },
  {
    title: "Tech Cafe Digital Support Volunteer",
    organization: "Acclaim Health",
    category: "Community",
    commitment: "Flexible",
    eventDate: new Date("2027-01-16T00:00:00.000Z"),
    hours: 2,
    description:
      "Help older adults with basic smartphone and tablet questions at Acclaim Health's monthly Tech Cafes. Training and support are provided.",
    requirements:
      "Applicants must be at least 15 and provide two references. The commitment is a two-hour session per month. The next listed Oakville session is January 16, 2027; check the role page for current dates.",
    location: "Oakville Place, Oakville",
    link: "https://www.acclaimhealth.ca/volunteer/tech-cafe-volunteer/",
    sourceUrl: "https://www.acclaimhealth.ca/volunteer/tech-cafe-volunteer/",
  },
  {
    title: "Student Nutrition Program Volunteer",
    organization: "Halton Food for Thought",
    category: "Community",
    commitment: "Flexible",
    hours: 1,
    description:
      "Support a participating school's student nutrition program and help students access healthy food during the school day.",
    requirements:
      "Student volunteer opportunities are coordinated directly through schools. Ask your school administrator or program coordinator about Oakville availability, duties, and shift length. Programs operate during the school year, September to June.",
    location: "Participating Halton schools, including Oakville where available",
    link: "https://www.haltonfoodforthought.com/get-involved",
    sourceUrl: "https://www.haltonfoodforthought.com/get-involved",
  },
  {
    title: "Family Day Celebration Volunteer",
    organization: "Town of Oakville",
    category: "Community",
    commitment: "One-Time",
    eventDate: new Date("2027-02-15T00:00:00.000Z"),
    hours: 4,
    description:
      "Help the Town of Oakville deliver its Family Day celebrations by welcoming participants, assisting with activities, giving directions, and helping with event setup or cleanup. This one-day opportunity is open to high school students ages 14–18 and can count toward community involvement hours.",
    requirements:
      "Applications open December 18, 2026. Shifts are scheduled according to event needs; four hours is an estimate, so confirm the shift length and available roles when applying.",
    location: "Town of Oakville Family Day event locations",
    link: "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
    sourceUrl:
      "https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/",
  },
  {
    title: "Education Program Volunteer",
    organization: "Oakville Galleries",
    contactInfo: "volunteering@oakvillegalleries.com",
    category: "Arts & Tech",
    commitment: "Flexible",
    hours: 2,
    description:
      "Support Oakville Galleries' year-round education programs by helping prepare art activities, engage participants, and create a welcoming experience for learners.",
    requirements:
      "Applications are accepted on an ongoing basis, with placements offered as opportunities become available. The galleries do not publish a minimum age or fixed shift length; contact them to confirm eligibility for high school students and current scheduling. Two hours is an estimate.",
    location: "Oakville Galleries at Gairloch Gardens or Centennial Square",
    link: "https://fs6.formsite.com/oakvillegalleries/etfjz8j56c/index",
    sourceUrl: "https://www.oakvillegalleries.com/volunteer",
  },
  {
    title: "Cam's Kids High School Ambassador",
    organization: "Kids Help Phone",
    category: "Community",
    commitment: "Flexible",
    hours: 2,
    description:
      "Join Kids Help Phone's student-led mental health awareness program. Ambassadors share support resources and promote mental wellness through digital advocacy, school chapters, and community initiatives. GTA high school students can apply; some activities may be in person.",
    requirements:
      "For high school students. Applicants complete Kids Help Phone's ambassador training, and volunteers under 18 need a parent or guardian signature. The application process can take several weeks and may pause during busy periods. The role does not publish a fixed time commitment; two hours is an estimate. Confirm online participation options and school approval for community involvement hours.",
    location: "Online and participating schools across Canada, including the GTA",
    link: "https://survey.alchemer-ca.com/s3/50291650/Cam-s-Kids-High-School-Ambassador-Application",
    sourceUrl:
      "https://kidshelpphone.ca/get-involved/programs-resources/cams-kids-ambassadors/",
  }
];

const legacyDemoLinks = [
  "https://forms.gle/demo-library-stem",
  "https://forms.gle/demo-food-bank",
  "https://forms.gle/demo-trail-cleanup",
  "https://forms.gle/demo-peer-tutoring",
  "https://forms.gle/demo-stage-crew",
  "https://forms.gle/demo-ymca-sports",
];

function sameDate(left: Date | null, right: Date): boolean {
  return left !== null && left.getTime() === right.getTime();
}

async function main() {
  let created = 0;
  let updated = 0;

  const hiddenDemoListings = await prisma.opportunity.updateMany({
    where: {
      status: "approved",
      link: { in: legacyDemoLinks },
    },
    data: { status: "pending" },
  });

  for (const opp of opportunities) {
    const existing = await prisma.opportunity.findFirst({
      where: {
        title: opp.title,
        organization: opp.organization,
      },
      select: {
        id: true,
        contactInfo: true,
        description: true,
        requirements: true,
        location: true,
        category: true,
        commitment: true,
        eventDate: true,
        hours: true,
        link: true,
        sourceUrl: true,
        badges: true,
      },
    });

    if (!existing) {
      await prisma.opportunity.create({ data: opp });
      created++;
      continue;
    }

    const hasEventDate = "eventDate" in opp;
    const incomingEventDate = hasEventDate ? opp.eventDate : undefined;
    const seedBadges = "badges" in opp ? opp.badges : undefined;
    const moderationBadges = existing.badges.filter((badge) =>
      ["Closed", "Spam", "Report"].includes(badge)
    );
    const incomingBadges = seedBadges
      ? [...new Set([...seedBadges, ...moderationBadges])]
      : undefined;
    const data = {
      ...opp,
      ...(incomingBadges ? { badges: incomingBadges } : {}),
    };
    const changed =
      (opp.contactInfo !== undefined &&
        existing.contactInfo !== opp.contactInfo) ||
      existing.description !== opp.description ||
      existing.requirements !== opp.requirements ||
      existing.location !== opp.location ||
      existing.category !== opp.category ||
      existing.commitment !== opp.commitment ||
      (incomingEventDate !== undefined &&
        !sameDate(existing.eventDate, incomingEventDate)) ||
      existing.hours !== opp.hours ||
      existing.link !== opp.link ||
      existing.sourceUrl !== opp.sourceUrl ||
      (incomingBadges !== undefined &&
        JSON.stringify(existing.badges) !== JSON.stringify(incomingBadges));

    if (changed) {
      await prisma.opportunity.update({
        where: { id: existing.id },
        data,
      });
      updated++;
    }
  }

  console.log(
    `Seed complete: ${created} created, ${updated} updated, ${opportunities.length - created - updated} unchanged, ${hiddenDemoListings.count} demo listings hidden for review.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
