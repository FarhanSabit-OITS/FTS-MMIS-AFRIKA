-- DropForeignKey
ALTER TABLE "shops" DROP CONSTRAINT "shops_memberId_fkey";

-- DropIndex
DROP INDEX "shops_vendorId_idx";

-- AlterTable
ALTER TABLE "shops" ALTER COLUMN "memberId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "shops" ADD CONSTRAINT "shops_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "members"("id") ON DELETE SET NULL ON UPDATE CASCADE;
