/*
  Warnings:

  - Made the column `phone` on table `students` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "students" ALTER COLUMN "phone" SET NOT NULL;
