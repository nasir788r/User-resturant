CREATE TYPE "TableSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE');

ALTER TYPE "PaymentStatus" ADD VALUE 'EXPIRED';
ALTER TYPE "ReservationStatus" ADD VALUE 'REJECTED';
ALTER TYPE "ReservationStatus" ADD VALUE 'EXPIRED';

ALTER TABLE "RestaurantTable"
  ADD COLUMN "size" "TableSize" NOT NULL DEFAULT 'MEDIUM';

UPDATE "RestaurantTable"
SET "size" = CASE
  WHEN "capacity" <= 2 THEN 'SMALL'::"TableSize"
  WHEN "capacity" <= 4 THEN 'MEDIUM'::"TableSize"
  WHEN "capacity" <= 8 THEN 'LARGE'::"TableSize"
  ELSE 'EXTRA_LARGE'::"TableSize"
END;

ALTER TABLE "Reservation"
  ADD COLUMN "durationHours" INTEGER NOT NULL DEFAULT 2,
  ADD COLUMN "startAt" TIMESTAMP(3),
  ADD COLUMN "endAt" TIMESTAMP(3);

UPDATE "Reservation"
SET "startAt" = ("date" + "time"::time),
    "endAt" = ("date" + "time"::time) + INTERVAL '2 hours';

ALTER TABLE "Reservation"
  ALTER COLUMN "startAt" SET NOT NULL,
  ALTER COLUMN "endAt" SET NOT NULL;

ALTER TABLE "ReservationPayment"
  ADD COLUMN "merchantReference" TEXT,
  ADD COLUMN "verifiedById" TEXT;

CREATE UNIQUE INDEX "ReservationPayment_merchantReference_key"
  ON "ReservationPayment"("merchantReference");
CREATE INDEX "ReservationPayment_verifiedById_idx" ON "ReservationPayment"("verifiedById");

ALTER TABLE "ReservationPayment"
  ADD CONSTRAINT "ReservationPayment_verifiedById_fkey"
  FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "RestaurantPaymentSettings" (
  "id" TEXT NOT NULL DEFAULT 'primary',
  "bankName" TEXT NOT NULL,
  "accountTitle" TEXT NOT NULL,
  "accountNumber" TEXT,
  "iban" TEXT,
  "branch" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RestaurantPaymentSettings_pkey" PRIMARY KEY ("id")
);

CREATE EXTENSION IF NOT EXISTS btree_gist;

DROP INDEX IF EXISTS "Reservation_active_table_slot_key";

ALTER TABLE "Reservation"
  ADD CONSTRAINT "Reservation_table_time_no_overlap"
  EXCLUDE USING gist (
    "tableId" WITH =,
    tsrange("startAt", "endAt", '[)') WITH &&
  )
  WHERE ("tableId" IS NOT NULL AND "status" IN ('PENDING', 'CONFIRMED'));
