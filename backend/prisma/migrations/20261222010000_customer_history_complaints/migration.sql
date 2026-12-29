CREATE TYPE "ComplaintStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'RESOLVED');

ALTER TABLE "Order" ADD COLUMN "orderReference" TEXT;

WITH numbered_orders AS (
  SELECT "id", ROW_NUMBER() OVER (ORDER BY "createdAt", "id") + 1000 AS sequence
  FROM "Order"
)
UPDATE "Order" AS orders
SET "orderReference" = 'ZK-' || numbered_orders.sequence
FROM numbered_orders
WHERE orders."id" = numbered_orders."id";

ALTER TABLE "Order" ALTER COLUMN "orderReference" SET NOT NULL;
CREATE UNIQUE INDEX "Order_orderReference_key" ON "Order"("orderReference");

CREATE TABLE "CustomerReview" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "message" TEXT NOT NULL,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CustomerReview_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CustomerReview_userId_idx" ON "CustomerReview"("userId");
CREATE INDEX "CustomerReview_isPublished_idx" ON "CustomerReview"("isPublished");
ALTER TABLE "CustomerReview" ADD CONSTRAINT "CustomerReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Complaint" (
  "id" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "orderId" TEXT,
  "category" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "status" "ComplaintStatus" NOT NULL DEFAULT 'PENDING',
  "adminReply" TEXT,
  "resolvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Complaint_reference_key" ON "Complaint"("reference");
CREATE INDEX "Complaint_userId_idx" ON "Complaint"("userId");
CREATE INDEX "Complaint_orderId_idx" ON "Complaint"("orderId");
CREATE INDEX "Complaint_status_idx" ON "Complaint"("status");
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE NO ACTION ON UPDATE CASCADE;
