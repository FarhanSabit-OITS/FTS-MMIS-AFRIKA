-- AddColumn
ALTER TABLE "shops" ADD COLUMN "vendorId" TEXT;

-- AddForeignKey
ALTER TABLE "shops" ADD CONSTRAINT "shops_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "vendors" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "shops_vendorId_idx" ON "shops"("vendorId");
