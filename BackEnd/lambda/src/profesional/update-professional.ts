import { createResponse } from "/opt/app/responses/response";
import { UpdateProfessional } from "/opt/app/usecases/update-professional";
import { ProfessionalRepoDdb } from "/opt/infra/adapters/electrodb-repos/professional.repo";

const profesionalRepo = new ProfessionalRepoDdb();


export const handler = async (event: any) => {
    try {
        console.log("event", event);
        const data = JSON.parse(event.body);
        console.log("data", data);
        if (!data) {
            return createResponse({ statusCode: 400, message: "Bad Request: No data provided" });
        }
        validateData(data);
        const updateProfessional = new UpdateProfessional(profesionalRepo);
        const updatedProfessional = await updateProfessional.run(data);
        return createResponse({ statusCode: 200, message: "Profesional updated", data: updatedProfessional });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return createResponse({ statusCode: 500, message: errorMessage, additionalContent: { error } });
    };
}


export const validateData = (data: any) => {
    if (!data) {
        throw new Error("No data provided");
    }
    if (typeof data.id !== "string" || !data.id.trim()) {
        throw new Error("Invalid or missing 'id'");
    }
    if (typeof data.name !== "string" || !data.name.trim()) {
        throw new Error("Invalid or missing 'name'");
    }
    if (!Array.isArray(data.specialties) || data.specialties.length === 0 || !data.specialties.every((s: any) => typeof s === "string" && s.trim())) {
        throw new Error("Invalid or missing 'specialties'");
    }
    const allowedSlots = [15, 20, 30, 45, 60];
    if (typeof data.slotMinutes !== "number" || !allowedSlots.includes(data.slotMinutes)) {
        throw new Error(`'slotMinutes' must be one of ${allowedSlots.join(", ")}`);
    }
}