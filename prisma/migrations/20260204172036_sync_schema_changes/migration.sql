/*
  Warnings:

  - You are about to drop the column `username` on the `Passwordmodel` table. All the data in the column will be lost.
  - Added the required column `hasppassword` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `length` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "passwordstatus" AS ENUM ('weak', 'strong', 'medium');

-- AlterTable
ALTER TABLE "Passwordmodel" DROP COLUMN "username",
ADD COLUMN     "entropy" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "hasppassword" TEXT NOT NULL,
ADD COLUMN     "length" INTEGER NOT NULL,
ADD COLUMN     "status" "passwordstatus" NOT NULL DEFAULT 'weak';
