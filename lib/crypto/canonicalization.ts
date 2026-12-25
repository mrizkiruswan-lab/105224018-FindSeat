export type CheckInSigningPayload = {
  checkInId: number;
  userId: string;
  seatId: number;
  venueId: number;
  checkedInAt: string;
};

export function canonicalizeCheckInPayload(
  payload: CheckInSigningPayload,
): string {
  return JSON.stringify({
    checkInId: payload.checkInId,
    userId: payload.userId,
    seatId: payload.seatId,
    venueId: payload.venueId,
    checkedInAt: payload.checkedInAt,
  });
}
