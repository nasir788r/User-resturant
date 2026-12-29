CREATE TYPE "FulfillmentType" AS ENUM ('DELIVERY', 'PICKUP');

ALTER TABLE "Order"
  ADD COLUMN "fulfillmentType" "FulfillmentType" NOT NULL DEFAULT 'PICKUP',
  ADD COLUMN "paymentMethod" TEXT NOT NULL DEFAULT 'COD',
  ADD COLUMN "idempotencyKey" TEXT,
  ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'PKR',
  ALTER COLUMN "deliveryFee" SET DEFAULT 0;

CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");

ALTER TABLE "Reservation"
  ADD COLUMN "advanceAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  ADD COLUMN "expiresAt" TIMESTAMP(3);

CREATE TABLE "ReservationPayment" (
  "id" TEXT NOT NULL,
  "reservationId" TEXT NOT NULL,
  "customerId" TEXT,
  "amount" DECIMAL(10,2) NOT NULL,
  "method" TEXT NOT NULL,
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "reference" TEXT,
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ReservationPayment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ReservationPayment_reservationId_key" ON "ReservationPayment"("reservationId");
CREATE INDEX "ReservationPayment_customerId_idx" ON "ReservationPayment"("customerId");

ALTER TABLE "ReservationPayment"
  ADD CONSTRAINT "ReservationPayment_reservationId_fkey"
  FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "ReservationPayment_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE UNIQUE INDEX "Reservation_active_table_slot_key"
  ON "Reservation"("tableId", "date", "time")
  WHERE "tableId" IS NOT NULL AND "status" <> 'CANCELLED';
