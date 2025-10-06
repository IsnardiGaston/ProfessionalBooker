import { MonthlyAvailability } from "../../Core/domain/entities";
import { ProfessionalRepo, AvailabilityRepo } from "../../Core/ports/repositories";

type Input = {
    profId: string;
    yyyymm: `${number}-${number}`; // "YYYY-MM"
};

export class GetMonthlyAvailability {
    constructor(
        private profs: ProfessionalRepo,
        private avRepo: AvailabilityRepo
    ) { }

    /** Devuelve la disponibilidad mensual o null si no existe */
    async run (input: Input): Promise<MonthlyAvailability | null> {
        const prof = await this.profs.get(input.profId);
        if (!prof) throw new Error("Profesional inexistente");

        const av = await this.avRepo.get(input.profId, input.yyyymm);
        return av ?? null;
    }
}
