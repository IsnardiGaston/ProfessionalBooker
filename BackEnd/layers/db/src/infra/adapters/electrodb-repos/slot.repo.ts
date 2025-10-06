import { Slot } from "../../../Core/domain/entities";
import { SlotRepo } from "../../../Core/ports/repositories";
import { Slot as ESlot } from "../../dynamo/entities/slot.entities";
import { globalEnv } from "../../../utils/globalEnv";

export class SlotRepoDdb implements SlotRepo {
  async listByDay(profId: string, date: string): Promise<Slot[]> {
    const r = await ESlot.query.byProfDay({ profId, date }).go();
    return r.data.map(
      (s) => new Slot(s.profId, s.date as `${number}-${number}-${number}`, s.time as `${number}:${number}`, s.status as any, s.bookingId)
    );
  }

  async putMany(slots: Slot[]): Promise<void> {
    // batchWrite sencillo
    const ops = slots.map((s) =>
      ESlot.put({
        profId: s.profId,
        date: s.date,
        time: s.time,
        status: s.status,
        bookingId: s.bookingId,
      }).params()
    );
    const { TABLE_TURNOS } = globalEnv();
    await ESlot.client.batchWrite({
      TableName: TABLE_TURNOS,
      RequestItems: { [TABLE_TURNOS]: ops.map((x) => ({ PutRequest: { Item: x.Item } })) },
    });
  }

  async hold(profId: string, date: string, time: string, bookingId: string, ttlEpoch: number): Promise<boolean> {
    try {
      await ESlot.update({ profId, date, time })
        .set({ status: "HELD", bookingId })
        .where((attr, op) => op.eq(attr.status, "FREE"))
        .go();
      return true;
    } catch {
      return false;
    }
  }

  async confirm(profId: string, date: string, time: string, bookingId: string): Promise<boolean> {
    try {
      await ESlot.update({ profId, date, time })
        .set({ status: "BOOKED" })
        .where((attr, op) => op.eq(attr.status, "HELD"))
        .go();
      return true;
    } catch {
      return false;
    }
  }

  async free(profId: string, date: string, time: string): Promise<void> {
    await ESlot.update({ profId, date, time }).set({ status: "FREE" }).remove(["bookingId"]).go();
  }
}
