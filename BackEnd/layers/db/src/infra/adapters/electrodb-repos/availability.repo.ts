import { AvailabilityRepo } from "../../../Core/ports/repositories";
import { MonthlyAvailability } from "../../../Core/domain/entities";
import { Availability as EAv } from "../../dynamo/entities/availability.entities"; // tu ElectroDB
import { AutoLogger } from "../../../utils/decorator/AutoLogger";

@AutoLogger
export class AvailabilityRepoDdb implements AvailabilityRepo {
  async get (profId: string, yyyymm: string): Promise<MonthlyAvailability | null> {
    const r = await EAv.get({ profId, yyyymm }).go();
    const d = r.data;
    return d
      ? new MonthlyAvailability(d.profId, d.yyyymm as `${number}-${number}`, d.weekly as any, d.exceptions as any, d.updatedAt)
      : null;
    // Nota: si weekly/esxceptions son objetos {from,to}, castea a tus VO si querés estricto.
  }
  async put (av: MonthlyAvailability): Promise<void> {
    await EAv.put({
      profId: av.profId,
      yyyymm: av.yyyymm,
      weekly: av.weekly,
      exceptions: av.exceptions,
      updatedAt: new Date().toISOString(),
    }).go();
  }
}
