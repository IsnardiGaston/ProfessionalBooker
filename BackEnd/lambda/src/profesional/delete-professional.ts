import { createResponse } from "/opt/app/responses/response";
import { DeleteProfessional } from "/opt/app/usecases/delete-professional";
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
        const id = data.id.trim();
        const deleteProfessional = new DeleteProfessional(profesionalRepo);
        const deletedProfessional = await deleteProfessional.run(id);
        return createResponse({ statusCode: 200, message: "Profesional delete", data: deletedProfessional });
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
}