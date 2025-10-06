// /src/infra/adapters/electrodb-repos/professional.repo.ts
import { ProfessionalRepo } from "../../../Core/ports/repositories";
import { Professional as DomainProf } from "../../../Core/domain/entities";

import { Professional as EProf } from "../../dynamo/entities/professional.entities";
import { ProfessionalSpecialty as EPS } from "../../dynamo/entities/professionalSpecialty.entities";
import { SpecialtyRepoDdb } from "./specialty.repo";
import { AutoLogger } from "../../../utils/decorator/AutoLogger";
import { CustomError } from "../../../utils/CustomError/CustomError";
import { logger } from "../../../utils/logger";
import { log } from "console";

/**
 * Repositorio de especialidades con contador:
 *  - list(): Array<{ name, count }>
 *  - ensure(name): crea si no existe (count=0)
 *  - add(name, delta): suma/resta al contador (protegido para no ir < 0)
 */
const specs = new SpecialtyRepoDdb();

const ALLOWED_SLOTS = [15, 20, 30, 45, 60] as const;
type SlotAllowed = (typeof ALLOWED_SLOTS)[number];

function uniqNormalized (list: string[]): string[] {
  return Array.from(new Set((list || []).map((s) => s.trim()).filter(Boolean)));
}


@AutoLogger
export class ProfessionalRepoDdb implements ProfessionalRepo {
  /**
   * Trae un profesional por ID
   */
  async get (id: string): Promise<DomainProf | null> {
    const r = await EProf.get({ profId: id }).go();
    const d = r.data;
    logger.info("ProfessionalRepoDdb.get: resultado get", { id, r });
    logger.info("ProfessionalRepoDdb.get: perfil obtenido", { id, r, d });
    if (!d) return null;
    return new DomainProf(d.profId, d.name, (d.specialties ?? []) as string[], d.slotMinutes as SlotAllowed, d.active === true);
  }

  /**
   * Crea/guarda un profesional (perfil + junctions + catálogo con contador)
   */
  async put (p: DomainProf): Promise<void> {
    const specialties = uniqNormalized(p.specialties);
    if (!ALLOWED_SLOTS.includes(p.slotMinutes as SlotAllowed)) {
      throw new Error("slotMinutes inválido");
    }

    // 1) Guardar perfil (idempotente por PK/SK)
    await EProf.put({
      profId: p.id,
      name: p.name,
      specialties,
      slotMinutes: p.slotMinutes,
      active: p.active,
      updatedAt: new Date().toISOString(),
    }).go();

    // 2) Fan-out de junctions (uno por par profId/specialty) — idempotente
    await Promise.all(
      specialties.map((s) =>
        EPS.put({
          profId: p.id,
          specialty: s,
          name: p.name, // denormalizado para ordenar por nombre
          active: p.active,
          slotMinutes: p.slotMinutes,
          updatedAt: new Date().toISOString(),
        }).go()
      )
    );

    // 3) Catálogo con contador: +1 por cada especialidad
    await Promise.all(specialties.map((s) => specs.add(s, +1)));
  }

  /**
   * Patch/update del profesional:
   * - Actualiza perfil
   * - Sincroniza junctions (add/remove)
   * - Ajusta contadores por especialidad (+1/-1)
   */
  async update (
    id: string,
    patch: {
      name?: string;
      specialties?: string[];
      slotMinutes?: 15 | 20 | 30 | 45 | 60;
      active?: boolean;
      phone?: string;
      email?: string;
    }
  ): Promise<DomainProf> {
    // Traer estado previo
    try {

      const prev = await this.get(id);
      if (!prev) throw new CustomError(`Professional '${id}' no existe, no se puede actualizar`, 404);

      // Normalización/validación
      const nextSpecialties = patch.specialties ? uniqNormalized(patch.specialties) : prev.specialties;
      const nextSlot = (patch.slotMinutes ?? prev.slotMinutes) as SlotAllowed;
      if (!ALLOWED_SLOTS.includes(nextSlot)) throw new CustomError("slotMinutes inválido", 400);

      // 1) Update del perfil (sólo campos presentes)
      let upd = EProf.update({ profId: id }).set({ updatedAt: new Date().toISOString() });

      if (patch.name !== undefined) upd = upd.set({ name: patch.name.trim() });
      if (patch.specialties !== undefined) upd = upd.set({ specialties: nextSpecialties });
      if (patch.slotMinutes !== undefined) upd = upd.set({ slotMinutes: nextSlot });
      if (patch.active !== undefined) upd = upd.set({ active: patch.active });
      if (patch.phone !== undefined) upd = upd.set({ phone: patch.phone.trim() });
      if (patch.email !== undefined) upd = upd.set({ email: patch.email.trim() });

      const res = await upd.go({ response: "all_new" });
      logger.debug("ProfessionalRepoDdb.update: resultado update perfil", { res });
      const d = res.data!;
      logger.debug("ProfessionalRepoDdb.update: perfil actualizado", { profId: id, patch, d });
      // Sanity check (ElectroDB retorna la imagen nueva)
      if (!d.profId || !d.name || !d.slotMinutes) {
        throw new CustomError("Error actualizando el profesional", 500);
      }

      // 2) ¿Qué cambió que afecte la junction?
      const changedName = patch.name !== undefined && patch.name.trim() !== prev.name;
      const changedActive = patch.active !== undefined && patch.active !== prev.active;
      const changedSlot = patch.slotMinutes !== undefined && patch.slotMinutes !== prev.slotMinutes;
      const changedSpecs = patch.specialties !== undefined;
      logger.debug("ProfessionalRepoDdb.update: cambios detectados", { changedName, changedActive, changedSlot, changedSpecs });

      if (changedSpecs || changedName || changedActive || changedSlot) {
        // calcular diffs de especialidades
        const prevSet = new Set(prev.specialties.map((s) => s.toLowerCase()));
        const nextSet = new Set(nextSpecialties.map((s) => s.toLowerCase()));
        const toAdd = nextSpecialties.filter((s) => !prevSet.has(s.toLowerCase()));
        const toDel = prev.specialties.filter((s) => !nextSet.has(s.toLowerCase()));
        logger.debug("ProfessionalRepoDdb.update: diffs de specialties", { toAdd, toDel });

        // Acciones sobre junctions y catálogo con contador

        // 2.a) borrar junctions removidos
        if (toDel.length) {
          await Promise.all(toDel.map((s) => EPS.delete({ profId: id, specialty: s }).go()));
        }

        // 2.b) upsert de junctions (agregados o actualizados por cambio de nombre/activo/slot)
        const upserts = nextSpecialties.map((s) =>
          EPS.put({
            profId: id,
            specialty: s,
            name: d.name!,
            active: d.active!,
            slotMinutes: d.slotMinutes!,
            updatedAt: new Date().toISOString(),
          }).go()
        );
        logger.debug("ProfessionalRepoDdb.update: upserting junctions", { count: upserts.length });
        await Promise.all(upserts);
        logger.debug("ProfessionalRepoDdb.update: upsert junctions ok");

        // 2.c) actualizar catálogo con contador
        const adds = toAdd.map((s) => specs.add(s, +1));
        const subs = toDel.map((s) => specs.add(s, -1));
        logger.debug("ProfessionalRepoDdb.update: ajustando contadores de specialties", { adds: adds.length, subs: subs.length });
        if (adds.length || subs.length) await Promise.all([...adds, ...subs]);
        logger.debug("ProfessionalRepoDdb.update: ajuste de contadores ok");
      }

      return new DomainProf(d.profId, d.name, (d.specialties ?? []) as string[], d.slotMinutes as SlotAllowed, d.active === true);
    }
    catch (err) {
      logger.error("Error en ProfessionalRepoDdb.update:", { err });
      if (err instanceof CustomError) throw err;
      throw new CustomError("Error actualizando el profesional", 500, err);
    }
  }

  /**
   * Listar profesionales por una especialidad (paginado)
   * Usa la junction (GSI3: SPEC#<specialty> → NAME#...|ID#...)
   */
  async listBySpecialty (
    specialty: string,
    opts: { activeOnly?: boolean; limit?: number; nextToken?: string } = {}
  ): Promise<{ items: DomainProf[]; nextToken?: string }> {
    const { activeOnly = true, limit = 50, nextToken } = opts;

    const q = await EPS.query.bySpecialty({ specialty }).go({ limit, cursor: nextToken });

    // Cada item trae una sola specialty (la consultada). Para el listado alcanza.
    let items = q.data.map((i) => new DomainProf(i.profId, i.name, [i.specialty], i.slotMinutes as SlotAllowed, i.active === true));

    if (activeOnly) items = items.filter((p) => p.active);

    return { items, nextToken: q.cursor || undefined };
  }

  async delete (id: string): Promise<void> {
    try {
      // Traer estado previo
      const prev = await this.get(id);
      if (!prev) throw new CustomError(`Professional '${id}' no existe, no se puede borrar`, 404);
      await EProf.delete({ profId: id }).go();
      // Borrar todas las junctions
      await Promise.all(prev.specialties.map((s) => EPS.delete({ profId: id, specialty: s }).go()));
      // Ajustar contadores en catálogo
      await Promise.all(prev.specialties.map((s) => specs.add(s, -1)));
    }
    catch (err) {
      logger.error("Error en ProfessionalRepoDdb.delete:", { err });
      if (err instanceof CustomError) throw err;
      throw new CustomError("Error borrando el profesional", 500, err);

    }
  }
}