import { Booking } from "../../Core/domain/entities";
import { BookingService } from "../../Core/services/booking.service";
import { ProfessionalRepo } from "../../Core/ports/repositories";

export class ReserveAppointment {
  constructor(private profs: ProfessionalRepo, private bookingSvc: BookingService) {}

  async run(input: { profId: string; when: string; userWa: string; bookingId: string; durationMin: number; yyyymm: string }) {
    const prof = await this.profs.get(input.profId);
    if (!prof) throw new Error("Profesional inexistente");

    const ttl = await this.bookingSvc.hold(input.profId, input.when as any, input.bookingId);
    const b = new Booking(
      input.bookingId,
      input.profId,
      input.when as any,
      input.yyyymm as any,
      input.userWa,
      "HELD",
      input.durationMin,
      ttl
    );
    // confirmación inmediata (o podés hacer hold → pedir confirmación al usuario)
    await this.bookingSvc.confirm(b);
    return b;
  }
}
