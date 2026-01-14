/*
  Warnings:

  - You are about to drop the column `currentAmount` on the `EmergencyFund` table. All the data in the column will be lost.
  - You are about to drop the column `timeframe` on the `EmergencyFund` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "FreedomLadderProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "currentLevel" INTEGER NOT NULL DEFAULT 0,
    "metaKeyScores" TEXT NOT NULL DEFAULT '{}',
    "checklistItems" TEXT NOT NULL DEFAULT '{}',
    "lastUpdated" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FreedomLadderProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_EmergencyFund" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "monthlySurvivalCost" REAL,
    "targetRunwayMonths" INTEGER NOT NULL DEFAULT 1,
    "targetAmount" REAL NOT NULL DEFAULT 1000,
    "currentBalance" REAL NOT NULL DEFAULT 0,
    "contributionHistory" TEXT NOT NULL DEFAULT '[]',
    "withdrawalHistory" TEXT NOT NULL DEFAULT '[]',
    "currentRunwayMonths" REAL NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'unsafe',
    "notes" TEXT,
    "lastReviewedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "EmergencyFund_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_EmergencyFund" ("createdAt", "id", "targetAmount", "currentBalance", "updatedAt", "userId") SELECT "createdAt", "id", "targetAmount", COALESCE("currentAmount", 0), "updatedAt", "userId" FROM "EmergencyFund";
DROP TABLE "EmergencyFund";
ALTER TABLE "new_EmergencyFund" RENAME TO "EmergencyFund";
CREATE UNIQUE INDEX "EmergencyFund_userId_key" ON "EmergencyFund"("userId");
CREATE INDEX "EmergencyFund_userId_idx" ON "EmergencyFund"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "FreedomLadderProgress_userId_key" ON "FreedomLadderProgress"("userId");

-- CreateIndex
CREATE INDEX "FreedomLadderProgress_userId_idx" ON "FreedomLadderProgress"("userId");
