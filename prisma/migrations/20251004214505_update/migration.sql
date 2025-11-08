/*
  Warnings:

  - You are about to drop the column `commit` on the `publicstorage` table. All the data in the column will be lost.
  - Added the required column `publicId` to the `Commits` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Commits" ADD COLUMN     "publicId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."publicstorage" DROP COLUMN "commit";

-- AddForeignKey
ALTER TABLE "public"."Commits" ADD CONSTRAINT "Commits_publicId_fkey" FOREIGN KEY ("publicId") REFERENCES "public"."publicstorage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
