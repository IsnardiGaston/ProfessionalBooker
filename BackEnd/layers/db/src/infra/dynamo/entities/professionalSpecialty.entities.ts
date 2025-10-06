// /src/infra/dynamo/entities/professionalSpecialty.entities.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

/**
 * Ítem por (profId, specialty) para poder queryear por especialidad.
 * PK primaria permite listar las especialidades de un profesional.
 * GSI3 permite listar profesionales por especialidad ordenados por nombre.
 */
export const ProfessionalSpecialty = new Entity(
  {
    model: { entity: "ProfessionalSpecialty", version: "1", service: "app" },
    attributes: {
      profId: { type: "string", required: true },
      specialty: { type: "string", required: true },
      // denormalizamos un poco para evitar roundtrips:
      name: { type: "string", required: true },
      active: { type: "boolean", required: true, default: true },
      slotMinutes: { type: "number", required: true, default: 30 },
      createdAt: { type: "string", required: true, default: () => new Date().toISOString() },
      updatedAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      // Listar especialidades de un profesional
      primary: {
        pk: { field: "PK", composite: ["profId"], template: "PROF#${profId}" },
        sk: { field: "SK", composite: ["specialty"], template: "SPEC#${specialty}" },
      },
      // Listar profesionales por una especialidad
      bySpecialty: {
        index: "GSI3",
        pk: { field: "GSI3PK", composite: ["specialty"], template: "SPEC#${specialty}" },
        sk: { field: "GSI3SK", composite: ["name", "profId"], template: "NAME#${name}|ID#${profId}" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
