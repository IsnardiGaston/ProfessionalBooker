// /src/app/usecases/update-professional.ts
import { ProfessionalRepo } from "../../Core/ports/repositories";
import { AutoLogger } from "../../utils/decorator/AutoLogger";
const ALLOWED_SLOTS = [15, 20, 30, 45, 60];

type Input = {
  id: string;
  name?: string;
  specialties?: string[]; // 👈 múltiple
  slotMinutes?: 15 | 20 | 30 | 45 | 60;
  active?: boolean;
  phone?: string;
  email?: string;
};

@AutoLogger
export class UpdateProfessional {
  constructor(private pros: ProfessionalRepo) { }

  async run (input: Input) {
    const id = input.id?.trim();
    if (!id) throw new Error("id requerido");
    if (input.slotMinutes && !ALLOWED_SLOTS.includes(input.slotMinutes)) {
      throw new Error("slotMinutes inválido");
    }

    const patch: any = {};
    if (typeof input.name === "string") patch.name = input.name.trim();
    if (Array.isArray(input.specialties)) patch.specialties = Array.from(new Set(input.specialties.map((s) => s.trim()).filter(Boolean)));
    if (typeof input.slotMinutes === "number") patch.slotMinutes = input.slotMinutes;
    if (typeof input.active === "boolean") patch.active = input.active;
    if (typeof input.phone === "string") patch.phone = input.phone.trim();
    if (typeof input.email === "string") patch.email = input.email.trim();

    const updated = await this.pros.update(id, patch);
    return {
      id: updated.id,
      name: updated.name,
      specialties: updated.specialties,
      slotMinutes: updated.slotMinutes,
      active: updated.active,
      updated: true,
    };
  }
}
