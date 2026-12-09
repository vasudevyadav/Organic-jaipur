CREATE TABLE "TrafficVisit" (
    "id" SERIAL NOT NULL,
    "source" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TrafficVisit_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TrafficVisit_createdAt_idx" ON "TrafficVisit"("createdAt");
