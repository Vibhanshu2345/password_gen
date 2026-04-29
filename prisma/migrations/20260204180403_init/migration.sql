/*
  Warnings:

  - Added the required column `lowercasecount` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `numberscount` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `specialCharscount` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `symbolscount` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `uppercasecount` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Passwordmodel" ADD COLUMN     "lowercasecount" INTEGER NOT NULL,
ADD COLUMN     "numberscount" INTEGER NOT NULL,
ADD COLUMN     "specialCharscount" INTEGER NOT NULL,
ADD COLUMN     "symbolscount" INTEGER NOT NULL,
ADD COLUMN     "uppercasecount" INTEGER NOT NULL;
