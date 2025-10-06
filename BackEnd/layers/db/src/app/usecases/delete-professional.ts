import { ProfessionalRepo } from "../../Core/ports/repositories";
import { CustomError } from "../../utils/CustomError/CustomError";
import { AutoLogger } from "../../utils/decorator/AutoLogger";

@AutoLogger
export class DeleteProfessional {
    constructor(private pros: ProfessionalRepo) { }
    async run (id: string) {
        try {
            if (!id) throw new CustomError("id requerido", 400);
            await this.pros.delete(id);
            return {
                deleted: true
            }
        } catch (error) {
            throw error
        }
    }
}