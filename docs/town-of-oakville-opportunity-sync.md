# Town of Oakville opportunity sync

The production Vercel deployment runs `/api/cron/scrape` daily at 08:00 UTC.
Set `CRON_SECRET` in the Vercel project environment variables to authenticate
the scheduled request.

The sync reads the Town of Oakville's [volunteer opportunities page](https://www.oakville.ca/town-hall/careers/current-opportunities/volunteer-opportunities/),
publishes currently open roles, updates changed details, and hides listings
that are marked closed or no longer appear there. If the page cannot be read or
parsed, the sync reports an error and leaves existing Town listings unchanged.
