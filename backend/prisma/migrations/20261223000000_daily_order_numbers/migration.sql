-- Shared order numbering for every application backed by this database.
-- The counter is atomic per Asia/Karachi calendar day; it resets naturally
-- when a new day row is created.
CREATE TABLE "DailyOrderCounter" (
  "orderDay" DATE NOT NULL,
  "lastNumber" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DailyOrderCounter_pkey" PRIMARY KEY ("orderDay")
);

ALTER TABLE "Order" ADD COLUMN "dailyOrderNumber" INTEGER;
ALTER TABLE "Order" ADD COLUMN "orderDay" DATE;
CREATE UNIQUE INDEX "Order_orderDay_dailyOrderNumber_key" ON "Order"("orderDay", "dailyOrderNumber");
