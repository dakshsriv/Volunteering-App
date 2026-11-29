CREATE TABLE "InternalAnonymousId" (
    "anonymousId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InternalAnonymousId_pkey" PRIMARY KEY ("anonymousId")
);
