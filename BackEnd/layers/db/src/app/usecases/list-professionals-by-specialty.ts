// /src/app/usecases/list-professionals-by-specialty.ts
import { ProfessionalRepo } from "../../Core/ports/repositories";

type Input = {
  specialty: string;
  activeOnly?: boolean;
  limit?: number;
  nextToken?: string;
};

type Output = {
  specialty: string;
  count: number;
  items: Array<{
    id: string;
    name: string;
    slotMinutes: number;
  }>;
  nextToken?: string;
};

export class ListProfessionalsBySpecialty {
  constructor(private pros: ProfessionalRepo) {}

  async run(input: Input): Promise<Output> {
    const { items, nextToken } = await this.pros.listBySpecialty(input.specialty, {
      activeOnly: input.activeOnly ?? true,
      limit: input.limit ?? 50,
      nextToken: input.nextToken,
    });

    return {
      specialty: input.specialty,
      count: items.length,
      items: items.map((p) => ({
        id: p.id,
        name: p.name,
        slotMinutes: p.slotMinutes,
      })),
      nextToken,
    };
  }
}
