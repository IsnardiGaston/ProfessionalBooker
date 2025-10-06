import { AvailabilityService } from "../../Core/services/availability.service";
import { SlotRepo, ProfessionalRepo } from "../../Core/ports/repositories";

export class ListFreeSlots {
  constructor(private profs: ProfessionalRepo, private slots: SlotRepo, private availabilitySvc: AvailabilityService) {}

  async run(input: { profId: string; date: string }) {
    const prof = await this.profs.get(input.profId);
    if (!prof) throw new Error("Profesional inexistente");

    // materializa si hiciera falta (o asumí que ya están creados)
    const daySlots = await this.slots.listByDay(prof.id, input.date as any);
    return daySlots.filter((s) => s.status === "FREE").map((s) => s.time);
  }
}
