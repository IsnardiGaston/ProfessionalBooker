import { ProfessionalRepoDdb } from "/opt/infra/adapters/electrodb-repos/professional.repo";
import { CreateProfessional } from "/opt/app/usecases/create-professional";
import { createResponse } from "/opt/app/responses/response";
import { CustomError } from "/opt/utils/CustomError/CustomError";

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
    const createProfessional = new CreateProfessional(profesionalRepo);
    const newProfessional = await createProfessional.run(data);
    return createResponse({ statusCode: 201, message: "Profesional created", data: newProfessional });
  } catch (error: unknown) {
    const errorMessage = error instanceof CustomError ? error.message : "Internal Server Error";
    const errorCode = error instanceof CustomError ? error.statusCode : 500;
    return createResponse({ statusCode: errorCode, message: errorMessage, additionalContent: { error } });
  }
};

export const validateData = (data: any) => {
  if (!data) {
    throw new CustomError("No data provided", 400);
  }
  if (typeof data.id !== "string" || !data.id.trim()) {
    throw new CustomError("Invalid or missing 'id'", 400);
  }
  if (typeof data.name !== "string" || !data.name.trim()) {
    throw new CustomError("Invalid or missing 'name'", 400);
  }
  if (!Array.isArray(data.specialties) || data.specialties.length === 0 || !data.specialties.every((s: any) => typeof s === "string" && s.trim())) {
    throw new CustomError("Invalid or missing 'specialties'", 400);
  }
  const allowedSlots = [15, 20, 30, 45, 60];
  if (typeof data.slotMinutes !== "number" || !allowedSlots.includes(data.slotMinutes)) {
    throw new CustomError(`'slotMinutes' must be one of ${allowedSlots.join(", ")}`, 400);
  }
}