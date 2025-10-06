import { ProfessionalRepoDdb } from "/opt/infra/adapters/electrodb-repos/professional.repo";
import { AvailabilityRepoDdb } from "/opt/infra/adapters/electrodb-repos/availability.repo";
import { GetMonthlyAvailability } from "/opt/app/usecases/get-monthly-availability";
import { createResponse } from "/opt/app/responses/response";
import { CustomError } from "/opt/utils/CustomError/CustomError";
import { logger } from "/opt/utils/logger";

const YYYYMM = /^\d{4}-(0[1-9]|1[0-2])$/;

export const handler = async (event: any) => {
    try {
        logger.info("Event: ", event);
        const id = event.queryStringParameters.id;
        const yyyymm = event.queryStringParameters.yyyymm;
        if (!id || !yyyymm) {
            return createResponse({ statusCode: 400, message: "Bad Request: No data provided" });
        }
        const uc = new GetMonthlyAvailability(new ProfessionalRepoDdb(), new AvailabilityRepoDdb());
        const av = await uc.run({ profId: id, yyyymm: yyyymm });

        if (!av) {
            return createResponse({
                statusCode: 404,
                message: `Sin disponibilidad para ${id} en ${yyyymm}`,
            });
        }

        return createResponse({
            statusCode: 200,
            data: {
                profId: av.profId,
                yyyymm: av.yyyymm,
                weekly: av.weekly,
                exceptions: av.exceptions ?? [],
                updatedAt: av.updatedAt,
            },
            message: "Disponibilidad mensual",
        });
    } catch (e: any) {
        return createResponse({ statusCode: e.statusCode || 500, message: e.message || "Error desconocido" });
    }
};

function validateData (data: any) {
    if (!data) throw new CustomError("No data provided", 400);
    if (!data.profId) throw new CustomError("No profId provided", 400);
    if (!data.yyyymm || !YYYYMM.test(data.yyyymm)) {
        throw new CustomError("yyyymm inválido (formato YYYY-MM)", 400);
    }
}
