ALTER TABLE "ReservationPayment"
  ADD COLUMN "demoTransactionId" TEXT,
  ADD COLUMN "isDemoPayment" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "ReservationPayment_demoTransactionId_key"
  ON "ReservationPayment"("demoTransactionId");
