import { BookingRepo } from "../../../Core/ports/repositories";
import { Booking as BEntity } from "../../../Core/domain/entities";
import { Booking } from "../../dynamo/entities/booking.entities";
import { ISODate, ISODateTime, ISOTime } from "../../../Core/domain/value-objects";

export class BookingRepoDdb implements BookingRepo {
  async put(b: BEntity): Promise<void> {
    await Booking.put({
      profId: b.profId,
      yyyymm: b.yyyymm,
      when: b.when,
      bookingId: b.bookingId,
      userWa: b.userWa,
      status: b.status,
      durationMin: b.durationMin,
      ttl: b.ttl,
      startAt: b.when, // derivado con watch/set en tu schema
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }).go();
  }

  async updateStatus(
    profId: string,
    yyyymm: `${number}-${number}`,
    when: ISODateTime,
    bookingId: string,
    status: BEntity["status"]
  ): Promise<void> {
    await Booking.update({ profId, yyyymm, when, bookingId }).set({ status, updatedAt: new Date().toISOString() }).go();
  }

  async listByUser(waId: string): Promise<BEntity[]> {
    const res = await Booking.query.byUser({ userWa: waId }).go();
    return res.data.map(
      (d) =>
        new BEntity(
          d.bookingId,
          d.profId,
          d.when as ISODateTime,
          d.yyyymm as `${number}-${number}`,
          d.userWa,
          d.status as BEntity["status"],
          d.durationMin ?? 0,
          d.ttl,
          d.createdAt,
          d.updatedAt
        )
    );
  }

  async getByWhen(profId: string, when: ISODateTime): Promise<BEntity | null> {
    const yyyymm = when.slice(0, 7) as `${number}-${number}`;
    const res = await Booking.query
      .primary({ profId, yyyymm })
      .where(({ when: w }, { eq }) => eq(w, when as string))
      .go();
    const d = res.data[0];
    return d
      ? new BEntity(
          d.bookingId,
          d.profId,
          d.when as ISODateTime,
          d.yyyymm as `${number}-${number}`,
          d.userWa,
          d.status as BEntity["status"],
          d.durationMin ?? 0,
          d.ttl,
          d.createdAt,
          d.updatedAt
        )
      : null;
  }
}
