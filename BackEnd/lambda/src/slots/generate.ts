import { GenerateSlots } from "/opt/app/usecases/generate-slots";
import { AvailabilityRepoDdb } from "/opt/infra/adapters/electrodb-repos/availability.repo";
import { SlotRepoDdb } from "/opt/infra/adapters/electrodb-repos/slot.repo";
import { ProfessionalRepoDdb } from "/opt/infra/adapters/electrodb-repos/professional.repo";
import { createResponse } from "/opt/app/responses/response";
import { CustomError } from "/opt/utils/CustomError/CustomError";
import { AvailabilityService } from "/opt/Core/services/availability.service";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const handler = async (event: any) => {
    try {
        const body = JSON.parse(event.body ?? "{}");

        if (!body.profId) throw new CustomError("No profId provided", 400);
        const singleDay = !!body.date;
        const range = body.from && body.to;

        if (!singleDay && !range) {
            throw new CustomError('Debes enviar "date" o bien "from" y "to"', 400);
        }
        if (singleDay && !ISO_DATE.test(body.date)) {
            throw new CustomError("date inválida (YYYY-MM-DD)", 400);
        }
        if (range) {
            if (!ISO_DATE.test(body.from)) throw new CustomError("from inválida (YYYY-MM-DD)", 400);
            if (!ISO_DATE.test(body.to)) throw new CustomError("to inválida (YYYY-MM-DD)", 400);
            if (new Date(body.from) > new Date(body.to)) {
                throw new CustomError("from no puede ser mayor que to", 400);
            }
        }

        const availabilitySvc = new AvailabilityService(new AvailabilityRepoDdb());
        const uc = new GenerateSlots(new ProfessionalRepoDdb(), new SlotRepoDdb(), availabilitySvc);

        const input = singleDay
            ? { profId: body.profId, date: body.date }
            : { profId: body.profId, from: body.from, to: body.to };

        const result = await uc.run(input as any);
        return createResponse({ statusCode: 201, data: result, message: "Slots generados" });
    } catch (e: any) {
        return createResponse({ statusCode: e.statusCode || 500, message: e.message || "Error desconocido" });
    }
};
