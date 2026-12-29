ALTER TABLE "Notification"
  ADD COLUMN "type" TEXT NOT NULL DEFAULT 'INFO',
  ADD COLUMN "reservationId" TEXT;

CREATE INDEX "Notification_reservationId_idx"
  ON "Notification"("reservationId");

ALTER TABLE "Notification"
  ADD CONSTRAINT "Notification_reservationId_fkey"
  FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
