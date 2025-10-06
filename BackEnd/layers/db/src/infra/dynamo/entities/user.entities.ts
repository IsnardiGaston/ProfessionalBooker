// entities/User.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

export const User = new Entity(
  {
    model: { entity: "User", version: "1", service: "app" },
    attributes: {
      waId: { type: "string", required: true },
      name: { type: "string" },
      createdAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: ["waId"], template: "USER#${waId}" },
        sk: { field: "SK", composite: [], template: "PROFILE" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
