-- CreateIndex
CREATE INDEX "CheckIn_seatId_checkedOutAt_idx" ON "CheckIn"("seatId", "checkedOutAt");

-- CreateIndex
CREATE INDEX "CheckIn_userId_checkedInAt_idx" ON "CheckIn"("userId", "checkedInAt");

-- CreateIndex
CREATE INDEX "CheckIn_checkedInAt_idx" ON "CheckIn"("checkedInAt");

-- CreateIndex
CREATE INDEX "Seat_venueId_status_idx" ON "Seat"("venueId", "status");

-- CreateIndex
CREATE INDEX "Venue_category_createdAt_idx" ON "Venue"("category", "createdAt");

-- CreateIndex
CREATE INDEX "Venue_createdAt_idx" ON "Venue"("createdAt");

-- CreateIndex
CREATE INDEX "Venue_name_idx" ON "Venue"("name");
