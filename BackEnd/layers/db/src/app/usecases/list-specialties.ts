// /src/app/usecases/list-specialties.ts
import { SpecialtyRepo } from "../../infra/adapters/electrodb-repos/specialty.repo";

export class ListSpecialties {
  constructor(private repo: SpecialtyRepo) {}
  async run(): Promise<{ specialties: string[] }> {
    const specialties = await this.repo.list();
    return { specialties: specialties.map((s) => s.name) };
  }
}
