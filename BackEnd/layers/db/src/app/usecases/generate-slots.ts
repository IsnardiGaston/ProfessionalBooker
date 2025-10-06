import { ISODate } from "../../Core/domain/value-objects";
import { ProfessionalRepo, SlotRepo } from "../../Core/ports/repositories";
import { AvailabilityService } from "../../Core/services/availability.service";

type Input =
    | { profId: string; date: ISODate }                  // un día
    | { profId: string; from: ISODate; to: ISODate };    // rango (incl.)

type DaySummary = { created: number; skipped: number };
type Output = {
    profId: string;
    totalCreated: number;
    totalSkipped: number;
    byDate: Record<ISODate, DaySummary>;
};

export class GenerateSlots {
    constructor(
        private profs: ProfessionalRepo,
        private slots: SlotRepo,
        private availabilitySvc: AvailabilityService
    ) { }

    private *enumerateDates (from: ISODate, to: ISODate) {
        const start = new Date(from + "T00:00:00");
        const end = new Date(to + "T00:00:00");
        if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
            throw new Error("Rango de fechas inválido");
        }
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            yield d.toISOString().slice(0, 10) as ISODate;
        }
    }

    async run (input: Input): Promise<Output> {
        const prof = await this.profs.get(input.profId);
        if (!prof) throw new Error("Profesional inexistente");

        const days: ISODate[] =
            "date" in input ? [input.date] : Array.from(this.enumerateDates(input.from, input.to));

        const byDate: Record<ISODate, DaySummary> = {};
        let totalCreated = 0;
        let totalSkipped = 0;

        for (const date of days) {
            // 1) Horarios teóricos según disponibilidad + duración del profesional
            const ranges = await this.availabilitySvc.getDayRanges(prof.id, date);
            const times = this.availabilitySvc.materializeTimes(ranges, prof.slotMinutes);

            if (!times.length) {
                byDate[date] = { created: 0, skipped: 0 };
                continue;
            }

            // 2) Evitar duplicados: diff vs lo ya existente ese día
            const existing = await this.slots.listByDay(prof.id, date);
            const existingSet = new Set(existing.map((s) => s.time));
            const toCreateTimes = times.filter((t) => !existingSet.has(t));

            // 3) Persistir los que falten
            if (toCreateTimes.length) {
                await this.slots.putMany(
                    toCreateTimes.map((t) => ({ profId: prof.id, date, time: t, status: "FREE" as const }))
                );
            }

            const created = toCreateTimes.length;
            const skipped = times.length - created;

            totalCreated += created;
            totalSkipped += skipped;
            byDate[date] = { created, skipped };
        }

        return { profId: prof.id, totalCreated, totalSkipped, byDate };
    }
}
