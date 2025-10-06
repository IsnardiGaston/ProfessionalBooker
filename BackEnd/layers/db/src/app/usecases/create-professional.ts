// /src/app/usecases/create-professional.ts
import { Professional } from "../../Core/domain/entities";
import { ProfessionalRepo } from "../../Core/ports/repositories";
import { CustomError } from "../../utils/CustomError/CustomError";
import { AutoLogger } from "../../utils/decorator/AutoLogger";
import { logger } from "../../utils/logger";

const ALLOWED_SLOTS = [15, 20, 30, 45, 60];

type Input = {
  id: string;
  name: string;
  specialties: string[]; // 👈 múltiple
  slotMinutes: 15 | 20 | 30 | 45 | 60;
  active?: boolean;
  idempotent?: boolean;
};

@AutoLogger
export class CreateProfessional {
  constructor(private pros: ProfessionalRepo) { }

  async run (input: Input) {
    const id = input.id?.trim();
    const name = input.name?.trim();
    const specialties = Array.from(new Set((input.specialties || []).map((s) => s.trim()).filter(Boolean)));
    if (!id) throw new Error("id requerido");
    if (!name) throw new Error("name requerido");
    if (!specialties.length) throw new Error("specialties requiere al menos una");
    if (!ALLOWED_SLOTS.includes(input.slotMinutes)) throw new Error("slotMinutes inválido");

    const existing = await this.pros.get(id);
    logger.info("Profesional existente:", { existing });
    if (existing) {
      if (input.idempotent) {
        return { ...existing, created: false };
      }
      throw new CustomError("Profesional ya existe", 409);
    }

    const prof = new Professional(id, name, specialties, input.slotMinutes, input.active ?? true);
    await this.pros.put(prof);
    return {
      id: prof.id,
      name: prof.name,
      specialties: prof.specialties,
      slotMinutes: prof.slotMinutes,
      active: prof.active,
      created: true,
    };
  }
}
