/*
  Warnings:

  - You are about to drop the column `hasppassword` on the `Passwordmodel` table. All the data in the column will be lost.
  - Added the required column `argon2pass` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bcryptpass` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cryptojspass` to the `Passwordmodel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Passwordmodel" DROP COLUMN "hasppassword",
ADD COLUMN     "argon2pass" TEXT NOT NULL,
ADD COLUMN     "bcryptpass" TEXT NOT NULL,
ADD COLUMN     "cryptojspass" TEXT NOT NULL;
