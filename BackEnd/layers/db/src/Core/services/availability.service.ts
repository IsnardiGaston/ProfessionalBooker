import { MonthlyAvailability, Professional } from "../domain/entities";
import { ISODate, ISOTime, TimeRange, addMinutes } from "../domain/value-objects";
import { AvailabilityRepo, SlotRepo } from "../ports/repositories";

export class AvailabilityService {
  constructor(private availability: AvailabilityRepo) {}

  async getDayRanges(profId: string, date: ISODate): Promise<TimeRange[]> {
    const [yyyy, mm] = date.split("-");
    const yyyymm = `${yyyy}-${mm}`;
    const av = await this.availability.get(profId, yyyymm);
    if (!av) return [];
    const weekday = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date(date).getDay()] as keyof MonthlyAvailability["weekly"];
    let ranges = [...(av.weekly[weekday] ?? [])];
    const ex = av.exceptions.find((e) => e.date === date);
    if (ex) {
      if (ex.closed) return [];
      if (ex.ranges?.length) ranges = ex.ranges;
    }
    return ranges;
  }

  materializeTimes(ranges: TimeRange[], slotMinutes: number): ISOTime[] {
    const times: ISOTime[] = [];
    for (const r of ranges) {
      let cur: ISOTime = r.from;
      while (addMinutes(cur, slotMinutes) <= r.to) {
        times.push(cur);
        cur = addMinutes(cur, slotMinutes);
      }
    }
    return times;
  }
}

export class SlotMaterializer {
  constructor(private slots: SlotRepo, private availabilitySvc: AvailabilityService) {}
  /** Genera (y opcionalmente guarda) los slots para un día */
  async generateForDay(prof: Professional, date: ISODate, persist = true) {
    const ranges = await this.availabilitySvc.getDayRanges(prof.id, date);
    const times = this.availabilitySvc.materializeTimes(ranges, prof.slotMinutes);
    if (!persist) return times;
    const toPut = times.map((t) => ({ profId: prof.id, date, time: t, status: "FREE" as const }));
    await this.slots.putMany(toPut);
    return times;
  }
}
