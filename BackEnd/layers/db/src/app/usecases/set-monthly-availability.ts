import { AvailabilityRepo, ProfessionalRepo } from "../../Core/ports/repositories";
import { MonthlyAvailability, WeeklyMap, AvailabilityException } from "../../Core/domain/entities";
import { AutoLogger } from "../../utils/decorator/AutoLogger";

type Input = {
    profId: string;
    yyyymm: `${number}-${number}`;                  // "2025-09"
    weekly: WeeklyMap;                              // {mon..sun:[{from,to}]}
    exceptions?: AvailabilityException[];           // opcional
};

const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;

function validateWeekly (weekly: WeeklyMap) {
    const days: (keyof WeeklyMap)[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    for (const d of days) {
        const ranges = weekly[d] || [];
        // orden + sin solapamientos + from<to
        ranges.forEach((r, i) => {
            if (!hhmm.test(r.from) || !hhmm.test(r.to)) throw new Error(`Hora inválida en ${d}: ${r.from}-${r.to}`);
            if (r.from >= r.to) throw new Error(`from>=to en ${d}: ${r.from}-${r.to}`);
            if (i > 0) {
                const prev = ranges[i - 1];
                if (prev.to > r.from) throw new Error(`Solapamiento en ${d}: ${prev.from}-${prev.to} con ${r.from}-${r.to}`);
            }
        });
    }
}

function validateExceptions (ex: AvailabilityException[] = []) {
    for (const e of ex) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) throw new Error(`Fecha excepción inválida: ${e.date}`);
        if (e.ranges?.length) {
            // mismas reglas que weekly
            const sorted = [...e.ranges].sort((a, b) => a.from.localeCompare(b.from));
            sorted.forEach((r, i) => {
                if (!hhmm.test(r.from) || !hhmm.test(r.to)) throw new Error(`Hora inválida en excepción ${e.date}: ${r.from}-${r.to}`);
                if (r.from >= r.to) throw new Error(`from>=to en excepción ${e.date}: ${r.from}-${r.to}`);
                if (i > 0) {
                    const prev = sorted[i - 1];
                    if (prev.to > r.from) throw new Error(`Solapamiento en excepción ${e.date}: ${prev.from}-${prev.to} con ${r.from}-${r.to}`);
                }
            });
        }
    }
}
@AutoLogger
export class SetMonthlyAvailability {
    constructor(private profs: ProfessionalRepo, private avRepo: AvailabilityRepo) { }

    async run (input: Input) {
        const prof = await this.profs.get(input.profId);
        if (!prof) throw new Error("Profesional inexistente");

        validateWeekly(input.weekly);
        validateExceptions(input.exceptions ?? []);

        const av = new MonthlyAvailability(
            input.profId,
            input.yyyymm,
            input.weekly,
            input.exceptions ?? []
        );

        await this.avRepo.put(av);

        return {
            profId: av.profId,
            yyyymm: av.yyyymm,
            updatedAt: av.updatedAt,
        };
    }
}