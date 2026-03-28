/*
  Warnings:

  - You are about to drop the column `instructions` on the `ContextFile` table. All the data in the column will be lost.
  - You are about to drop the column `errorMessage` on the `GenerationRun` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ContextFile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContextFile_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ContextFile" ("content", "createdAt", "fileType", "filename", "id", "projectId") SELECT "content", "createdAt", "fileType", "filename", "id", "projectId" FROM "ContextFile";
DROP TABLE "ContextFile";
ALTER TABLE "new_ContextFile" RENAME TO "ContextFile";
CREATE TABLE "new_GenerationRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "implementationPlan" TEXT,
    "generatedFiles" TEXT,
    "qaReport" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GenerationRun_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_GenerationRun" ("createdAt", "generatedFiles", "id", "implementationPlan", "projectId", "qaReport", "status") SELECT "createdAt", "generatedFiles", "id", "implementationPlan", "projectId", "qaReport", "status" FROM "GenerationRun";
DROP TABLE "GenerationRun";
ALTER TABLE "new_GenerationRun" RENAME TO "GenerationRun";
CREATE TABLE "new_Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "outputType" TEXT NOT NULL DEFAULT 'web',
    "targetFramework" TEXT NOT NULL DEFAULT 'react',
    "cssStrategy" TEXT NOT NULL DEFAULT 'tailwind',
    "aiProvider" TEXT NOT NULL DEFAULT 'openai',
    "aiApiKey" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Project" ("aiApiKey", "aiProvider", "createdAt", "cssStrategy", "description", "id", "name", "outputType", "targetFramework", "updatedAt") SELECT "aiApiKey", "aiProvider", "createdAt", "cssStrategy", "description", "id", "name", "outputType", "targetFramework", "updatedAt" FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
