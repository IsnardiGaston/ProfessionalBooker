// /src/infra/dynamo/entities/professional.entities.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

export const Professional = new Entity(
  {
    model: { entity: "Professional", version: "2", service: "app" },
    attributes: {
      profId: { type: "string", required: true },
      name: { type: "string", required: true },
      specialties: { type: "list", required: true, items: { type: "string" } }, // 👈 múltiple
      slotMinutes: { type: "number", required: true, default: 30 },
      phone: { type: "string" },
      email: { type: "string" },
      active: { type: "boolean", required: true, default: true },
      createdAt: { type: "string", required: true, default: () => new Date().toISOString() },
      updatedAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: ["profId"], template: "PROF#${profId}" },
        sk: { field: "SK", composite: [], template: "PROFILE" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
