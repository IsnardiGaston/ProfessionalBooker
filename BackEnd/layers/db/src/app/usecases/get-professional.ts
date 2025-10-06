import { ProfessionalRepo } from "../../Core/ports/repositories";
import { CustomError } from "../../utils/CustomError/CustomError";
import { AutoLogger } from "../../utils/decorator/AutoLogger";

@AutoLogger
export class GetProfessional {
    constructor(private pros: ProfessionalRepo) { }
    async run (id: string) {
        try {
            if (!id) throw new CustomError("id requerido", 400);
            const professional = await this.pros.get(id);
            return {
                professional
            }
        } catch (error) {
            throw error
        }
    }
}