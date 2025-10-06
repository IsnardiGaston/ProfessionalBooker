import { ProfessionalRepoDdb } from "/opt/infra/adapters/electrodb-repos/professional.repo";
import { SetMonthlyAvailability } from '/opt/app/usecases/set-monthly-availability'
import { AvailabilityRepoDdb } from '/opt/infra/adapters/electrodb-repos/availability.repo';
import { createResponse } from "/opt/app/responses/response";
import { CustomError } from "/opt/utils/CustomError/CustomError";

export const handler = async (event: any) => {
    try {
        const body = JSON.parse(event.body ?? "{}");
        validateData(body);
        const availabilityRepo = new AvailabilityRepoDdb();
        const professionalRepo = new ProfessionalRepoDdb();

        const uc = new SetMonthlyAvailability(professionalRepo, availabilityRepo);

        const result = await uc.run({
            profId: body.profId,
            yyyymm: body.yyyymm,
            weekly: body.weekly,
            exceptions: body.exceptions,
        });

        return createResponse({ statusCode: 200, data: result, message: "Disponibilidad mensual establecida" });
    } catch (e: any) {
        return createResponse({ statusCode: e.statusCode || 500, message: e.message || "Error desconocido" });
    }
};

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const YYYYMM = /^\d{4}-(0[1-9]|1[0-2])$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

type Range = { from: string; to: string };
type WeeklyMap = Record<(typeof DAYS)[number], Range[]>;

function validateRangesNonOverlapping (ranges: Range[], ctx: string) {
    const sorted = [...ranges].sort((a, b) => a.from.localeCompare(b.from));
    for (let i = 0; i < sorted.length; i++) {
        const r = sorted[i];
        if (!HHMM.test(r.from) || !HHMM.test(r.to)) {
            throw new CustomError(`Hora inválida en ${ctx}: ${r.from}-${r.to}`, 400);
        }
        if (r.from >= r.to) throw new CustomError(`from>=to en ${ctx}: ${r.from}-${r.to}`, 400);
        if (i > 0 && sorted[i - 1].to > r.from) {
            throw new CustomError(`Solapamiento en ${ctx}: ${sorted[i - 1].from}-${sorted[i - 1].to} con ${r.from}-${r.to}`, 400);
        }
    }
}

function isWeeklyMap (w: any): w is WeeklyMap {
    return w && typeof w === "object" && DAYS.every(d => Array.isArray(w[d]));
}

function validateExceptions (exceptions: any[]) {
    if (!Array.isArray(exceptions)) return;
    for (const e of exceptions) {
        if (!e || typeof e !== "object") throw new CustomError("Excepción inválida", 400);
        if (!ISO_DATE.test(e.date)) throw new CustomError(`Fecha de excepción inválida: ${e.date}`, 400);
        if (Array.isArray(e.ranges)) validateRangesNonOverlapping(e.ranges, `excepción ${e.date}`);
    }
}

const validateData = (data: any) => {
    if (!data) throw new CustomError("No data provided", 400);
    if (!data.profId) throw new CustomError("No profId provided", 400);
    if (!data.yyyymm || !YYYYMM.test(data.yyyymm)) throw new CustomError("yyyymm inválido (formato YYYY-MM)", 400);

    // weekly como MAPA { mon..sun }
    if (!isWeeklyMap(data.weekly)) {
        throw new CustomError("weekly debe ser un objeto { mon..sun: [{from,to}] }", 400);
    }
    for (const d of DAYS) validateRangesNonOverlapping(data.weekly[d] || [], `weekly.${d}`);

    // exceptions opcional
    validateExceptions(data.exceptions);
};
