// /src/infra/dynamo/entities/specialty.entities.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

export const Specialty = new Entity(
  {
    model: { entity: "Specialty", version: "2", service: "app" },
    attributes: {
      name: { type: "string", required: true }, // "Kinesiología"
      count: { type: "number", required: true, default: 0 }, // 👈 contador
      createdAt: { type: "string", required: true, default: () => new Date().toISOString() },
      updatedAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: [], template: "SPECIALTY" },
        sk: { field: "SK", composite: ["name"], template: "SPEC#${name}" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
