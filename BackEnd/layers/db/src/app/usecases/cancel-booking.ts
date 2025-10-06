import { BookingService } from "../../Core/services/booking.service";

export class CancelBooking {
  constructor(private bookingSvc: BookingService) {}
  async run(input: { profId: string; when: string; bookingId: string }) {
    await this.bookingSvc.cancel(input.profId, input.when as any, input.bookingId);
  }
}
