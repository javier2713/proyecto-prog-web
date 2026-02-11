-- CreateTable
CREATE TABLE "LibreNmsAlert" (
    "id" SERIAL NOT NULL,
    "alertId" TEXT NOT NULL,
    "alertName" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "deviceHost" TEXT NOT NULL,
    "deviceIp" TEXT NOT NULL,
    "deviceLocation" TEXT,
    "detectedAt" TIMESTAMP(3) NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "rawPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LibreNmsAlert_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LibreNmsAlert_alertId_key" ON "LibreNmsAlert"("alertId");

-- CreateIndex
CREATE INDEX "LibreNmsAlert_state_idx" ON "LibreNmsAlert"("state");

-- CreateIndex
CREATE INDEX "LibreNmsAlert_read_idx" ON "LibreNmsAlert"("read");

-- CreateIndex
CREATE INDEX "LibreNmsAlert_resolved_idx" ON "LibreNmsAlert"("resolved");
