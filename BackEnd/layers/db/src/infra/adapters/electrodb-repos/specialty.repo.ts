// /src/infra/adapters/electrodb-repos/specialty.repo.ts
import { AutoLogger } from "../../../utils/decorator/AutoLogger";
import { Specialty } from "../../dynamo/entities/specialty.entities";

export interface SpecialtyRepo {
  list (): Promise<Array<{ name: string; count: number }>>;
  /** +delta: incrementa; -delta: decrementa (no permite < 0) */
  add (name: string, delta: number): Promise<void>;
  /** asegura que exista (count no cambia) */
  ensure (name: string): Promise<void>;
}

@AutoLogger
export class SpecialtyRepoDdb implements SpecialtyRepo {
  async list (): Promise<Array<{ name: string; count: number }>> {
    const res = await Specialty.query.primary({}).go();
    return res.data.map((i) => ({ name: i.name, count: i.count ?? 0 })).sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  async ensure (name: string): Promise<void> {
    const clean = name.trim();
    if (!clean) return;

    const now = new Date().toISOString();

    // Upsert idempotente: crea si no existe y no falla si existe
    await Specialty
      .update({ name: clean })
      .set({
        count: 0,
        createdAt: now,
        updatedAt: now,
      })
      .go();
  }

  async add (name: string, delta: number): Promise<void> {
    const clean = name.trim();
    if (!clean || delta === 0) return;

    // Asegura existencia para que ADD funcione
    await this.ensure(clean);

    if (delta > 0) {
      await Specialty
        .update({ name: clean })
        .set({ updatedAt: new Date().toISOString() })
        .add({ count: delta })
        .go();
      return;
    }

    // Delta negativo: leemos y evitamos ir por debajo de 0
    const current = await Specialty.get({ name: clean }).go();
    const currentCount = current?.data?.count ?? 0;
    const nextCount = Math.max(0, currentCount + delta);

    if (nextCount === currentCount) return; // ya está en 0

    await Specialty
      .update({ name: clean })
      .set({
        count: nextCount,
        updatedAt: new Date().toISOString(),
      })
      .go();
  }
}
