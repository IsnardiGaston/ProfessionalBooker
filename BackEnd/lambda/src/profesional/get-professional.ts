import { createResponse } from "/opt/app/responses/response";
import { GetProfessional } from "/opt/app/usecases/get-professional";
import { ProfessionalRepoDdb } from "/opt/infra/adapters/electrodb-repos/professional.repo";

const profesionalRepo = new ProfessionalRepoDdb();


export const handler = async (event: any) => {
    try {
        console.log("event", event);
        const id = event.queryStringParameters.id;
        if (!id) {
            return createResponse({ statusCode: 400, message: "Bad Request: No data provided" });
        }
        const getProfessional = new GetProfessional(profesionalRepo);
        const professional = await getProfessional.run(id);
        return createResponse({ statusCode: 200, message: "Profesional get", data: professional });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return createResponse({ statusCode: 500, message: errorMessage, additionalContent: { error } });
    };
}


