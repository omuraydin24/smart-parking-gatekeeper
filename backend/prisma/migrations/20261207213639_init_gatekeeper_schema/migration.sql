-- CreateEnum
CREATE TYPE "GateDirection" AS ENUM ('ENTRY', 'EXIT');

-- CreateEnum
CREATE TYPE "GateDecision" AS ENUM ('ALLOWED', 'DENIED_QUOTA', 'DENIED_UNKNOWN', 'EXIT_VIOLATION');

-- CreateEnum
CREATE TYPE "ViolationType" AS ENUM ('TAILGATING');

-- CreateTable
CREATE TABLE "Apartment" (
    "id" TEXT NOT NULL,
    "block" TEXT NOT NULL,
    "flatNumber" TEXT NOT NULL,
    "residentName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Apartment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "brandModel" TEXT NOT NULL,
    "isInside" BOOLEAN NOT NULL DEFAULT false,
    "apartmentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GateEvent" (
    "id" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "direction" "GateDirection" NOT NULL,
    "decision" "GateDecision" NOT NULL,
    "snapshotUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GateEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Violation" (
    "id" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "type" "ViolationType" NOT NULL,
    "description" TEXT NOT NULL,
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Violation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Apartment_block_flatNumber_key" ON "Apartment"("block", "flatNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_plateNumber_key" ON "Vehicle"("plateNumber");

-- CreateIndex
CREATE INDEX "Vehicle_apartmentId_idx" ON "Vehicle"("apartmentId");

-- CreateIndex
CREATE INDEX "Vehicle_isInside_idx" ON "Vehicle"("isInside");

-- CreateIndex
CREATE INDEX "GateEvent_plateNumber_idx" ON "GateEvent"("plateNumber");

-- CreateIndex
CREATE INDEX "GateEvent_createdAt_idx" ON "GateEvent"("createdAt");

-- CreateIndex
CREATE INDEX "Violation_apartmentId_idx" ON "Violation"("apartmentId");

-- CreateIndex
CREATE INDEX "Violation_isResolved_idx" ON "Violation"("isResolved");

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Violation" ADD CONSTRAINT "Violation_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Violation" ADD CONSTRAINT "Violation_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
