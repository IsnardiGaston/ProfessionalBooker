import { Booking } from "../domain/entities";
import { BookingRepo, SlotRepo } from "../ports/repositories";
import { ISODate, ISODateTime, ISOTime } from "../domain/value-objects";

export class BookingService {
  constructor(private slots: SlotRepo, private bookings: BookingRepo) {}

  async hold(profId: string, when: ISODateTime, bookingId: string, holdSeconds = 300) {
    const [date, time] = when.split("T") as [ISODate, ISOTime];
    const ttl = Math.floor(Date.now() / 1000) + holdSeconds;
    const ok = await this.slots.hold(profId, date, time, bookingId, ttl);
    if (!ok) throw new Error("El horario ya está tomado");
    return ttl;
  }

  async confirm(b: Booking) {
    const [date, time] = b.when.split("T") as [ISODate, ISOTime];
    const yyyymm = b.when.substring(0, 7) as `${number}-${number}`;
    const ok = await this.slots.confirm(b.profId, date, time, b.bookingId);
    if (!ok) throw new Error("No se pudo confirmar el slot");
    await this.bookings.put(b);
    await this.bookings.updateStatus(b.profId, yyyymm, b.when, b.bookingId, "CONFIRMED");
  }

  async cancel(profId: string, when: ISODateTime, bookingId: string) {
    const [date, time] = when.split("T") as [ISODate, ISOTime];
    const yyyymm = when.substring(0, 7) as `${number}-${number}`;
    await this.bookings.updateStatus(profId, yyyymm, when, bookingId, "CANCELED");
    await this.slots.free(profId, date, time);
  }
}
